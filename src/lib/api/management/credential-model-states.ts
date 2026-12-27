import { createManagementClient } from './client'
import {
  optionalNumber,
  optionalText,
  requireObject,
  requiredArray,
  requiredBoolean,
  requiredText,
} from './operation'
import type { ManagementSessionInput } from './types'

export type StateFilters = { provider?: string; model?: string; credentialId?: string }
export function parseModelStates(value: unknown, id?: string) {
  const data = requireObject(value)
  const node = requireObject(data.node)
  if (data.source !== 'runtime') throw new Error('invalid_management_response')
  const credentials = id ? [data.credential] : requiredArray(data.credentials)
  return {
    ip: optionalText(node.ip),
    port: optionalNumber(node.port),
    observedAt: requiredText(data.observed_at),
    credentials: credentials.map((entry) => {
      const row = requireObject(entry)
      const credentialId = requiredText(row.credential_id)
      if (id && id !== credentialId) throw new Error('invalid_management_response')
      return {
        id: credentialId,
        label: optionalText(row.label),
        provider: optionalText(row.provider),
        refreshBlocked: requiredBoolean(row.refresh_blocked),
        models: requiredArray(row.models).map((value) => {
          const m = requireObject(value)
          const error = m.last_error ? requireObject(m.last_error) : null
          return {
            model: requiredText(m.model),
            registered: requiredBoolean(m.registered),
            blocked: requiredBoolean(m.blocked),
            reason: requiredText(m.block_reason),
            upstream: optionalText(m.upstream_model),
            key: optionalText(m.state_key),
            history: optionalText(m.status),
            httpStatus: optionalNumber(error?.http_status) ?? optionalNumber(error?.status_code),
            errorCode: optionalText(error?.code),
            remaining: optionalText(m.remaining_cooldown),
            retryAt: optionalText(m.next_retry_after),
          }
        }),
      }
    }),
  }
}
export async function fetchModelStates(
  session: ManagementSessionInput,
  id: string | undefined,
  filters: StateFilters,
  signal: AbortSignal,
) {
  const path = id
    ? '/credentials/' + encodeURIComponent(id) + '/model-states'
    : '/credentials/model-states'
  const { data } = await createManagementClient(session).get<unknown>(path, {
    params: {
      model: filters.model?.trim() || undefined,
      provider: filters.provider?.trim() || undefined,
      credential_id: id ? undefined : filters.credentialId?.trim() || undefined,
    },
    signal,
  })
  return parseModelStates(data, id)
}
