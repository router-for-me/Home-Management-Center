import { createManagementClient } from './client'
import { requireObject, requiredBoolean } from './operation'
import type { ManagementSessionInput } from './types'

const path = '/observability/transaction-details'

export function parseTransactionDetails(data: unknown) {
  const row = requireObject(data)
  const enabled = requiredBoolean(row.enabled)
  const effective = requiredBoolean(row.effective)
  if (!enabled && (effective || row.expires_at !== null))
    throw new Error('invalid_management_response')
  const time = typeof row.expires_at === 'string' ? Date.parse(row.expires_at) : NaN
  return { enabled, effective, expiresAt: Number.isFinite(time) ? time : null }
}
export async function fetchTransactionDetails(
  session: ManagementSessionInput,
  signal: AbortSignal,
) {
  const response = await createManagementClient(session).get<unknown>(path, {
    signal,
    validateStatus: (status) => [200, 404, 405].includes(status),
  })
  return response.status === 200 ? parseTransactionDetails(response.data) : null
}
export function transactionDetailsBody(duration: number | null) {
  if (duration === null) return { enabled: false }
  if (!Number.isInteger(duration) || duration < 1 || duration > 86400)
    throw new Error('invalid_duration')
  return { enabled: true, duration }
}
export async function setTransactionDetails(
  session: ManagementSessionInput,
  duration: number | null,
) {
  const { data } = await createManagementClient(session).put<unknown>(
    path,
    transactionDetailsBody(duration),
  )
  const status = parseTransactionDetails(data)
  if (status.enabled !== (duration !== null)) throw new Error('invalid_management_response')
  return status
}
