import { getCredentialDisplayName } from '@/features/credentials/credential-display'
import {
  type UpstreamQuotaEntry,
  findUpstreamQuotaEntry,
  isQuotaAttentionEntry,
} from '@/features/upstream/upstream-quota-model'
import {
  type CredentialFilters,
  type CredentialResource,
  type CredentialStatusFilter,
  supportsCredentialWebsockets,
} from '@/lib/api/management/credentials'

export type CredentialFilterState = {
  scope?: CredentialFilters
  search: string
  statusFilter: CredentialStatusFilter
  providerFilter: string
  quotaAvailable: boolean
  attentionOnly: boolean
  websocketOnly: boolean
}

export function isCredentialWebsocketEnabled(resource: CredentialResource) {
  return (
    supportsCredentialWebsockets(resource) &&
    resource.metadataAvailability.websockets &&
    resource.websockets
  )
}

export function hasCredentialFilters({
  scope,
  search,
  statusFilter,
  providerFilter,
  quotaAvailable,
  attentionOnly,
  websocketOnly,
}: CredentialFilterState) {
  return (
    !!(scope?.ownership || scope?.userId || scope?.proxyId) ||
    search.trim().length > 0 ||
    statusFilter !== 'all' ||
    providerFilter !== 'all' ||
    (quotaAvailable && attentionOnly) ||
    websocketOnly
  )
}

export function filterCredentialResources(
  resources: CredentialResource[],
  quotaMap: Map<string, UpstreamQuotaEntry>,
  {
    scope,
    search,
    statusFilter,
    providerFilter,
    quotaAvailable,
    attentionOnly,
    websocketOnly,
  }: CredentialFilterState,
) {
  const normalizedSearch = search.trim().toLowerCase()

  return resources.filter((resource) => {
    if (scope?.ownership && resource.ownership !== scope.ownership) return false
    if (scope?.userId && resource.userId !== scope.userId) return false
    if (scope?.proxyId && resource.effectiveProxyId !== scope.proxyId) return false
    if (resource.ownership && statusFilter !== 'all' && statusFilter !== 'unavailable') {
      if (resource.status !== statusFilter) return false
    } else {
      if (statusFilter === 'active' && (resource.disabled || resource.unavailable)) return false
      if (statusFilter === 'disabled' && !resource.disabled) return false
    }
    if (statusFilter === 'unavailable' && !resource.unavailable) return false
    if (
      providerFilter !== 'all' &&
      resource.provider.toLowerCase() !== providerFilter.toLowerCase()
    )
      return false
    if (quotaAvailable && attentionOnly) {
      const entry = findUpstreamQuotaEntry(quotaMap, resource)
      if (!entry || !isQuotaAttentionEntry(entry)) return false
    }
    if (websocketOnly && !isCredentialWebsocketEnabled(resource)) return false
    if (!normalizedSearch) return true

    return [
      getCredentialDisplayName(resource),
      resource.name,
      resource.authIndex,
      resource.email,
      resource.account,
      resource.provider,
      resource.type,
      resource.note,
      resource.username,
      resource.proxyName,
      resource.effectiveProxyId,
      resource.identifier,
    ]
      .filter(Boolean)
      .some((value) => value?.toLowerCase().includes(normalizedSearch))
  })
}
