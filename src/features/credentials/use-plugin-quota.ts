import { useEffect, useRef, useState } from 'react'

import { skipToken, useMutation, useQuery, useQueryClient } from '@tanstack/react-query'

import { useManagementSession } from '@/features/observability/use-management-session'
import { getCredentialQuotaId } from '@/features/upstream/upstream-quota-model'
import { useQuotaActivity } from '@/features/upstream/use-quota-activity'
import { followQuotaCollection } from '@/features/upstream/use-upstream-quota'
import { toManagementApiError } from '@/lib/api/management/client'
import { type CredentialResource, getCredentialCooldownId } from '@/lib/api/management/credentials'
import {
  fetchQuotaProviders,
  queryPluginQuota,
  resetPluginQuota,
} from '@/lib/api/management/plugin-quota'
import { fetchQuotaCredentialDetail } from '@/lib/api/management/quota'

export function usePluginQuota(resource: CredentialResource) {
  const { session, connectedAt, capabilities, runtimeMode, connected } = useManagementSession()
  const isPrivate = resource.ownership === 'private'
  const client = useQueryClient()
  const scope = [session.baseUrl, connectedAt]
  const provider = resource.quotaProvider || resource.provider
  const id = getCredentialCooldownId(resource)
  const index = resource.authIndex || id || ''
  const credentialId = getCredentialQuotaId(resource)
  const activity = useQuotaActivity()
  const busy = activity.all || activity.ids.has(credentialId)
  const checkKey = ['quota-reset-needs-check', ...scope] as const
  type PendingCheck = { credentialId: string; plugin: string }
  const checks = useQuery<PendingCheck[]>({
    queryKey: checkKey,
    queryFn: skipToken,
    gcTime: Infinity,
  })
  const pendingCheck = checks.data?.find((item) => item.credentialId === credentialId)
  const canSubmit = () => connected && !resource.disabled && !activity.busy(credentialId)
  const providers = useQuery({
    queryKey: ['quota-providers', ...scope],
    enabled: connected && runtimeMode !== 'cpa' && !isPrivate,
    queryFn: ({ signal }) => fetchQuotaProviders(session, signal),
    retry: false,
    refetchOnWindowFocus: false,
  })
  const matching = (providers.data ?? []).filter((p) =>
    [p.provider, ...p.supported].some((name) => name.toLowerCase() === provider.toLowerCase()),
  )
  const plugins = isPrivate
    ? []
    : [
        ...new Set(
          [...matching.map((p) => p.plugin), resource.quotaPluginId].filter(
            (v): v is string => !!v,
          ),
        ),
      ]
  const [chosen, choose] = useState<string | null>(null)
  const plugin = isPrivate
    ? null
    : (chosen ?? resource.quotaPluginId ?? (plugins.length === 1 ? plugins[0] : null))
  const verifying = !!pendingCheck && plugin === pendingCheck.plugin
  const direct = !isPrivate && (runtimeMode === 'cpa' || !!chosen || verifying)
  const supported =
    !!index &&
    (direct
      ? !!plugin && plugins.includes(plugin)
      : isPrivate || matching.length > 0 || !!resource.supportsQuota)
  const resettable =
    !isPrivate &&
    !pendingCheck &&
    !busy &&
    supported &&
    !!plugin &&
    providers.isSuccess &&
    matching.some((p) => p.plugin === plugin && p.reset)
  const controller = useRef<AbortController | null>(null)
  useEffect(
    () => () => {
      controller.current?.abort()
    },
    [id, session.baseUrl, connectedAt],
  )
  const invalidate = (prefix: string) => client.invalidateQueries({ queryKey: [prefix, ...scope] })
  const target = { credentialId, index, provider, plugin, direct }
  const fetch = useMutation({
    ...activity.options,
    mutationKey: [...activity.options.mutationKey, credentialId, 'fetch', plugin],
    mutationFn: async (input: typeof target) => {
      if (!input.index || !supported) throw new Error('invalid_target')
      const current = new AbortController()
      controller.current = current
      const { signal } = current
      const mayTrack = capabilities.quotaSnapshotDetails && !input.direct && !!id
      const baseline = mayTrack
        ? await fetchQuotaCredentialDetail(session, id, signal).catch(() => null)
        : null
      signal.throwIfAborted()
      const result = await queryPluginQuota(session, input, signal)
      signal.throwIfAborted()
      if (result.kind === 'instant') {
        if (verifying)
          client.setQueryData<PendingCheck[]>(checkKey, (entries) =>
            entries?.filter((item) => item.credentialId !== credentialId),
          )
        return result
      }
      const pending = { kind: 'async' as const, completion: 'pending' as const, status: null }
      try {
        if (!baseline || result.id !== id) return pending
        const tracked = await followQuotaCollection(signal, baseline, result.accepted, async () => {
          const item = await fetchQuotaCredentialDetail(session, result.id, signal)
          signal.throwIfAborted()
          client.setQueryData(['upstream-quota-credential', ...scope, result.id], item)
          return item
        })
        return {
          kind: 'async' as const,
          completion: tracked.completion,
          status: tracked.item?.collectionStatus,
        }
      } catch {
        return pending
      } finally {
        void invalidate('upstream-quota-snapshot')
      }
    },
  })
  const reset = useMutation({
    ...activity.options,
    mutationKey: [...activity.options.mutationKey, credentialId, 'reset', plugin],
    mutationFn: async (input: typeof target) => {
      if (!input.index || !input.plugin) throw new Error('invalid_target')
      await resetPluginQuota(session, input)
    },
    onMutate: () => fetch.reset(),
    onError: (error, { credentialId, plugin }) => {
      const { status } = toManagementApiError(error)
      // Home can fail to clear cooldown after a successful upstream reset.
      if (
        plugin &&
        (!status || status === 408 || (status >= 500 && status !== 501 && status !== 502))
      ) {
        client.setQueryData<PendingCheck[]>(checkKey, (entries = []) => [
          ...entries,
          { credentialId, plugin },
        ])
      }
    },
    onSettled: () =>
      Promise.all(
        [
          'management-credentials',
          'upstream-quota-snapshot',
          'upstream-quota-credential',
          'credential-model-states',
        ].map(invalidate),
      ),
  })
  return {
    supported,
    resettable,
    providers,
    plugins,
    plugin,
    chosen,
    direct,
    select: (v: string | null) => {
      choose(v)
      fetch.reset()
      reset.reset()
    },
    busy,
    checkPlugin: pendingCheck?.plugin,
    reset: {
      isPending: reset.isPending,
      isSuccess: reset.isSuccess,
      error: reset.error,
      reset: reset.reset,
      mutate: () => {
        if (
          !resettable ||
          !canSubmit() ||
          client
            .getQueryData<PendingCheck[]>(checkKey)
            ?.some((item) => item.credentialId === credentialId)
        )
          return
        reset.mutate(target)
      },
    },
    fetch: {
      isPending: fetch.isPending,
      data: fetch.data,
      error: fetch.error,
      mutate: () => {
        if (supported && canSubmit()) fetch.mutate(target)
      },
    },
  }
}
