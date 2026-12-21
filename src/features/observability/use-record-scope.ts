import { type Dispatch, type SetStateAction, useState } from 'react'

import { type SessionScope, sessionFields } from '@/lib/api/management/session-filters'

export function useRecordScope<T extends { offset: number }>(
  baseUrl: string,
  connectedAt: string | null,
  filters: SessionScope & { offset: number },
  setFilters: Dispatch<SetStateAction<T>>,
) {
  const scope = JSON.stringify([
    baseUrl,
    connectedAt,
    ...sessionFields.map((field) => filters[field]),
  ])
  const [previousScope, setPreviousScope] = useState(scope)
  const [selectedId, setSelectedId] = useState<string | null>(null)

  // URL navigation bypasses the filter controls. Reset before a query can use
  // the previous page or detail ID with the new connection or session.
  if (scope !== previousScope) {
    setPreviousScope(scope)
    setSelectedId(null)
    if (filters.offset) setFilters((current) => ({ ...current, offset: 0 }))
  }

  const sessionActive = sessionFields.some((field) => filters[field])
  function keepRecordPage<Data>(
    previous: Data | undefined,
    query?: { queryKey: readonly unknown[] },
  ) {
    const key = query?.queryKey
    if (sessionActive || key?.[1] !== baseUrl || key[2] !== connectedAt) return undefined
    const previousFilters = key.at(-1) as SessionScope
    return sessionFields.some((field) => previousFilters[field]) ? undefined : previous
  }

  return { selectedId, setSelectedId, sessionActive, keepRecordPage }
}
