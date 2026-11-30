import { createFileRoute } from '@tanstack/react-router'

import { normalizeBillingRouteSearch } from '@/features/billing/billing-model'
import { BillingWorkbenchPage } from '@/features/billing/billing-workbench-page'

export const Route = createFileRoute('/admin/billing')({
  component: BillingPage,
  validateSearch: normalizeBillingRouteSearch,
})

function BillingPage() {
  return <BillingWorkbenchPage />
}
