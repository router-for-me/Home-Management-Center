import { createFileRoute } from '@tanstack/react-router'

import { UsageObservabilityPage } from '@/features/usage-observability/usage-observability-page'
import { normalizeUsageRouteSearch } from '@/features/usage-observability/usage-route'

export const Route = createFileRoute('/admin/usage')({
  component: UsagePage,
  validateSearch: normalizeUsageRouteSearch,
})

function UsagePage() {
  const { view, ...scope } = normalizeUsageRouteSearch(Route.useSearch())
  const navigate = Route.useNavigate()

  return (
    <UsageObservabilityPage
      view={view}
      scope={scope}
      onScopeChange={(next) =>
        void navigate({ search: { view, ...next }, replace: true, resetScroll: false })
      }
      onViewChange={(view) =>
        void navigate({
          search: { view },
          replace: true,
        })
      }
    />
  )
}
