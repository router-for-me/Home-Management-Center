import { useCallback, useEffect, useId, useRef, useState } from 'react'

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'

import { useTranslation } from 'react-i18next'

import { isUserApiError } from '@/lib/api/user/client'
import {
  type PrivateLogin,
  type PrivateLoginStatus,
  type PrivateSession,
  cancelPrivateLogin,
  matchesPrivateCallback,
  readPrivateLogin,
  startPrivateLogin,
  submitPrivateCallback,
} from '@/lib/api/user/credentials'

import { privateError } from './use-private-credentials'

type LoginOptions = {
  session: PrivateSession
  onComplete: (id: string) => void
  onClose: () => void
  refresh: () => void
}

export function usePrivateLogin({ session, onComplete, onClose, refresh }: LoginOptions) {
  const { t } = useTranslation()
  const cache = useQueryClient()
  const scope = useId()
  const [attempt, setAttempt] = useState(0)
  const [login, setLogin] = useState<PrivateLogin | null>(null)
  const [phase, setPhase] = useState<PrivateLoginStatus['status']>('pending')
  const [message, setMessage] = useState('')
  const redirect = useRef<HTMLInputElement>(null)
  const active = useRef<PrivateLogin | null>(null)
  const mounted = useRef(false)

  useEffect(() => {
    mounted.current = true
    return () => {
      mounted.current = false
      const pending = active.current
      active.current = null
      if (pending) void cancelPrivateLogin(session, pending.state).catch(() => {})
    }
  }, [session])

  const stop = useCallback(
    (reason: string) => {
      active.current = null
      setLogin(null)
      setMessage(reason)
      refresh()
    },
    [refresh],
  )

  const accept = useCallback(
    (current: PrivateLogin, result: PrivateLoginStatus) => {
      if (current !== active.current || result.provider !== current.provider) return
      if (result.status === 'complete' && result.credentialId) {
        stop('')
        onComplete(result.credentialId)
      } else if (result.status === 'cancelled' || result.status === 'error') {
        stop(t(`privateLogin.${result.status}`))
      } else {
        // An older poll can arrive after the callback has started the exchange.
        setPhase((previous) => (previous === 'exchanging' ? previous : result.status))
      }
    },
    [onComplete, stop, t],
  )

  const start = useMutation({
    gcTime: 0,
    retry: false,
    mutationFn: async (request: { provider: string } | { credentialId: string }) => {
      setMessage('')
      const next = await startPrivateLogin(session, request)
      // A slow start can finish just after logout or navigation. Release the slot.
      if (!mounted.current) {
        await cancelPrivateLogin(session, next.state)
        return
      }
      active.current = next
      setPhase('pending')
      setAttempt((value) => value + 1)
      setLogin(next)
    },
    onError: (error) => {
      if (!mounted.current) return
      if (isUserApiError(error) && error.code === 'unsupported_provider')
        void cache.invalidateQueries({ queryKey: ['user-capabilities', session.baseUrl] })
      setMessage(privateError(t, error))
      refresh()
    },
  })
  const cancel = useMutation({
    gcTime: 0,
    retry: false,
    mutationFn: async () => {
      if (login) await cancelPrivateLogin(session, login.state)
    },
    onSuccess: () => {
      if (!mounted.current) return
      active.current = null
      onClose()
      refresh()
    },
    onError: (error) => {
      if (!mounted.current) return
      if (isUserApiError(error) && error.status === 404) stop(t('privateLogin.expired'))
      else setMessage(privateError(t, error))
    },
  })
  const submit = useMutation({
    gcTime: 0,
    retry: false,
    mutationFn: async () => {
      if (!login || login.flow !== 'browser' || phase !== 'pending' || !redirect.current) return
      const value = redirect.current.value.trim()
      if (!matchesPrivateCallback(login.state, value)) {
        setMessage(t('privateErrors.invalid_callback'))
        return
      }
      setMessage('')
      redirect.current.value = ''
      accept(login, await submitPrivateCallback(session, login.state, value))
    },
    onError: (error) => {
      if (active.current !== login) return
      const reason = privateError(t, error)
      if (isUserApiError(error)) {
        if (error.status === 404) return stop(t('privateLogin.expired'))
        if (
          [
            'oauth_denied',
            'account_conflict',
            'oauth_exchange_failed',
            'account_service_unavailable',
          ].includes(error.code)
        )
          return stop(reason)
      }
      setMessage(reason)
    },
  })
  const busy = start.isPending || cancel.isPending || submit.isPending
  // The provider URL, state and pasted redirect must stay out of query keys and results.
  const status = useQuery({
    queryKey: ['user-oauth-status', scope, attempt],
    queryFn: ({ signal }) => readPrivateLogin(session, login!.state, signal),
    enabled: !!login && !busy,
    refetchInterval: 3000,
    retry: false,
    gcTime: 0,
  })
  useEffect(() => {
    if (!login || busy || login !== active.current) return
    if (isUserApiError(status.error) && status.error.status === 404) {
      stop(t('privateLogin.expired'))
    } else if (status.data && !status.isFetching) {
      accept(login, status.data)
    }
  }, [accept, busy, login, status.data, status.error, status.isFetching, stop, t])

  useEffect(() => {
    if (!login || busy) return
    const timer = setTimeout(
      () => {
        if (active.current === login) stop(t('privateLogin.expired'))
      },
      Math.max(0, Date.parse(login.expiresAt) - Date.now()),
    )
    return () => clearTimeout(timer)
  }, [busy, login, stop, t])

  function close() {
    if (busy) return
    if (login) cancel.mutate()
    else onClose()
  }

  return {
    login,
    phase,
    redirect,
    close,
    busy,
    start,
    submit,
    cancel,
    message: message || (login && status.error ? privateError(t, status.error) : ''),
  }
}
