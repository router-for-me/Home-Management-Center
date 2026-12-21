import { createFileRoute } from '@tanstack/react-router'

import { SessionTreePage } from '@/features/usage-observability/session-tree-page'
import { normalizeTreeSearch } from '@/features/usage-observability/usage-route'

export const Route = createFileRoute('/admin/sessions/$sessionId')({
  validateSearch: normalizeTreeSearch,
  component: SessionPage,
})
function SessionPage() {
  const { sessionId } = Route.useParams()
  const { by = 'session' } = Route.useSearch()
  return <SessionTreePage key={JSON.stringify([by, sessionId])} id={sessionId} by={by} />
}
