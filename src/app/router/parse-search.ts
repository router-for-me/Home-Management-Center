import { defaultParseSearch } from '@tanstack/react-router'

import { sessionFields } from '@/lib/api/management/session-filters'

export function parseRouterSearch(search: string) {
  const parsed: Record<string, unknown> = defaultParseSearch(search)
  // An opaque ID in an external link may look like JSON or exceed Number.MAX_SAFE_INTEGER.
  for (const field of sessionFields) {
    if (parsed[field] === undefined || typeof parsed[field] === 'string') continue
    parsed[field] = new URLSearchParams(search).getAll(field).find((id) => id.trim())
  }
  return parsed
}
