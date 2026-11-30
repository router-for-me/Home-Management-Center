import { useQuery } from '@tanstack/react-query'

import { fetchModelPrices, toBillingApiError } from '@/lib/api/management/billing'
import { useSessionStore } from '@/stores/session-store'

export function useModelPriceRules(enabled: boolean) {
  const baseUrl = useSessionStore((state) => state.baseUrl)
  const managementKey = useSessionStore((state) => state.managementKey)
  const connectedAt = useSessionStore((state) => state.connectedAt)
  return useQuery({
    queryKey: ['billing', 'modelPrices', baseUrl, connectedAt],
    enabled,
    retry: false,
    queryFn: async () => {
      try {
        return await fetchModelPrices({ baseUrl, managementKey }, { provider: '', model: '' })
      } catch (error) {
        throw toBillingApiError(error)
      }
    },
  })
}
