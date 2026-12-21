import { type SessionScope, normalizeSessionScope } from '@/lib/api/management/session-filters'
import type { TreeLookup } from '@/lib/api/management/usage-session-tree'

export type SessionFilterProps = {
  scope?: SessionScope
  onScopeChange?: (scope: SessionScope) => void
}

export type UsageWorkspaceView = 'overview' | 'requests'

type UsageRouteSearch = SessionScope & {
  view: UsageWorkspaceView
}

export function normalizeUsageRouteSearch(search: Record<string, unknown>): UsageRouteSearch {
  const rawView = typeof search.view === 'string' ? search.view.trim().toLowerCase() : ''
  return {
    ...normalizeSessionScope(search),
    view: rawView === 'requests' ? 'requests' : 'overview',
  }
}

export function normalizeTreeSearch(search: Record<string, unknown>): { by?: TreeLookup } {
  return { by: search.by === 'root' || search.by === 'request' ? search.by : undefined }
}
