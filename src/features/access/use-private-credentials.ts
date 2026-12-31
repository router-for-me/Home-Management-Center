import { useCallback, useEffect, useMemo, useState } from 'react'

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'

import type { TFunction } from 'i18next'

import { isUserApiError } from '@/lib/api/user/client'
import {
  type PrivateCredential,
  type PrivateKeyAction,
  type PrivateSession,
  changePrivateCredential,
  getPrivateCredential,
  listPrivateCredentials,
  requestPrivateKey,
} from '@/lib/api/user/credentials'
import { useUserSessionStore } from '@/stores/user-session-store'

export function privateError(t: TFunction, error: unknown) {
  if (isUserApiError(error)) {
    if (error.status === 401) return t('privateErrors.signedOut')
    if (error.code === 'network') return t('privateErrors.network')
    switch (error.code) {
      case 'unsupported_provider':
      case 'invalid_callback':
      case 'oauth_denied':
      case 'account_conflict':
      case 'oauth_session_inactive':
      case 'oauth_session_limit':
      case 'oauth_start_failed':
      case 'oauth_exchange_failed':
      case 'device_login_capacity_exhausted':
      case 'account_capacity_exhausted':
      case 'account_service_unavailable':
      case 'api_key_exists':
      case 'not_found':
        return t(`privateErrors.${error.code}`)
    }
  }
  return t('privateErrors.generic')
}

export function usePrivateCredentials() {
  const baseUrl = useUserSessionStore((s) => s.baseUrl)
  const token = useUserSessionStore((s) => s.token)
  const version = useUserSessionStore((s) => s.sessionVersion)
  const session = useMemo(() => ({ baseUrl, token: token ?? '' }), [baseUrl, token])
  const cache = useQueryClient()
  const queryKey = useMemo(() => ['user-credentials', baseUrl, version], [baseUrl, version])
  const list = useQuery({
    queryKey,
    queryFn: ({ signal }) => listPrivateCredentials(session, signal),
    enabled: !!token,
    gcTime: 0,
    retry: false,
  })
  const [detailId, setDetailId] = useState<string | null>(null)
  const refresh = useCallback(() => {
    if (useUserSessionStore.getState().sessionVersion !== version) return
    void cache.invalidateQueries({ queryKey })
    void cache.invalidateQueries({ queryKey: ['user-models-accessible', baseUrl] })
  }, [cache, version, baseUrl, queryKey])

  const change = useMutation({
    mutationFn: ({ id, action }: { id: string; action: 'enable' | 'disable' | 'delete' }) =>
      changePrivateCredential(session, id, action),
    gcTime: 0,
    retry: false,
    onSettled: refresh,
  })

  const detail = useQuery({
    queryKey: [...queryKey, detailId],
    queryFn: ({ signal }) => getPrivateCredential(session, detailId!, signal),
    enabled: !!token && !!detailId,
    gcTime: 0,
    retry: false,
  })
  useEffect(() => {
    const item = detail.data
    if (item && item.id === detailId) {
      cache.setQueryData<PrivateCredential[]>(queryKey, (items) =>
        items?.map((row) => (row.id === item.id ? item : row)),
      )
    } else if (isUserApiError(detail.error) && detail.error.status === 404) {
      void cache.invalidateQueries({ queryKey, exact: true })
    }
  }, [cache, queryKey, detail.data, detail.error, detailId])

  return { session, list, detail, detailId, setDetailId, change, refresh }
}

export function usePrivateQuota(
  session: PrivateSession,
  item: PrivateCredential,
  refetch: (options?: { cancelRefetch: boolean }) => Promise<unknown>,
) {
  const [watch, setWatch] = useState<{ observedAt: string | null; expired: boolean } | null>(null)
  const collect = useMutation({
    mutationFn: () => changePrivateCredential(session, item.id, 'quota'),
    retry: false,
    gcTime: 0,
    onMutate: () => {
      setWatch(null)
      return item.quota?.observedAt ?? null
    },
    onSuccess: (accepted, _, observedAt) => {
      if (accepted) setWatch({ observedAt: observedAt ?? null, expired: false })
      else void refetch()
    },
    onError: () => void refetch(),
  })
  // A queued job may finish on another node. Stop after 30 s even if the snapshot never changes.
  const updated = !!watch && !!item.quota?.observedAt && watch.observedAt !== item.quota.observedAt
  const watching = !!watch && !watch.expired && !updated
  useEffect(() => {
    if (!watching) return
    let remaining = 10
    const interval = setInterval(() => {
      void refetch({ cancelRefetch: false })
      if (--remaining === 0) {
        clearInterval(interval)
        setWatch((current) => current && { ...current, expired: true })
      }
    }, 3000)
    return () => clearInterval(interval)
  }, [watching, refetch])
  return { collect, watching, updated }
}

export function usePrivateKey(
  session: PrivateSession,
  credentialId: string | null,
  refresh: () => void,
) {
  const [key, setKey] = useState<{ id: number; secret: string } | null>(null)
  const [exists, setExists] = useState<boolean | null>(null)
  const action = useMutation({
    gcTime: 0,
    retry: false,
    // Neither the return value nor the mutation variables may contain a secret.
    mutationFn: async (operation: PrivateKeyAction) => {
      setKey(null)
      const result = await requestPrivateKey(session, credentialId, operation)
      setKey(result)
      setExists(result !== null)
    },
    onError: (error) => {
      if (credentialId === null && isUserApiError(error)) {
        if (error.code === 'not_found' && error.status === 404) setExists(false)
        if (error.code === 'api_key_exists') setExists(true)
      }
    },
    onSettled: (_, error, operation) => {
      if (
        operation !== 'read' ||
        (credentialId !== null && isUserApiError(error) && error.status === 404)
      )
        refresh()
    },
  })
  return { action, key, exists, hide: () => setKey(null) }
}
