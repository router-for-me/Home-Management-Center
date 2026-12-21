import { useEffect, useRef, useState } from 'react'

import { useTranslation } from 'react-i18next'
import { toast } from 'sonner'

import type {
  CredentialOAuthCallbackInput,
  CredentialOAuthProvider,
} from '@/lib/api/management/credentials'
import { operationErrorKey } from '@/lib/api/management/operation'

import type { OAuthSessionMap, OAuthStatusMap } from './credential-create-sheet'
import {
  OAUTH_STATUS_POLL_INTERVAL_MS,
  OAUTH_STATUS_POLL_MAX_ATTEMPTS,
  OAUTH_STATUS_POLL_MAX_CONSECUTIVE_ERRORS,
  isCredentialOAuthFailure,
  isCredentialOAuthSuccess,
  matchesOAuthSession,
  resolveCredentialOAuthCallbackState,
} from './credential-oauth-flow'
import type { useCredentialWorkbench } from './use-credential-workbench'

type OAuthWorkbench = Pick<
  ReturnType<typeof useCredentialWorkbench>,
  | 'connection'
  | 'startOAuth'
  | 'checkOAuthStatus'
  | 'cancelOAuth'
  | 'submitOAuthCallback'
  | 'refreshCredentials'
>

export function useCredentialOAuth(workbench: OAuthWorkbench, onComplete: () => void) {
  const { t } = useTranslation()
  const [oauthSessions, setOAuthSessions] = useState<OAuthSessionMap>({})
  const [oauthStatuses, setOAuthStatuses] = useState<OAuthStatusMap>({})
  const attempts = useRef(new Map<CredentialOAuthProvider, AbortController>())
  const stopOAuthStatusPolling = () => {
    for (const controller of attempts.current.values()) controller.abort()
    attempts.current.clear()
  }
  const nextAttempt = (provider: CredentialOAuthProvider) => {
    attempts.current.get(provider)?.abort()
    const controller = new AbortController()
    attempts.current.set(provider, controller)
    return controller.signal
  }

  const reset = () => {
    stopOAuthStatusPolling()
    setOAuthSessions({})
    setOAuthStatuses({})
  }
  useEffect(() => {
    setOAuthSessions({})
    setOAuthStatuses({})
    return () => stopOAuthStatusPolling()
  }, [workbench.connection])

  const remove = (provider: CredentialOAuthProvider) => {
    attempts.current.get(provider)?.abort()
    attempts.current.delete(provider)
    setOAuthSessions((prev) => {
      const next = { ...prev }
      delete next[provider]
      return next
    })
    setOAuthStatuses((prev) => {
      const next = { ...prev }
      delete next[provider]
      return next
    })
  }

  const handleOAuthFlowComplete = async (
    provider: CredentialOAuthProvider,
    signal: AbortSignal,
  ) => {
    const attempt = attempts.current.get(provider)
    if (!attempt || attempt.signal !== signal || signal.aborted) return
    // Stop this poll and ignore concurrent manual checks. Keep the attempt
    // registered until refresh finishes so a restart or close can supersede it.
    attempt.abort()
    try {
      await workbench.refreshCredentials()
    } finally {
      if (attempts.current.get(provider) === attempt) {
        remove(provider)
        toast.success(t('credentialsPage.toast.oauthCompleted'))
        if (!attempts.current.size) onComplete()
      }
    }
  }

  const pollOAuthStatusUntilSettled = async (provider: CredentialOAuthProvider, state: string) => {
    const signal = nextAttempt(provider)
    let consecutiveErrors = 0

    for (let attempt = 0; attempt < OAUTH_STATUS_POLL_MAX_ATTEMPTS; attempt += 1) {
      try {
        const result = await workbench.checkOAuthStatus(state)
        if (signal.aborted) return

        consecutiveErrors = 0
        setOAuthStatuses((current) => ({ ...current, [provider]: result }))
        if (isCredentialOAuthSuccess(result.status)) {
          await handleOAuthFlowComplete(provider, signal)
          return
        }
        if (isCredentialOAuthFailure(result.status)) {
          toast.error(result.error ?? result.status)
          return
        }
      } catch (error) {
        if (signal.aborted) return

        // Tolerate transient request failures; only give up after several in a row.
        consecutiveErrors += 1
        if (consecutiveErrors >= OAUTH_STATUS_POLL_MAX_CONSECUTIVE_ERRORS) {
          toast.error(error instanceof Error ? error.message : String(error))
          return
        }
      }

      await new Promise<void>((resolve) => {
        const finish = () => {
          clearTimeout(timer)
          signal.removeEventListener('abort', finish)
          resolve()
        }
        const timer = setTimeout(finish, OAUTH_STATUS_POLL_INTERVAL_MS)
        signal.addEventListener('abort', finish, { once: true })
      })
      if (signal.aborted) return
    }

    if (signal.aborted) return
    toast.info(t('credentialsPage.toast.oauthPollingStopped'))
  }

  const handleStartOAuth = async (provider: CredentialOAuthProvider) => {
    if (attempts.current.has(provider)) remove(provider)
    const signal = nextAttempt(provider)
    try {
      const result = await workbench.startOAuth({
        provider,
      })
      if (signal.aborted) return
      setOAuthSessions((current) => ({ ...current, [provider]: result }))
      setOAuthStatuses((current) => {
        const next = { ...current }
        if (result.state) next[provider] = { status: 'wait', error: null }
        else delete next[provider]
        return next
      })
      toast.success(t('credentialsPage.toast.oauthStarted'))
      // Device and plugin logins complete only while status is polled, and a CPA
      // host can capture a browser redirect without a pasted callback.
      if (result.state) void pollOAuthStatusUntilSettled(provider, result.state)
    } catch (error) {
      if (!signal.aborted) {
        remove(provider)
        toast.error(error instanceof Error ? error.message : String(error))
      }
    }
  }

  const handleCancelOAuth = async (provider: CredentialOAuthProvider) => {
    const state = oauthSessions[provider]?.state
    const current = attempts.current.get(provider)
    if (!state || !current || current.signal.aborted) return
    const signal = nextAttempt(provider)
    try {
      const cancelled = await workbench.cancelOAuth(state)
      if (signal.aborted) return
      if (cancelled) {
        remove(provider)
        toast.success(t('credentialActions.cancelled'))
        return
      }
      const result = await workbench.checkOAuthStatus(state)
      if (signal.aborted) return
      setOAuthStatuses((prev) => ({ ...prev, [provider]: result }))
      if (isCredentialOAuthSuccess(result.status)) await handleOAuthFlowComplete(provider, signal)
      else if (isCredentialOAuthFailure(result.status)) toast.error(result.error ?? result.status)
      else toast.info(t('credentialActions.stopped'))
    } catch (error) {
      if (!signal.aborted)
        toast.error(t(operationErrorKey(error)) + ' · ' + t('credentialActions.stopped'))
    }
  }

  const handleCheckOAuthStatus = async (provider: CredentialOAuthProvider, state: string) => {
    if (!state.trim()) return
    const signal = attempts.current.get(provider)?.signal
    if (!signal || signal.aborted || !oauthSessions[provider]) return
    if (oauthSessions[provider]?.state && oauthSessions[provider]?.state !== state.trim())
      throw new Error(t('safetyMessages.stateMismatch'))
    const result = await workbench.checkOAuthStatus(state.trim())
    if (signal.aborted) return
    setOAuthStatuses((current) => ({ ...current, [provider]: result }))
    if (isCredentialOAuthSuccess(result.status)) {
      await handleOAuthFlowComplete(provider, signal)
      return
    }
    toast.success(
      t('credentialsPage.toast.oauthStatusChecked', {
        status: t(`credentialsPage.oauth.statuses.${result.status}`, {
          defaultValue: result.status,
        }),
      }),
    )
  }

  const handleSubmitOAuthCallback = async (input: CredentialOAuthCallbackInput) => {
    const signal = attempts.current.get(input.provider)?.signal
    if (!signal || signal.aborted || !oauthSessions[input.provider]) return
    if (!matchesOAuthSession(oauthSessions[input.provider]?.state, input))
      throw new Error(t('safetyMessages.stateMismatch'))
    await workbench.submitOAuthCallback(input)
    if (signal.aborted) return
    toast.success(t('credentialsPage.toast.oauthCallbackSubmitted'))

    // The backend exchanges the code asynchronously; poll the status instead
    // of making the user click through the manual check.
    const state = resolveCredentialOAuthCallbackState(input)
    if (!state) return
    setOAuthStatuses((current) => ({
      ...current,
      [input.provider]: { status: 'wait', error: null },
    }))
    void pollOAuthStatusUntilSettled(input.provider, state)
  }

  return {
    oauthSessions,
    oauthStatuses,
    reset,
    onStartOAuth: handleStartOAuth,
    onCancelOAuth: handleCancelOAuth,
    onCheckOAuthStatus: handleCheckOAuthStatus,
    onSubmitOAuthCallback: handleSubmitOAuthCallback,
  }
}
