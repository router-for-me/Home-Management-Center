import { useEffect, useMemo } from 'react'

import { useInfiniteQuery, useMutation, useQuery, useQueryClient } from '@tanstack/react-query'

import {
  type RefreshTarget,
  cancelOAuthSession,
  refreshCredentialTokens,
} from '@/lib/api/management/credential-actions'
import {
  type CredentialFilters,
  type CredentialInFlightDetail,
  type CredentialInFlightRequest,
  type CredentialMetadataPatch,
  type CredentialOAuthCallbackInput,
  type CredentialOAuthStartInput,
  type CredentialResource,
  type VertexImportInput,
  clearCredentialCooldown,
  deleteCredentialResource,
  downloadCredentialResource,
  fetchCredentialConcurrencyPolicy,
  fetchCredentialConcurrencySnapshot,
  fetchCredentialInFlightDetail,
  fetchCredentialInFlightSummary,
  fetchCredentialModels,
  fetchCredentialOAuthPluginProviders,
  fetchCredentialOAuthStatus,
  fetchCredentialRawMetadata,
  fetchCredentialSnapshot,
  getCredentialBindingAuthId,
  getCredentialOAuthProviders,
  importVertexCredential,
  matchesCredentialBackendError,
  startCredentialOAuth,
  submitCredentialOAuthCallback,
  toCredentialApiError,
  updateCredentialMetadata,
  updateCredentialStatus,
  uploadCredentialFile,
} from '@/lib/api/management/credentials'
import { useCapabilityStore } from '@/stores/capability-store'
import { useSessionStore } from '@/stores/session-store'

function useManagementSession() {
  const baseUrl = useSessionStore((state) => state.baseUrl)
  const managementKey = useSessionStore((state) => state.managementKey)
  const connectedAt = useSessionStore((state) => state.connectedAt)
  const status = useSessionStore((state) => state.status)

  return {
    session: {
      baseUrl,
      managementKey,
    },
    connectedAt,
    connected: status === 'connected',
    checking: status === 'checking',
  }
}

function credentialConcurrencyPolicyQueryKey(
  baseUrl: string,
  connectedAt: string | null,
  credentialId?: string | null,
) {
  return [
    'management-credential-concurrency-policy',
    baseUrl,
    connectedAt,
    ...(credentialId ? [credentialId] : []),
  ]
}

export function shouldResetCredentialInFlightPagination(
  error: unknown,
  hasAccumulatedCursor: boolean,
) {
  return (
    hasAccumulatedCursor &&
    matchesCredentialBackendError(error, 409, 'in_flight_snapshot_cursor_expired')
  )
}

export function shouldRetryCredentialInFlightPagination(failureCount: number, error: unknown) {
  if (failureCount >= 3 || error === null || typeof error !== 'object') return false
  const record = error as Record<string, unknown>
  if (
    matchesCredentialBackendError(error, 409, 'in_flight_snapshot_cursor_expired') ||
    matchesCredentialBackendError(error, 500, 'in_flight_snapshot_cursor_store_failed') ||
    matchesCredentialBackendError(error, 500, 'in_flight_snapshot_cursor_load_failed')
  ) {
    return false
  }
  const status = typeof record.status === 'number' ? record.status : null
  if (status !== null && status >= 400 && status < 500) return false
  if (record.code === 'network') return true
  return status !== null && status >= 500 && status < 600 && record.retryable === true
}

export function flattenCredentialInFlightRequests(pages: CredentialInFlightDetail[]) {
  return pages.flatMap((page) => page.requests)
}

export function useCredentialWorkbench(requested: CredentialFilters = {}) {
  const queryClient = useQueryClient()
  const { session, connected, checking, connectedAt } = useManagementSession()
  const standalone = useCapabilityStore((s) => s.runtimeMode === 'cpa')
  const credentialInFlight = useCapabilityStore((state) => state.capabilities.credentialInFlight)
  const credentialConcurrencyLimits = useCapabilityStore(
    (state) => state.capabilities.credentialConcurrencyLimits,
  )
  const credentialCooldownReset = useCapabilityStore(
    (state) => state.capabilities.credentialCooldownReset,
  )
  const queryKey = ['management-credentials', session.baseUrl, connectedAt]

  const query = useQuery({
    queryKey,
    enabled: connected && Boolean(session.managementKey),
    queryFn: async () => {
      try {
        return await fetchCredentialSnapshot(session)
      } catch (error) {
        throw toCredentialApiError(error)
      }
    },
  })

  // Keep the full snapshot for filter choices, counts and cross-page links.
  const supportsScope = !standalone && !!query.data?.resources.some((item) => item.ownership)
  const filters = supportsScope && Object.values(requested).some(Boolean) ? requested : undefined
  const scopedQuery = useQuery({
    queryKey: [...queryKey, filters],
    enabled: connected && Boolean(session.managementKey && filters),
    queryFn: () => fetchCredentialSnapshot(session, filters),
    retry: false,
  })

  const oauthPluginQuery = useQuery({
    queryKey: ['management-credential-oauth-plugins', session.baseUrl, connectedAt],
    enabled: connected && Boolean(session.managementKey),
    queryFn: async () => {
      try {
        return await fetchCredentialOAuthPluginProviders(session)
      } catch (error) {
        throw toCredentialApiError(error)
      }
    },
  })
  const oauthPluginProviders = oauthPluginQuery.data
  const oauthProviders = useMemo(
    () => [...getCredentialOAuthProviders(), ...(oauthPluginProviders ?? [])],
    [oauthPluginProviders],
  )

  const inFlightQueryKey = ['management-credential-in-flight', session.baseUrl, connectedAt]
  const inFlightQuery = useQuery({
    queryKey: inFlightQueryKey,
    enabled: connected && Boolean(session.managementKey) && credentialInFlight,
    queryFn: async () => {
      try {
        return await fetchCredentialInFlightSummary(session)
      } catch (error) {
        throw toCredentialApiError(error)
      }
    },
    refetchInterval: credentialInFlight ? 5_000 : false,
    refetchIntervalInBackground: false,
  })

  const concurrencyQueryKey = ['management-credential-concurrency', session.baseUrl, connectedAt]
  const concurrencyQuery = useQuery({
    queryKey: concurrencyQueryKey,
    enabled: connected && Boolean(session.managementKey) && credentialConcurrencyLimits,
    queryFn: async () => {
      try {
        return await fetchCredentialConcurrencySnapshot(session)
      } catch (error) {
        throw toCredentialApiError(error)
      }
    },
    refetchInterval: credentialConcurrencyLimits ? 5_000 : false,
    refetchIntervalInBackground: false,
  })

  const invalidate = async () => {
    await Promise.all([
      queryClient.invalidateQueries({ queryKey }),
      ...[
        'management-users',
        'management-user-detail',
        'management-access-keys',
        'proxy-pools',
        'credential-proxy',
      ].map((key) =>
        queryClient.invalidateQueries({ queryKey: [key, session.baseUrl, connectedAt] }),
      ),
      queryClient.invalidateQueries({
        queryKey: ['credential-model-states', session.baseUrl, connectedAt],
      }),
      queryClient.invalidateQueries({
        queryKey: ['management-credential-models', session.baseUrl, connectedAt],
      }),
      queryClient.invalidateQueries({ queryKey: inFlightQueryKey }),
      queryClient.invalidateQueries({ queryKey: concurrencyQueryKey }),
      queryClient.invalidateQueries({
        queryKey: credentialConcurrencyPolicyQueryKey(session.baseUrl, connectedAt),
      }),
      queryClient.invalidateQueries({
        queryKey: ['management-credential-raw-metadata', session.baseUrl, connectedAt],
      }),
    ])
  }

  const statusMutation = useMutation({
    mutationFn: async ({
      resource,
      disabled,
    }: {
      resource: CredentialResource
      disabled: boolean
    }) => {
      try {
        return await updateCredentialStatus(session, resource, disabled)
      } catch (error) {
        throw toCredentialApiError(error)
      }
    },
    onSuccess: invalidate,
  })

  const metadataMutation = useMutation({
    mutationFn: async ({
      resource,
      input,
    }: {
      resource: CredentialResource
      input: CredentialMetadataPatch
    }) => {
      try {
        return await updateCredentialMetadata(session, resource, input)
      } catch (error) {
        throw toCredentialApiError(error)
      }
    },
    onSuccess: invalidate,
    onError: (error, { resource }) => {
      if (!matchesCredentialBackendError(error, 409, 'concurrency_policy_version_conflict')) {
        return
      }
      void queryClient.invalidateQueries({
        queryKey: credentialConcurrencyPolicyQueryKey(
          session.baseUrl,
          connectedAt,
          getCredentialBindingAuthId(resource),
        ),
      })
    },
  })

  const refreshMutation = useMutation({
    mutationKey: ['manual-credential-refresh', session.baseUrl, connectedAt],
    mutationFn: async (target: RefreshTarget | RefreshTarget[]) => {
      if (!Array.isArray(target)) return refreshCredentialTokens(session, target)
      // Search, quota and WebSocket filters have no server equivalent. Never widen them to all.
      const results = []
      for (const entry of target) {
        if ('all' in entry) continue
        const id = entry.id ?? ('auth_index' in entry ? entry.auth_index : entry.name) ?? ''
        try {
          await refreshCredentialTokens(session, entry)
          results.push({ id, success: true })
        } catch {
          results.push({ id, success: false })
        }
      }
      return results
    },
    retry: false,
    gcTime: 0,
    onSettled: () =>
      Promise.all([
        invalidate(),
        ...['upstream-quota-credential', 'upstream-quota-snapshot', 'quota-providers'].map((key) =>
          queryClient.invalidateQueries({ queryKey: [key, session.baseUrl, connectedAt] }),
        ),
      ]),
  })
  const cancelOAuthMutation = useMutation({
    mutationKey: ['credential-oauth-cancel', session.baseUrl, connectedAt],
    mutationFn: (state: string) => cancelOAuthSession(session, state),
    retry: false,
    gcTime: 0,
  })
  const clearCooldownMutation = useMutation({
    mutationFn: async (resource: CredentialResource) => {
      try {
        return await clearCredentialCooldown(session, resource)
      } catch (error) {
        throw toCredentialApiError(error)
      }
    },
    onSuccess: invalidate,
  })

  const deleteMutation = useMutation({
    mutationFn: async (resource: CredentialResource) => {
      try {
        return await deleteCredentialResource(session, resource)
      } catch (error) {
        throw toCredentialApiError(error)
      }
    },
    onSuccess: invalidate,
  })

  const bulkMutation = useMutation({
    mutationFn: async ({
      resources,
      action,
    }: {
      resources: CredentialResource[]
      action: 'enable' | 'disable' | 'delete'
    }) => {
      const failed = new Set<string>()
      // Each write targets one stable ID. Keep large selections off the browser's request queue.
      const pending = resources.values()
      await Promise.all(
        Array.from({ length: Math.min(4, resources.length) }, async () => {
          for (const resource of pending) {
            try {
              if (action === 'delete') await deleteCredentialResource(session, resource)
              else await updateCredentialStatus(session, resource, action === 'disable')
            } catch {
              failed.add(resource.id)
            }
          }
        }),
      )
      return failed
    },
    retry: false,
    onSettled: invalidate,
  })

  const downloadMutation = useMutation({
    gcTime: 0,
    mutationFn: async (resource: CredentialResource) => {
      try {
        return await downloadCredentialResource(session, resource)
      } catch (error) {
        throw toCredentialApiError(error)
      }
    },
  })

  const oauthMutation = useMutation({
    mutationFn: async (input: CredentialOAuthStartInput) => {
      try {
        return await startCredentialOAuth(session, input)
      } catch (error) {
        throw toCredentialApiError(error)
      }
    },
  })

  const oauthStatusMutation = useMutation({
    mutationFn: async (state?: string) => {
      try {
        return await fetchCredentialOAuthStatus(session, state)
      } catch (error) {
        throw toCredentialApiError(error)
      }
    },
  })

  const oauthCallbackMutation = useMutation({
    mutationFn: async (input: CredentialOAuthCallbackInput) => {
      try {
        return await submitCredentialOAuthCallback(session, input)
      } catch (error) {
        throw toCredentialApiError(error)
      }
    },
    onSuccess: invalidate,
  })

  const vertexImportMutation = useMutation({
    mutationFn: async (input: VertexImportInput) => {
      try {
        return await importVertexCredential(session, input)
      } catch (error) {
        throw toCredentialApiError(error)
      }
    },
    onSuccess: invalidate,
  })

  return {
    connected,
    checking,
    credentialInFlight,
    credentialConcurrencyLimits,
    credentialCooldownReset,
    oauthProviders,
    oauthPluginProvidersError: oauthPluginQuery.isError
      ? (oauthPluginQuery.error?.message ?? null)
      : null,
    snapshot: query.data,
    supportsScope,
    filters,
    scopePending: !!filters && scopedQuery.isPending,
    scopeError: !!filters && scopedQuery.isError,
    scopedResources: filters ? scopedQuery.data?.resources : query.data?.resources,
    isPending: query.isPending,
    isFetching: query.isFetching || (!!filters && scopedQuery.isFetching),
    isError: query.isError,
    errorMessage: query.error?.message ?? null,
    inFlightSnapshot: inFlightQuery.data ?? null,
    inFlightPending: inFlightQuery.isPending,
    concurrencySnapshot: concurrencyQuery.data ?? null,
    concurrencyPending: concurrencyQuery.isPending,
    concurrencyStale: concurrencyQuery.isError && concurrencyQuery.data !== undefined,
    concurrencyErrorMessage: concurrencyQuery.error?.message ?? null,
    inFlightStale: inFlightQuery.isError && inFlightQuery.data !== undefined,
    inFlightErrorMessage: inFlightQuery.error?.message ?? null,
    refetch: () => {
      void query.refetch()
      if (filters) void scopedQuery.refetch()
    },
    updateStatus: statusMutation.mutateAsync,
    updateMetadata: metadataMutation.mutateAsync,
    refreshTokens: refreshMutation,
    standalone,
    connection: session.baseUrl + '|' + connectedAt,
    cancelOAuth: cancelOAuthMutation.mutateAsync,
    clearCooldown: clearCooldownMutation.mutateAsync,
    deleteCredential: deleteMutation.mutateAsync,
    bulkChange: bulkMutation.mutateAsync,
    uploadCredential: async (file: File, onProgress?: (progress: number) => void) => {
      try {
        return await uploadCredentialFile(session, file, onProgress)
      } catch (error) {
        throw toCredentialApiError(error)
      }
    },
    refreshCredentials: invalidate,
    downloadCredential: downloadMutation.mutateAsync,
    startOAuth: oauthMutation.mutateAsync,
    checkOAuthStatus: oauthStatusMutation.mutateAsync,
    submitOAuthCallback: oauthCallbackMutation.mutateAsync,
    importVertexCredential: vertexImportMutation.mutateAsync,
    oauthResult: oauthMutation.data ?? null,
    oauthStatus: oauthStatusMutation.data ?? null,
    vertexImportResult: vertexImportMutation.data ?? null,
    clearCooldownPending: clearCooldownMutation.isPending,
    mutating:
      refreshMutation.isPending ||
      cancelOAuthMutation.isPending ||
      statusMutation.isPending ||
      metadataMutation.isPending ||
      clearCooldownMutation.isPending ||
      deleteMutation.isPending ||
      bulkMutation.isPending ||
      downloadMutation.isPending ||
      oauthMutation.isPending ||
      oauthStatusMutation.isPending ||
      oauthCallbackMutation.isPending ||
      vertexImportMutation.isPending,
  }
}

export function useCredentialModels(resource: CredentialResource | null, enabled: boolean) {
  const { session, connected, connectedAt } = useManagementSession()
  return useQuery({
    queryKey: ['management-credential-models', session.baseUrl, connectedAt, resource?.id],
    enabled: connected && Boolean(session.managementKey) && resource !== null && enabled,
    queryFn: async ({ signal }) => {
      if (!resource) throw new Error('Credential is required')
      try {
        return await fetchCredentialModels(session, resource, signal)
      } catch (error) {
        throw toCredentialApiError(error)
      }
    },
  })
}

export function useCredentialInFlightDetail(credentialId: string | null, enabled: boolean) {
  const queryClient = useQueryClient()
  const { session, connected, connectedAt } = useManagementSession()
  const credentialInFlight = useCapabilityStore((state) => state.capabilities.credentialInFlight)
  const credentialInFlightSnapshotCursor = useCapabilityStore(
    (state) => state.capabilities.credentialInFlightSnapshotCursor,
  )
  const queryKey = useMemo(
    () => [
      'management-credential-in-flight-detail',
      session.baseUrl,
      connectedAt,
      credentialId,
      credentialInFlightSnapshotCursor,
    ],
    [connectedAt, credentialId, credentialInFlightSnapshotCursor, session.baseUrl],
  )
  const query = useInfiniteQuery({
    queryKey,
    enabled:
      connected &&
      Boolean(session.managementKey) &&
      credentialInFlight &&
      enabled &&
      Boolean(credentialId),
    initialPageParam: {
      offset: 0,
      snapshotCursor: null as string | null,
      expectedTotal: null as number | null,
      expectedSnapshotExpiresAt: null as string | null,
    },
    queryFn: async ({ pageParam }) => {
      try {
        return await fetchCredentialInFlightDetail(session, credentialId ?? '', {
          offset: pageParam.offset,
          stableSnapshot: credentialInFlightSnapshotCursor && pageParam.snapshotCursor === null,
          snapshotCursor: pageParam.snapshotCursor,
          expectedTotal: pageParam.expectedTotal,
          expectedSnapshotExpiresAt: pageParam.expectedSnapshotExpiresAt,
        })
      } catch (error) {
        throw toCredentialApiError(error)
      }
    },
    getNextPageParam: (lastPage) =>
      lastPage.nextOffset === null
        ? undefined
        : {
            offset: lastPage.nextOffset,
            snapshotCursor: lastPage.snapshotCursor,
            expectedTotal: lastPage.total,
            expectedSnapshotExpiresAt: lastPage.snapshotExpiresAt,
          },
    retry: (failureCount, error) => shouldRetryCredentialInFlightPagination(failureCount, error),
    refetchInterval: (currentQuery) => {
      if (!enabled || !credentialInFlight) return false
      const pages = currentQuery.state.data?.pages ?? []
      return pages.some((page) => page.snapshotCursor !== null) ? false : 5_000
    },
    refetchIntervalInBackground: false,
  })

  const pages = query.data?.pages ?? []
  const cursorExpired = shouldResetCredentialInFlightPagination(
    query.error,
    pages.some((page) => page.snapshotCursor !== null),
  )
  useEffect(() => {
    if (!cursorExpired) return
    void queryClient.resetQueries({ queryKey, exact: true })
  }, [cursorExpired, queryClient, queryKey])

  const latestPage = pages.at(-1) ?? null
  const requests: CredentialInFlightRequest[] = flattenCredentialInFlightRequests(pages)
  return {
    detail:
      pages.length > 0 && latestPage
        ? {
            ...latestPage,
            requests,
            paginationLimited: pages.some((page) => page.paginationLimited),
          }
        : null,
    isPending: query.isPending,
    isFetching: query.isFetching,
    isFetchingNextPage: query.isFetchingNextPage,
    isStale: !cursorExpired && query.isError && query.data !== undefined,
    errorMessage: cursorExpired ? null : (query.error?.message ?? null),
    hasNextPage: query.hasNextPage,
    fetchNextPage: query.fetchNextPage,
    refresh: () => queryClient.resetQueries({ queryKey, exact: true }),
  }
}

export function useCredentialRawMetadata(resource: CredentialResource | null, enabled: boolean) {
  const { session, connected, connectedAt } = useManagementSession()
  const credentialId = resource ? getCredentialBindingAuthId(resource) : null
  const query = useQuery({
    queryKey: ['management-credential-raw-metadata', session.baseUrl, connectedAt, credentialId],
    enabled:
      connected &&
      Boolean(session.managementKey) &&
      enabled &&
      Boolean(resource) &&
      resource?.ownership !== 'private' &&
      !resource?.runtimeOnly,
    queryFn: async () => {
      if (!resource) return {}
      try {
        return await fetchCredentialRawMetadata(session, resource)
      } catch (error) {
        throw toCredentialApiError(error)
      }
    },
    refetchOnWindowFocus: false,
    staleTime: 30_000,
  })

  return {
    rawMetadata: query.data ?? null,
    isPending: query.isPending,
    errorMessage: query.error instanceof Error ? query.error.message : null,
    refetch: query.refetch,
  }
}

export function useCredentialConcurrencyPolicy(credentialId: string | null, enabled: boolean) {
  const { session, connected, connectedAt } = useManagementSession()
  const credentialConcurrencyLimits = useCapabilityStore(
    (state) => state.capabilities.credentialConcurrencyLimits,
  )
  const query = useQuery({
    queryKey: credentialConcurrencyPolicyQueryKey(session.baseUrl, connectedAt, credentialId),
    enabled:
      connected &&
      Boolean(session.managementKey) &&
      credentialConcurrencyLimits &&
      enabled &&
      Boolean(credentialId),
    queryFn: async () => {
      try {
        return await fetchCredentialConcurrencyPolicy(session, credentialId ?? '')
      } catch (error) {
        throw toCredentialApiError(error)
      }
    },
    refetchOnWindowFocus: false,
    staleTime: 30_000,
  })

  return {
    policy: query.data ?? null,
    isPending: query.isPending,
    isFetching: query.isFetching,
    errorMessage: query.error?.message ?? null,
    refetch: query.refetch,
  }
}
