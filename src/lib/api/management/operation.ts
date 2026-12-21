import axios from 'axios'

import { toManagementApiError } from './client'

export function operationErrorKey(error: unknown, writing = false) {
  const { status } = toManagementApiError(error)
  if (status === 401 || status === 403) return 'operationState.forbidden'
  if (
    status === 405 ||
    (status === 404 && axios.isAxiosError(error) && typeof error.response?.data === 'string')
  )
    return 'operationState.unsupported'
  if (error instanceof Error && error.message === 'invalid_management_response')
    return 'operationState.invalid'
  return writing ? 'operationState.unconfirmed' : 'operationState.unavailable'
}

export function requireObject(data: unknown): Record<string, unknown> {
  if (!data || typeof data !== 'object' || Array.isArray(data))
    throw new Error('invalid_management_response')
  return data as Record<string, unknown>
}
export function requiredBoolean(value: unknown) {
  if (typeof value !== 'boolean') throw new Error('invalid_management_response')
  return value
}
export function requiredArray(value: unknown) {
  if (!Array.isArray(value)) throw new Error('invalid_management_response')
  return value as unknown[]
}
export function optionalText(value: unknown) {
  return typeof value === 'string' && value.trim() ? value.trim() : null
}
export function requiredText(value: unknown) {
  const text = optionalText(value)
  if (!text) throw new Error('invalid_management_response')
  return text
}
export function optionalNumber(value: unknown) {
  return typeof value === 'number' && Number.isFinite(value) ? value : null
}
