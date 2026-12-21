import { useMutationState, useQueryClient } from '@tanstack/react-query'

import { useManagementSession } from '@/features/observability/use-management-session'

// A null credential is a cluster-wide collection. Inspect the shared mutation cache
// at submission too, since a second click can precede the next render.
function targetOf(variables: unknown) {
  return (variables as { credentialId: string | null }).credentialId
}

export function useQuotaActivity() {
  const { session, connectedAt } = useManagementSession()
  const client = useQueryClient()
  const mutationKey = ['upstream-quota-action', session.baseUrl, connectedAt] as const
  const pending = useMutationState({
    filters: { mutationKey: ['upstream-quota-action'], status: 'pending' },
    select: (mutation) => ({
      scope: mutation.options.mutationKey,
      id: targetOf(mutation.state.variables),
    }),
  })
    .filter(({ scope }) => scope?.[1] === session.baseUrl && scope[2] === connectedAt)
    .map(({ id }) => id)
  return {
    options: { mutationKey, retry: false, gcTime: 0, networkMode: 'always' as const },
    all: pending.includes(null),
    ids: new Set(pending.filter((id): id is string => id !== null)),
    busy: (id: string | null) =>
      client.isMutating({
        mutationKey,
        predicate: ({ state }) => {
          const active = targetOf(state.variables)
          return id === null || active === null || id === active
        },
      }) > 0,
  }
}
