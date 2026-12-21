export const sessionFields = ['sessionId', 'parentSessionId', 'rootSessionId'] as const
export type SessionField = (typeof sessionFields)[number]
export type SessionScope = Partial<Record<SessionField, string>>
export const emptySessionFilters = { sessionId: '', parentSessionId: '', rootSessionId: '' }

export function normalizeSessionScope(input: Record<string, unknown>): SessionScope {
  for (const field of sessionFields) {
    const value = input[field]
    if (typeof value === 'string' && value.trim()) return { [field]: value.trim() }
  }
  return {}
}
export function sessionQueryParams(filters: SessionScope) {
  const scope = normalizeSessionScope(filters)
  if (scope.sessionId) return { session_id: scope.sessionId }
  if (scope.parentSessionId) return { parent_session_id: scope.parentSessionId }
  if (scope.rootSessionId) return { root_session_id: scope.rootSessionId }
  return {}
}
