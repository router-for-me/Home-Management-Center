import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'

import {
  type UserApiKeyInput,
  type UserApiKeyResource,
  createUserApiKey,
  deleteUserApiKey,
  fetchUserApiKeys,
  updateUserApiKey,
} from '@/lib/api/user/api-keys'
import { type UserAccount, type UserPasskeyResource, fetchUserMe } from '@/lib/api/user/auth'
import {
  requestUserEmailVerification,
  unlinkUserEmail,
  updateUserEmail,
} from '@/lib/api/user/email'
import { createUserPasskeyWithBrowser, deleteUserPasskey } from '@/lib/api/user/passkeys'
import {
  type BindTotpInput,
  type ChangePasswordInput,
  bindUserTotp,
  changeUserPassword,
  deleteUserTotp,
  fetchUserTotpSetup,
} from '@/lib/api/user/security'
import { useUserSessionStore } from '@/stores/user-session-store'

import { useUserCapabilities } from './use-user-capabilities'

function toError(error: unknown) {
  if (error instanceof Error) return error
  if (
    typeof error === 'object' &&
    error !== null &&
    !Array.isArray(error) &&
    typeof (error as { message?: unknown }).message === 'string'
  ) {
    return new Error((error as { message: string }).message, { cause: error })
  }

  return new Error(String(error))
}

export function useUserWorkspace() {
  const queryClient = useQueryClient()
  const status = useUserSessionStore((state) => state.status)
  const baseUrl = useUserSessionStore((state) => state.baseUrl)
  const token = useUserSessionStore((state) => state.token)
  const sessionVersion = useUserSessionStore((state) => state.sessionVersion)
  const user = useUserSessionStore((state) => state.user)
  const updateUser = useUserSessionStore((state) => state.updateUser)
  const replaceAuthenticatedSession = useUserSessionStore(
    (state) => state.replaceAuthenticatedSession,
  )
  const authenticated = status === 'authenticated' && Boolean(token)
  const capabilitiesQuery = useUserCapabilities()
  const session = {
    baseUrl,
    token: token ?? '',
  }
  const apiKeysQueryKey = ['user-api-keys', baseUrl, sessionVersion]
  const userQueryKey = ['user-info', baseUrl, sessionVersion]
  const syncUser = (nextUser: UserAccount) => {
    const current = useUserSessionStore.getState()
    if (current.token !== session.token || current.baseUrl !== baseUrl) return
    updateUser(nextUser)
    queryClient.setQueryData(userQueryKey, nextUser)
  }

  const userQuery = useQuery({
    queryKey: userQueryKey,
    gcTime: 0,
    enabled: authenticated,
    queryFn: () => fetchUserMe(session),
    staleTime: 30_000,
    refetchOnMount: 'always',
  })

  const apiKeysQuery = useQuery({
    queryKey: apiKeysQueryKey,
    gcTime: 0,
    enabled: authenticated,
    queryFn: () => fetchUserApiKeys(session),
  })

  const invalidateApiKeys = () =>
    Promise.all([
      queryClient.invalidateQueries({ queryKey: apiKeysQueryKey }),
      queryClient.invalidateQueries({ queryKey: ['user-models-accessible', baseUrl] }),
    ])

  const createKeyMutation = useMutation({
    gcTime: 0,
    mutationFn: (input: UserApiKeyInput) => createUserApiKey(session, input),
    onSettled: invalidateApiKeys,
    onError: toError,
  })

  const updateKeyMutation = useMutation({
    gcTime: 0,
    mutationFn: ({ resource, input }: { resource: UserApiKeyResource; input: UserApiKeyInput }) =>
      updateUserApiKey(session, resource, input),
    onSettled: invalidateApiKeys,
    onError: toError,
  })

  const deleteKeyMutation = useMutation({
    gcTime: 0,
    mutationFn: (resource: UserApiKeyResource) => deleteUserApiKey(session, resource),
    onSettled: invalidateApiKeys,
    onError: toError,
  })

  const showTotpMutation = useMutation({
    mutationFn: (input: { regenerate?: boolean }) => fetchUserTotpSetup(session, input),
    onError: toError,
  })

  const bindTotpMutation = useMutation({
    mutationFn: (input: BindTotpInput) => bindUserTotp(session, input),
    onSuccess: (nextUser) => {
      syncUser(nextUser)
    },
    onError: toError,
  })

  const deleteTotpMutation = useMutation({
    mutationFn: () => deleteUserTotp(session),
    onSuccess: (nextUser) => {
      syncUser(nextUser)
    },
    onError: toError,
  })

  const changePasswordMutation = useMutation({
    mutationFn: (input: ChangePasswordInput) => changeUserPassword(session, input),
    onSuccess: (result) => {
      if (!result.session) {
        syncUser(result.user)
        return
      }

      replaceAuthenticatedSession(result.session)
      queryClient.setQueryData(
        ['user-info', baseUrl, useUserSessionStore.getState().sessionVersion],
        result.session.user,
      )
      queryClient.removeQueries({ queryKey: userQueryKey, exact: true })
      queryClient.removeQueries({ queryKey: apiKeysQueryKey, exact: true })
    },
    onError: toError,
  })

  const unlinkEmailMutation = useMutation({
    mutationFn: async () => {
      const account = await unlinkUserEmail(session)
      const current = useUserSessionStore.getState()
      if (
        current.token !== session.token ||
        current.baseUrl !== session.baseUrl ||
        account.id !== (userQuery.data ?? user)?.id
      )
        throw new Error('email_update_unconfirmed')
      return account
    },
    retry: false,
    onMutate: () => queryClient.cancelQueries({ queryKey: userQueryKey }),
    onSuccess: (next) => {
      syncUser(next)
    },
  })

  const updateEmailMutation = useMutation({
    mutationFn: (email: string) => updateUserEmail(session, email),
    onSuccess: (nextUser) => {
      syncUser(nextUser)
    },
    onError: toError,
  })

  const requestEmailVerificationMutation = useMutation({
    mutationFn: () => requestUserEmailVerification(session),
    onError: toError,
  })

  const createPasskeyMutation = useMutation({
    mutationFn: (input: { name?: string }) => createUserPasskeyWithBrowser(session, input),
    onSuccess: (passkey) => {
      const currentUser =
        queryClient.getQueryData<UserAccount>(userQueryKey) ?? useUserSessionStore.getState().user

      if (!currentUser) return

      syncUser({
        ...currentUser,
        passkeyCount: currentUser.passkeyCount + 1,
        passkeys: passkey
          ? [...currentUser.passkeys.filter((item) => item.id !== passkey.id), passkey]
          : currentUser.passkeys,
      })
    },
    onError: toError,
  })

  const deletePasskeyMutation = useMutation({
    mutationFn: (passkey: UserPasskeyResource) => deleteUserPasskey(session, passkey),
    onSuccess: (_, passkey) => {
      const currentUser =
        queryClient.getQueryData<UserAccount>(userQueryKey) ?? useUserSessionStore.getState().user

      if (!currentUser) return

      syncUser({
        ...currentUser,
        passkeyCount: Math.max(0, currentUser.passkeyCount - 1),
        passkeys: currentUser.passkeys.filter((item) => item.id !== passkey.id),
      })
    },
    onError: toError,
  })

  const effectiveUser = userQuery.data ?? user

  return {
    user: effectiveUser,
    userLoading: userQuery.isLoading,
    authenticated,
    apiKeys: apiKeysQuery.data ?? [],
    apiKeysLoading: apiKeysQuery.isLoading,
    apiKeysFetching: apiKeysQuery.isFetching,
    apiKeysError: apiKeysQuery.error ? toError(apiKeysQuery.error).message : null,
    refreshApiKeys: apiKeysQuery.refetch,
    createApiKey: createKeyMutation.mutateAsync,
    updateApiKey: updateKeyMutation.mutateAsync,
    deleteApiKey: deleteKeyMutation.mutateAsync,
    showTotpSetup: showTotpMutation.mutateAsync,
    totpSetup: showTotpMutation.data ?? null,
    totpSetupLoading: showTotpMutation.isPending,
    bindTotp: bindTotpMutation.mutateAsync,
    totpBinding: bindTotpMutation.isPending,
    deleteTotp: deleteTotpMutation.mutateAsync,
    totpDeleting: deleteTotpMutation.isPending,
    changePassword: changePasswordMutation.mutateAsync,
    passwordChanging: changePasswordMutation.isPending,
    userCapabilities: capabilitiesQuery.data ?? null,
    userCapabilitiesLoading: capabilitiesQuery.isLoading,
    userCapabilitiesError: capabilitiesQuery.error
      ? toError(capabilitiesQuery.error).message
      : null,
    refreshUserCapabilities: capabilitiesQuery.refetch,
    updateEmail: updateEmailMutation.mutateAsync,
    unlinkEmail: unlinkEmailMutation.mutateAsync,
    emailUpdating: updateEmailMutation.isPending || unlinkEmailMutation.isPending,
    requestEmailVerification: requestEmailVerificationMutation.mutateAsync,
    emailVerificationRequesting: requestEmailVerificationMutation.isPending,
    passkeys: effectiveUser?.passkeys ?? [],
    createPasskey: createPasskeyMutation.mutateAsync,
    passkeyCreating: createPasskeyMutation.isPending,
    deletePasskey: deletePasskeyMutation.mutateAsync,
    passkeyDeleting: deletePasskeyMutation.isPending,
    apiKeysMutating:
      createKeyMutation.isPending || updateKeyMutation.isPending || deleteKeyMutation.isPending,
    mutating:
      createKeyMutation.isPending ||
      updateKeyMutation.isPending ||
      deleteKeyMutation.isPending ||
      showTotpMutation.isPending ||
      bindTotpMutation.isPending ||
      deleteTotpMutation.isPending ||
      changePasswordMutation.isPending ||
      updateEmailMutation.isPending ||
      unlinkEmailMutation.isPending ||
      requestEmailVerificationMutation.isPending ||
      createPasskeyMutation.isPending ||
      deletePasskeyMutation.isPending,
  }
}
