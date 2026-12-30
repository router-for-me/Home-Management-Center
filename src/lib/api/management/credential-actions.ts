import { createManagementClient } from './client'
import {
  type CredentialFilters,
  type CredentialResource,
  credentialFilterParams,
  getCredentialCooldownId,
} from './credentials'
import { requireObject, requiredArray, requiredBoolean, requiredText } from './operation'
import type { ManagementSessionInput } from './types'

export function refreshSelector(resource: CredentialResource, standalone = false) {
  if (resource.disabled || resource.runtimeOnly || resource.refreshUnsupported) return null
  const id = getCredentialCooldownId(resource)
  if (!standalone && resource.ownership && id) return { id, filters: resource.filters }
  const index = resource.authIndex ?? getCredentialCooldownId(resource)
  if (standalone && !resource.name) return null
  if (index) return { auth_index: index, ...(standalone ? { name: resource.name } : {}) }
  return resource.name ? { name: resource.name } : null
}
export type RefreshTarget =
  | NonNullable<ReturnType<typeof refreshSelector>>
  | { all: true; filters?: CredentialFilters }
export function readRefreshResults(data: unknown, all: boolean) {
  const row = requireObject(data)
  if (row.ok !== true) throw new Error('invalid_management_response')
  if (!all) {
    requireObject(row.auth)
    return null
  }
  return requiredArray(row.results).map((value) => {
    const result = requireObject(value)
    return { id: requiredText(result.id), success: requiredBoolean(result.success) }
  })
}
export async function refreshCredentialTokens(
  session: ManagementSessionInput,
  target: RefreshTarget,
) {
  const all = 'all' in target
  const { filters, ...selector } = target
  const { data } = await createManagementClient(session).post<unknown>(
    '/credentials/refresh',
    selector,
    { params: credentialFilterParams(filters), timeout: all ? 300000 : 60000 },
  )
  return readRefreshResults(data, all)
}

export async function cancelOAuthSession(session: ManagementSessionInput, state: string) {
  if (!state.trim()) throw new Error('missing_state')
  const { data } = await createManagementClient(session).delete<unknown>('/oauth/session', {
    params: { state },
  })
  return requiredBoolean(requireObject(data).cancelled)
}
