import {
  type ComponentProps,
  type FormEvent,
  type ReactNode,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react'

import { useNavigate, useSearch } from '@tanstack/react-router'

import {
  AlertTriangle,
  BarChart3,
  Check,
  Copy,
  Download,
  Eye,
  Info,
  Loader2,
  PackageCheck,
  Pencil,
  Plus,
  RefreshCw,
  Route,
  Search,
  Trash2,
  WalletCards,
} from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { toast } from 'sonner'

import { DateTimeRangePicker } from '@/components/shared/date-time-range-picker'
import {
  DrawerScaffoldBody,
  DrawerScaffoldContent,
  DrawerScaffoldFooter,
  DrawerScaffoldHeader,
} from '@/components/shared/drawer-scaffold'
import { TableEmptyState } from '@/components/shared/empty-state'
import { CallerUser, EmptyValue, emptyValueText } from '@/components/shared/empty-value'
import {
  filterRowClassName,
  flexibleFilterFieldClassName,
  formGridClassName,
} from '@/components/shared/form-layout'
import { PageHeader } from '@/components/shared/page-header'
import { ProviderLogo } from '@/components/shared/provider-logo'
import { RowActions } from '@/components/shared/row-actions'
import { useSecondaryColumns } from '@/components/shared/table-columns'
import {
  ContainedTable,
  TablePaginationStatus,
  TableSurface,
  TableSurfaceContent,
  TableSurfaceHeader,
  stickyTableHeaderClassName,
} from '@/components/shared/table-surface'
import { TableSpacerRow, useVirtualTableRows } from '@/components/shared/virtual-table-rows'
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog'
import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Sheet, SheetDescription, SheetTitle } from '@/components/ui/sheet'
import { Skeleton } from '@/components/ui/skeleton'
import { Switch } from '@/components/ui/switch'
import { TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Textarea } from '@/components/ui/textarea'
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip'
import {
  type BillingTab,
  type DateRangePreset,
  alignBillingFiltersToReportTimezone,
  billingPageSizes,
  createDatePresetRange,
  createDefaultBillingFilters,
  defaultBillingPagination,
  getNextOffset,
  getPreviousOffset,
} from '@/features/billing/billing-model'
import { ModelPriceImportSheet } from '@/features/billing/model-price-import-sheet'
import {
  type BillingModelPriceCandidate,
  useBillingWorkbench,
} from '@/features/billing/use-billing-workbench'
import { usePersistentPagination } from '@/hooks/use-persistent-pagination'
import { BillingSettingsUnconfirmed, billingSettingsErrorKey } from '@/lib/api/management/billing'
import type { DiagnosticFilter } from '@/lib/api/management/billing-types'
import type {
  BalanceRecord,
  BillingFilters,
  BillingPagination,
  BillingServiceTierSource,
  BillingSettingsUpdate,
  ChargeRecord,
  ModelPrice,
  ModelPriceInput,
  ModelPriceSource,
} from '@/lib/api/management/billing-types'
import type { BillingModelTarget } from '@/lib/api/management/models'
import type { UserResource } from '@/lib/api/management/users'
import {
  formatCreditAmount,
  formatDetailedCreditAmount,
  formatModelPrice,
  formatSignedCreditAmount,
  formatSignedDetailedCreditAmount,
} from '@/lib/billing/amount-format'
import { hasSeparateCacheWriteRate } from '@/lib/billing/cache-write-pricing'
import { formatCharge, usageMetrics } from '@/lib/billing/metering'
import { createBillingModelPriceCandidateId } from '@/lib/billing/model-price-candidates'
import { isTargetPriceRule } from '@/lib/billing/model-price-coverage'
import type {
  ModelPriceImportApplyItem,
  ModelPriceImportApplyResult,
  ModelPriceImportOverwriteMode,
  ModelPriceImportProgress,
  ModelPriceImportTargetFilter,
} from '@/lib/billing/model-price-import-types'
import { uiPreferenceKeys } from '@/lib/ui-preferences'
import { cn } from '@/lib/utils'
import { useConsoleUiStore } from '@/stores/ui-store'

import { AdvancedPriceEditor, parseAdvancedPrices, priceDraft } from './advanced-prices'
import { ChargeBreakdown } from './charge-breakdown'

type SheetMode =
  | { type: 'charge-detail'; record: ChargeRecord }
  | { type: 'balance-detail'; record: BalanceRecord }
  | { type: 'model-price-create' }
  | { type: 'model-price-edit'; resource: ModelPrice }
  | {
      type: 'model-price-import'
      intent: 'import' | 'refresh-synced'
      initialOverwriteMode?: ModelPriceImportOverwriteMode
      initialTargetFilter?: ModelPriceImportTargetFilter
    }

type PendingDelete = { type: 'model-price'; resource: ModelPrice }

const tabs: BillingTab[] = ['overview', 'charges', 'balanceRecords', 'modelPrices']
const modelPriceNumberFields = [
  'minInputTokens',
  'inputPricePerMillion',
  'outputPricePerMillion',
  'cacheReadPricePerMillion',
  'cacheWritePricePerMillion',
  'requestPrice',
] as const

type ModelPriceNumberField = (typeof modelPriceNumberFields)[number]
type ModelPriceDraft = Omit<ModelPriceInput, ModelPriceNumberField | 'serviceTier'> & {
  [key in ModelPriceNumberField]: string
} & {
  serviceTier: string
}

function isUnpricedCharge(record: ChargeRecord) {
  return record.costDiagnostic === 'unpriced_model'
}

function chargeMessage(record: ChargeRecord, t: ReturnType<typeof useTranslation>['t']) {
  const legacy =
    record.diagnosticInferred || !record.hasDiagnostic ? ' · ' + t('billingPage.common.legacy') : ''
  if (isUnpricedCharge(record)) return formatUnpricedChargeMessage(record, t) + legacy
  if (record.costDiagnostic === 'zero_price') return t('chargeAudit.zero_price') + legacy
  if (record.costDiagnostic === 'pricing_expr_error' || record.costBreakdown?.expressionError)
    return t('chargeAudit.fallback') + legacy
  return record.costDiagnostic ? record.costDiagnostic + legacy : null
}
function formatUnpricedChargeMessage(
  record: Pick<ChargeRecord, 'provider' | 'model'>,
  t: ReturnType<typeof useTranslation>['t'],
) {
  return t('billingPage.chargeDetail.unpricedDescription', {
    provider: record.provider || emptyValueText,
    model: record.model || emptyValueText,
  })
}

export function formatChargeTokenSummary(
  record: Pick<
    ChargeRecord,
    'inputTokens' | 'outputTokens' | 'cacheTokens' | 'cacheReadTokens' | 'cacheWriteTokens'
  >,
  t: ReturnType<typeof useTranslation>['t'],
) {
  const input = formatRecordedCount(record.inputTokens, t)
  const output = formatRecordedCount(record.outputTokens, t)
  // The split is null without complete v2 token accounting on the linked usage
  // row; keep the combined cache counter instead of showing a fabricated split.
  if (record.cacheReadTokens == null || record.cacheWriteTokens == null) {
    return t('billingPage.charges.tokenSummary', {
      input,
      output,
      cache: formatRecordedCount(record.cacheTokens, t),
    })
  }
  return t('billingPage.charges.tokenSummaryCacheSplit', {
    input,
    output,
    cacheRead: formatNumber(record.cacheReadTokens),
    cacheWrite: formatNumber(record.cacheWriteTokens),
  })
}

function toModelPriceInput(
  resource: ModelPrice,
  enabled = resource.enabled,
  includeRuleScope = true,
): ModelPriceInput {
  return {
    provider: resource.provider,
    model: resource.model,
    ...(includeRuleScope
      ? {
          serviceTier: resource.serviceTier,
          minInputTokens: resource.minInputTokens,
        }
      : {}),
    inputPricePerMillion: resource.inputPricePerMillion,
    outputPricePerMillion: resource.outputPricePerMillion,
    cacheReadPricePerMillion: resource.cacheReadPricePerMillion,
    cacheWritePricePerMillion: resource.cacheWritePricePerMillion,
    requestPrice: resource.requestPrice,
    enabled,
    note: resource.note ?? undefined,
  }
}

function createModelPriceDraft(
  resource: ModelPrice | null,
  target?: BillingModelTarget,
): ModelPriceDraft {
  return {
    provider: resource?.provider ?? target?.provider ?? '',
    model: resource?.model ?? target?.model ?? '',
    serviceTier: resource?.serviceTier ?? '*',
    minInputTokens: String(resource?.minInputTokens ?? 0),
    inputPricePerMillion: String(resource?.inputPricePerMillion ?? 0),
    outputPricePerMillion: String(resource?.outputPricePerMillion ?? 0),
    cacheReadPricePerMillion: String(resource?.cacheReadPricePerMillion ?? 0),
    cacheWritePricePerMillion: String(resource?.cacheWritePricePerMillion ?? 0),
    requestPrice: String(resource?.requestPrice ?? 0),
    enabled: resource?.enabled ?? true,
    note: resource?.note ?? '',
  }
}

function parsePriceValue(value: string) {
  const trimmed = value.trim()
  if (!trimmed) return null

  const parsed = Number(trimmed)
  return Number.isFinite(parsed) && parsed >= 0 ? parsed : null
}

function formatContextBand(value: number, t: ReturnType<typeof useTranslation>['t']) {
  if (value === 0) return t('billingPage.prices.scope.baseContext')
  if (value === 272001) return t('billingPage.prices.scope.over272K')
  return t('billingPage.prices.scope.fromTokens', { count: formatNumber(value) })
}

const modelPriceServiceTiers = ['*', 'standard', 'flex', 'priority', 'ultrafast']

function formatServiceTier(value: string, t: ReturnType<typeof useTranslation>['t']) {
  if (value === '*') return t('billingPage.prices.tiers.wildcard')
  if (modelPriceServiceTiers.includes(value)) {
    return t(`billingPage.prices.tiers.${value}`)
  }
  return value
}

function ModelPriceTierOptions() {
  const { t } = useTranslation()
  return modelPriceServiceTiers.map((tier) => (
    <SelectItem key={tier} value={tier}>
      {formatServiceTier(tier, t)}
    </SelectItem>
  ))
}

function formatModelPriceIdentity(resource: ModelPrice, t: ReturnType<typeof useTranslation>['t']) {
  return `${resource.model} · ${formatServiceTier(resource.serviceTier, t)} · ${formatContextBand(resource.minInputTokens, t)}`
}

function formatDateTime(value: string | null | undefined, fallback: string, compact = false) {
  if (!value) return fallback
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return fallback

  return new Intl.DateTimeFormat(undefined, {
    dateStyle: compact ? 'short' : 'medium',
    timeStyle: 'short',
  }).format(date)
}

function formatRecordedCount(
  value: number | null | undefined,
  t: ReturnType<typeof useTranslation>['t'],
) {
  return value == null ? t('emptyValue.notRecorded') : formatNumber(value)
}

function formatNumber(value: number) {
  return new Intl.NumberFormat(undefined, { maximumFractionDigits: 0 }).format(value)
}

function CacheWritePriceValue({
  value,
  t,
  className,
}: {
  value: number
  t: ReturnType<typeof useTranslation>['t']
  className?: string
}) {
  if (hasSeparateCacheWriteRate(value)) {
    return <span className={cn('tabular-nums', className)}>{formatModelPrice(value)}</span>
  }

  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <button
          type="button"
          className={cn(
            'text-muted-foreground hover:text-foreground focus-visible:ring-ring/50 inline-flex text-left text-xs leading-4 underline decoration-dotted underline-offset-2 transition-colors focus-visible:rounded-sm focus-visible:ring-2 focus-visible:outline-none',
            className,
          )}
        >
          {t('billingPage.prices.cacheWritePricing.noSeparateRate')}
        </button>
      </TooltipTrigger>
      <TooltipContent className="max-w-80">
        {t('billingPage.prices.cacheWritePricing.noSeparateRateHint')}
      </TooltipContent>
    </Tooltip>
  )
}

function formatUserIdentity(user: UserResource) {
  return user.numericId !== null ? `${user.username} (#${user.numericId})` : user.username
}

// Charges and balance records carry a user id and no name: `billing_charge` has
// no username column and the API never sends one, so the name has to come from
// the users snapshot this page already loads. The record's own username is still
// preferred in case the API starts sending it.
export function formatUserReference(
  username: string,
  userId: number | null,
  users: UserResource[],
  fallback: string,
) {
  const matchedUser = userId !== null ? users.find((user) => user.numericId === userId) : undefined

  if (matchedUser) return formatUserIdentity(matchedUser)
  if (username && userId !== null) return `${username} (#${userId})`
  if (username) return username
  if (userId !== null) return `#${userId}`
  return fallback
}

// A charge stores a user id and no name, and a null id is not missing data: the
// key that paid simply belongs to no Home account. `api_key_label` is only set
// when the key row resolved, which is what tells those two cases apart.
function renderChargeUser(record: ChargeRecord, users: UserResource[]) {
  const resolved = formatUserReference(record.username, record.userId, users, '')
  if (resolved) return resolved
  return <CallerUser username={null} keyResolved={Boolean(record.apiKeyLabel.trim())} />
}

async function copyText(value: string) {
  if (navigator.clipboard?.writeText) {
    await navigator.clipboard.writeText(value)
  }
}

function BillingDisconnectedState() {
  const { t } = useTranslation()
  const openConnectionDialog = useConsoleUiStore((state) => state.openConnectionDialog)

  return (
    <section className="mx-auto grid w-full max-w-5xl gap-4">
      <div className="bg-card rounded-lg border p-6 shadow-sm">
        <div className="flex flex-col gap-5 md:flex-row md:items-start md:justify-between">
          <div className="flex min-w-0 gap-4">
            <div className="bg-primary/10 text-primary flex size-11 shrink-0 items-center justify-center rounded-md">
              <WalletCards className="size-5" aria-hidden="true" />
            </div>
            <div className="min-w-0">
              <h1 className="text-xl font-semibold tracking-normal">
                {t('billingPage.disconnected.title')}
              </h1>
              <p className="text-muted-foreground mt-2 max-w-2xl text-sm leading-6">
                {t('billingPage.disconnected.description')}
              </p>
            </div>
          </div>
          <Button className="md:shrink-0" onClick={openConnectionDialog}>
            <WalletCards className="size-4" aria-hidden="true" />
            {t('billingPage.disconnected.action')}
          </Button>
        </div>
      </div>
    </section>
  )
}

function ErrorNotice({ message, fallback }: { message: string | null; fallback: string }) {
  const showDetail = Boolean(message && message !== fallback)

  return (
    <div className="border-destructive/30 bg-destructive/10 text-destructive rounded-md border px-3 py-2 text-sm">
      <div>{fallback}</div>
      {showDetail ? <div className="mt-1 font-mono text-xs opacity-80">{message}</div> : null}
    </div>
  )
}

function CompactDrawerFormBody({ className, children }: ComponentProps<'div'>) {
  return (
    <DrawerScaffoldBody className="p-4 sm:p-5">
      <div className={cn('grid w-full gap-4', className)}>{children}</div>
    </DrawerScaffoldBody>
  )
}

function CompactField({
  label,
  hint,
  error,
  children,
}: {
  label: string
  hint?: string
  error?: string | null
  children: ReactNode
}) {
  return (
    <div className="grid gap-1.5 text-sm font-medium">
      <span>{label}</span>
      {children}
      {error ? (
        <p className="text-destructive text-xs leading-5 font-normal" aria-live="polite">
          {error}
        </p>
      ) : null}
      {hint ? <p className="text-muted-foreground text-xs leading-5 font-normal">{hint}</p> : null}
    </div>
  )
}

function StateBadge({ enabled }: { enabled: boolean }) {
  const { t } = useTranslation()

  return (
    <span
      className={cn(
        'inline-flex items-center rounded-md border px-2 py-1 text-xs font-medium',
        enabled
          ? 'border-success/30 bg-success/10 text-success'
          : 'border-warning/30 bg-warning/10 text-warning-foreground dark:text-warning',
      )}
    >
      {enabled ? t('billingPage.common.enabled') : t('billingPage.common.disabled')}
    </span>
  )
}

function StateToggle({
  enabled,
  disabled,
  label,
  onToggle,
}: {
  enabled: boolean
  disabled: boolean
  label: string
  onToggle: () => void
}) {
  return (
    <label className="control-md flex items-center justify-center px-0 sm:justify-start">
      <span className="hidden sm:inline-flex">
        <StateBadge enabled={enabled} />
      </span>
      <Switch
        checked={enabled}
        disabled={disabled}
        aria-label={label}
        onCheckedChange={onToggle}
        onClick={(event) => event.stopPropagation()}
      />
    </label>
  )
}

function PaginationBar({
  pagination,
  total,
  disabled,
  onChange,
}: {
  pagination: BillingPagination
  total: number
  disabled: boolean
  onChange: (pagination: BillingPagination) => void
}) {
  const { t } = useTranslation()
  const start = total === 0 ? 0 : pagination.offset + 1
  const end = Math.min(total, pagination.offset + pagination.limit)

  return (
    <div className="flex flex-col gap-3 border-t px-4 py-3 md:flex-row md:items-center md:justify-between">
      <TablePaginationStatus
        text={t('billingPage.pagination.range', { start, end, total })}
        announcementKey={`${pagination.offset}:${pagination.limit}`}
        busy={disabled}
      />
      <div className="flex flex-wrap items-center gap-2">
        <Select
          value={String(pagination.limit)}
          onValueChange={(value) => onChange({ limit: Number(value), offset: 0 })}
        >
          <SelectTrigger
            className="w-28"
            size="md"
            aria-label={t('billingPage.pagination.pageSize')}
          >
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {billingPageSizes.map((size) => (
              <SelectItem key={size} value={String(size)}>
                {t('billingPage.pagination.rows', { count: size })}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        <Button
          variant="outline"
          size="md"
          disabled={disabled || pagination.offset === 0}
          onClick={() => onChange({ ...pagination, offset: getPreviousOffset(pagination) })}
        >
          {t('billingPage.pagination.previous')}
        </Button>
        <Button
          variant="outline"
          size="md"
          disabled={disabled || pagination.offset + pagination.limit >= total}
          onClick={() => onChange({ ...pagination, offset: getNextOffset(pagination, total) })}
        >
          {t('billingPage.pagination.next')}
        </Button>
      </div>
    </div>
  )
}

function MetricStrip({
  title,
  description,
  items,
  columnsClassName,
}: {
  title: string
  description?: string
  items: Array<{ label: string; value: string; detail?: string; valueClassName?: string }>
  columnsClassName?: string
}) {
  return (
    <div className="bg-card rounded-lg border p-4">
      <h2 className="text-sm font-semibold">{title}</h2>
      {description && <p className="text-muted-foreground text-meta mt-1">{description}</p>}
      <div className={cn('mt-4 grid gap-4', columnsClassName)}>
        {items.map((item) => (
          <div
            key={item.label}
            className="min-w-0 border-t pt-3 first:border-t-0 first:pt-0 lg:border-t-0 lg:border-l lg:pt-0 lg:pl-4 lg:first:border-l-0 lg:first:pl-0"
          >
            <p className="text-muted-foreground truncate text-xs">{item.label}</p>
            <p
              className={cn(
                'mt-2 truncate text-lg font-semibold tabular-nums',
                item.valueClassName,
              )}
            >
              {item.value}
            </p>
            {item.detail ? (
              <p className="text-muted-foreground mt-1 truncate text-xs">{item.detail}</p>
            ) : null}
          </div>
        ))}
      </div>
    </div>
  )
}

function createDefaultBillingTextFilters() {
  return {
    user: '',
    model: '',
    provider: '',
  }
}

function BillingOverviewLoadingState() {
  const { t } = useTranslation()

  return (
    <div className="grid gap-4" aria-busy="true">
      <div className="bg-card rounded-lg border p-4 shadow-sm">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
          <div className="min-w-0">
            <h2 className="text-sm font-semibold">{t('billingPage.loading.overviewTitle')}</h2>
            <p className="text-muted-foreground mt-1 text-sm leading-6">
              {t('billingPage.loading.overviewDescription')}
            </p>
          </div>
          <Skeleton className="h-7 w-28 rounded-md" />
        </div>
        <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {Array.from({ length: 4 }).map((_, index) => (
            <div key={index} className="rounded-md border p-3">
              <Skeleton className="h-3 w-24 rounded-sm" />
              <Skeleton className="mt-3 h-6 w-32 rounded-sm" />
              <Skeleton className="mt-2 h-3 w-20 rounded-sm" />
            </div>
          ))}
        </div>
      </div>
      <div className="grid gap-4 xl:grid-cols-[minmax(0,1.4fr)_minmax(320px,0.6fr)]">
        <div className="bg-card rounded-lg border p-4 shadow-sm">
          <Skeleton className="h-4 w-32 rounded-sm" />
          <Skeleton className="mt-4 h-48 rounded-md" />
        </div>
        <div className="bg-card rounded-lg border p-4 shadow-sm">
          <Skeleton className="h-4 w-28 rounded-sm" />
          <div className="mt-4 grid gap-3">
            <Skeleton className="h-10 rounded-md" />
            <Skeleton className="h-10 rounded-md" />
            <Skeleton className="h-10 rounded-md" />
          </div>
        </div>
      </div>
    </div>
  )
}

function OverviewTab({ workbench }: { workbench: ReturnType<typeof useBillingWorkbench> }) {
  const { t } = useTranslation()
  const overview = workbench.overview

  if (workbench.overviewLoading) {
    return <BillingOverviewLoadingState />
  }

  if (workbench.overviewError) {
    return (
      <ErrorNotice
        message={workbench.overviewError}
        fallback={t('billingPage.error.description')}
      />
    )
  }

  if (!overview) {
    return (
      <TableEmptyState
        kind="empty"
        className="m-0 border-0"
        title={t('billingPage.overview.empty')}
      />
    )
  }

  const usage = usageMetrics(overview)
  return (
    <div className="grid gap-4">
      <MetricStrip
        title={t('billingPage.overview.metrics.financeSummary')}
        columnsClassName="lg:grid-cols-4"
        items={[
          {
            label: t('billingPage.overview.metrics.totalChargeAmount'),
            value:
              overview.totalChargeAmount == null
                ? t('emptyValue.notRecorded')
                : formatCreditAmount(overview.totalChargeAmount),
            detail: t('billingPage.overview.metrics.selectedRange'),
            valueClassName: 'text-destructive',
          },
          {
            label: t('billingPage.overview.metrics.totalRechargeAmount'),
            value: formatCreditAmount(overview.totalRechargeAmount),
            detail: t('billingPage.overview.metrics.selectedRange'),
            valueClassName: 'text-success',
          },
          {
            label: t('billingPage.overview.metrics.totalDeductAmount'),
            value: formatCreditAmount(overview.totalDeductAmount),
            detail: t('billingPage.overview.metrics.selectedRange'),
            valueClassName: 'text-warning-foreground dark:text-warning',
          },
          {
            label: t('billingPage.overview.metrics.totalBalance'),
            value: formatCreditAmount(overview.totalBalance),
            detail: t('billingPage.overview.metrics.currentSnapshot'),
          },
        ]}
      />
      {usage && (
        <MetricStrip
          title={t('billingPage.metering.range')}
          description={t('billingPage.metering.breakdownHint')}
          columnsClassName="lg:grid-cols-4"
          items={usage.map(([field, value]) => ({
            label: t(`billingPage.metering.${field}`),
            value: value == null ? t('emptyValue.notRecorded') : formatCreditAmount(value),
          }))}
        />
      )}
      <MetricStrip
        title={t('billingPage.overview.metrics.usageSummary')}
        description={usage ? t('billingPage.metering.trendHint') : undefined}
        columnsClassName="lg:grid-cols-5"
        items={[
          {
            label: t('billingPage.overview.metrics.requests'),
            value: formatNumber(overview.requestCount),
          },
          {
            label: t('billingPage.overview.metrics.inputTokens'),
            value: formatNumber(overview.inputTokens),
          },
          {
            label: t('billingPage.overview.metrics.outputTokens'),
            value: formatNumber(overview.outputTokens),
          },
          {
            label: t('billingPage.overview.metrics.cacheTokens'),
            value: formatNumber(overview.cacheTokens),
          },
          {
            label: t('billingPage.overview.metrics.activeUsers'),
            value: formatNumber(overview.activeUserCount),
          },
        ]}
      />
      <div className="grid gap-4 xl:grid-cols-[1.2fr_0.8fr]">
        <div className="bg-card rounded-lg border p-4">
          <div className="flex items-center justify-between gap-3">
            <h2 className="text-sm font-semibold">{t('billingPage.overview.trend.title')}</h2>
            <BarChart3 className="text-muted-foreground size-4" aria-hidden="true" />
          </div>
          {overview.dailyTrend.length === 0 ? (
            <TableEmptyState
              compact
              kind="empty"
              className="m-0 mt-4 min-h-28"
              title={t('billingPage.overview.trend.empty')}
            />
          ) : (
            <div className="mt-4 grid gap-2">
              {overview.dailyTrend.map((point) => (
                <div
                  key={point.date}
                  className="grid grid-cols-[minmax(0,1fr)_auto_auto] items-center gap-3 rounded-md border px-3 py-2 text-sm"
                >
                  <span className="truncate">{point.date}</span>
                  <span className="font-medium tabular-nums">
                    {formatCreditAmount(point.chargeAmount)}
                  </span>
                  <span className="text-muted-foreground tabular-nums">
                    {t('billingPage.overview.trend.requests', {
                      count: formatNumber(point.requestCount),
                    })}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
        <div className="grid gap-4">
          {[
            ['topUsers', overview.topUsers],
            ['topModels', overview.topModels],
            ['topProviders', overview.topProviders],
          ].map(([key, items]) => (
            <div key={key as string} className="bg-card rounded-lg border p-4">
              <h2 className="text-sm font-semibold">
                {t(`billingPage.overview.rank.${key as string}`)}
              </h2>
              {(items as typeof overview.topUsers).length === 0 ? (
                <TableEmptyState
                  compact
                  kind="empty"
                  className="m-0 mt-3 min-h-24"
                  title={t('billingPage.overview.rank.empty')}
                />
              ) : (
                <div className="mt-3 grid gap-2">
                  {(items as typeof overview.topUsers).slice(0, 5).map((item) => (
                    <div
                      key={item.id}
                      className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3 text-sm"
                    >
                      <span className="flex min-w-0 items-center gap-2">
                        {key === 'topProviders' ? (
                          <ProviderLogo providerId={item.id || item.label} size="sm" />
                        ) : null}
                        <span className="min-w-0 truncate">{item.label}</span>
                      </span>
                      <span className="font-medium tabular-nums">
                        {formatCreditAmount(item.amount)}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}

function ChargeRecordsTab({
  workbench,
  pagination,
  onPaginationChange,
  onView,
}: {
  workbench: ReturnType<typeof useBillingWorkbench>
  pagination: BillingPagination
  onPaginationChange: (pagination: BillingPagination) => void
  onView: (record: ChargeRecord) => void
}) {
  const { t } = useTranslation()
  const showSecondary = useSecondaryColumns()

  const chargeScrollRef = useRef<HTMLDivElement>(null)
  const chargeRows = useVirtualTableRows({
    scrollRef: chargeScrollRef,
    rowCount: workbench.charges.length,
    estimatedRowHeight: showSecondary ? 64 : 96,
    resetKey: JSON.stringify([pagination, showSecondary]),
  })
  const chargeColumns = showSecondary ? 10 : 3

  if (workbench.chargesLoading) return <Skeleton className="h-[420px] rounded-lg" />
  if (workbench.chargesError) {
    return (
      <ErrorNotice message={workbench.chargesError} fallback={t('billingPage.error.description')} />
    )
  }

  return (
    <TableSurface
      pagination={
        workbench.chargesTotal > 0 ? (
          <PaginationBar
            pagination={pagination}
            total={workbench.chargesTotal}
            disabled={workbench.chargesFetching}
            onChange={onPaginationChange}
          />
        ) : null
      }
    >
      <TableSurfaceHeader title={t('billingPage.charges.title')} />
      {workbench.charges.length === 0 ? (
        <TableEmptyState kind="empty" title={t('billingPage.charges.empty')} />
      ) : (
        <TableSurfaceContent className="max-sm:p-0">
          <ContainedTable
            containerRef={chargeScrollRef}
            className="table-fixed"
            containerClassName="sm:rounded-md sm:border"
          >
            <colgroup>
              <col className={showSecondary ? 'w-48' : undefined} />
              <col className="w-[36%] sm:w-44" />
              {showSecondary ? (
                <>
                  <col className="w-56" />
                  <col className="w-40" />
                  <col className="w-40" />
                  <col className="w-56" />
                  <col className="w-48" />
                  <col className="w-72" />
                </>
              ) : null}
              {showSecondary ? <col className="w-40" /> : null}
              <col className="table-action-column-1" />
            </colgroup>
            <TableHeader className={cn(stickyTableHeaderClassName, '[&_th]:whitespace-normal')}>
              <TableRow variant="static">
                <TableHead>{t('billingPage.charges.columns.time')}</TableHead>
                <TableHead>{t('billingPage.charges.columns.amount')}</TableHead>
                {showSecondary ? (
                  <>
                    <TableHead>{t('billingPage.charges.columns.user')}</TableHead>
                    <TableHead>{t('billingPage.charges.columns.key')}</TableHead>
                    <TableHead>{t('billingPage.charges.columns.provider')}</TableHead>
                    <TableHead>{t('billingPage.charges.columns.model')}</TableHead>
                    <TableHead>{t('billingPage.charges.columns.request')}</TableHead>
                    <TableHead>{t('billingPage.charges.columns.tokens')}</TableHead>
                  </>
                ) : null}
                {showSecondary ? (
                  <TableHead>{t('billingPage.charges.columns.balanceAfter')}</TableHead>
                ) : null}
                <TableHead className="table-sticky-action-head table-action-column-1 text-right">
                  <span className="sr-only sm:not-sr-only">{t('billingPage.common.actions')}</span>
                </TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              <TableSpacerRow height={chargeRows.paddingTop} colSpan={chargeColumns} />
              {chargeRows.items.map(({ index }) => {
                const record = workbench.charges[index]
                const charge = formatCharge(record, t)
                const attribution = [charge.key, charge.scope].filter(Boolean).join(' · ')
                const unpriced = isUnpricedCharge(record)
                const unpricedMessage = chargeMessage(record, t)
                return (
                  <TableRow
                    key={record.id}
                    variant="resource"
                    ref={chargeRows.measureRow}
                    data-index={index}
                  >
                    <TableCell className="wrap-anywhere whitespace-normal max-sm:pr-0">
                      {formatDateTime(record.createdAt, emptyValueText, !showSecondary)}
                      {!showSecondary && charge.key && (
                        <div className="text-muted-foreground text-meta">{charge.key}</div>
                      )}
                    </TableCell>
                    <TableCell
                      className={cn(
                        'font-medium tabular-nums',
                        unpriced && 'text-warning-foreground dark:text-warning',
                      )}
                    >
                      <div className="inline-flex max-w-full items-center gap-1 wrap-anywhere whitespace-normal">
                        <span>{charge.value}</span>
                        {unpricedMessage ? (
                          <Tooltip>
                            <TooltipTrigger asChild>
                              <Button
                                type="button"
                                variant="text"
                                size="icon-xs"
                                // 20px because it sits inside a table cell beside the amount, below the 24px
                                // floor.
                                // eslint-disable-next-line home-ui/no-control-size-override
                                className="text-warning-foreground hover:bg-warning/12 hover:text-warning-foreground focus-visible:ring-warning/30 dark:text-warning dark:hover:text-warning size-5"
                                aria-label={unpricedMessage}
                              >
                                <AlertTriangle className="size-3.5" aria-hidden="true" />
                              </Button>
                            </TooltipTrigger>
                            <TooltipContent
                              side="top"
                              className="max-w-80 text-left leading-5 text-wrap break-words"
                            >
                              {unpricedMessage}
                            </TooltipContent>
                          </Tooltip>
                        ) : null}
                      </div>
                      <div className="text-muted-foreground text-meta wrap-anywhere whitespace-normal">
                        {t('billingPage.metering.debited')}{' '}
                        <span className={record.debitedAmount ? 'text-destructive' : undefined}>
                          {charge.debit}
                        </span>
                        {!showSecondary && charge.scope && <div>{charge.scope}</div>}
                      </div>
                    </TableCell>
                    {showSecondary ? (
                      <>
                        <TableCell className="truncate">
                          {renderChargeUser(record, workbench.users)}
                        </TableCell>
                        <TableCell className="wrap-anywhere whitespace-normal">
                          <div className="truncate font-mono text-xs">
                            {record.apiKeyMasked || record.apiKeyLabel || <EmptyValue />}
                          </div>
                          {attribution && (
                            <div className="text-muted-foreground text-meta">{attribution}</div>
                          )}
                        </TableCell>
                        <TableCell className="truncate">
                          {record.provider || <EmptyValue />}
                        </TableCell>
                        <TableCell className="truncate font-mono text-xs" title={record.model}>
                          {record.model || <EmptyValue />}
                        </TableCell>
                        <TableCell className="truncate font-mono text-xs" title={record.requestId}>
                          {record.requestId}
                        </TableCell>
                        <TableCell className="text-muted-foreground wrap-anywhere whitespace-normal">
                          {formatChargeTokenSummary(record, t)}
                        </TableCell>
                      </>
                    ) : null}
                    {showSecondary ? (
                      <TableCell className="wrap-anywhere whitespace-normal tabular-nums">
                        {record.balanceAfter === null ? (
                          <EmptyValue />
                        ) : (
                          formatCreditAmount(record.balanceAfter)
                        )}
                      </TableCell>
                    ) : null}
                    <TableCell className="table-sticky-action-cell table-action-column-1 text-right transition-colors">
                      <RowActions
                        menuLabel={formatDateTime(record.createdAt, emptyValueText)}
                        actions={[
                          {
                            id: 'view',
                            label: t('billingPage.common.view'),
                            icon: Eye,
                            onSelect: () => onView(record),
                          },
                        ]}
                      />
                    </TableCell>
                  </TableRow>
                )
              })}
              <TableSpacerRow height={chargeRows.paddingBottom} colSpan={chargeColumns} />
            </TableBody>
          </ContainedTable>
        </TableSurfaceContent>
      )}
    </TableSurface>
  )
}

function BalanceRecordsTab({
  workbench,
  pagination,
  onPaginationChange,
  onView,
}: {
  workbench: ReturnType<typeof useBillingWorkbench>
  pagination: BillingPagination
  onPaginationChange: (pagination: BillingPagination) => void
  onView: (record: BalanceRecord) => void
}) {
  const { t } = useTranslation()
  /*
   * A ledger row is a time and an amount; every attribution column beside them
   * is in the record detail. So a phone keeps those two and drops the rest.
   */
  const showSecondary = useSecondaryColumns()

  const balanceScrollRef = useRef<HTMLDivElement>(null)
  const balanceRows = useVirtualTableRows({
    scrollRef: balanceScrollRef,
    rowCount: workbench.balanceRecords.length,
    estimatedRowHeight: 64,
    resetKey: JSON.stringify(pagination),
  })
  const balanceColumns = showSecondary ? 9 : 3

  if (workbench.balanceRecordsLoading) return <Skeleton className="h-[420px] rounded-lg" />
  if (workbench.balanceRecordsError) {
    return (
      <ErrorNotice
        message={workbench.balanceRecordsError}
        fallback={t('billingPage.error.description')}
      />
    )
  }

  return (
    <TableSurface
      pagination={
        workbench.balanceRecordsTotal > 0 ? (
          <PaginationBar
            pagination={pagination}
            total={workbench.balanceRecordsTotal}
            disabled={workbench.balanceRecordsFetching}
            onChange={onPaginationChange}
          />
        ) : null
      }
    >
      <TableSurfaceHeader title={t('billingPage.balance.title')} />
      {workbench.balanceRecords.length === 0 ? (
        <TableEmptyState kind="empty" title={t('billingPage.balance.empty')} />
      ) : (
        <TableSurfaceContent>
          <ContainedTable
            containerRef={balanceScrollRef}
            className="table-fixed"
            containerClassName="rounded-md border"
          >
            <colgroup>
              <col className={showSecondary ? 'w-48' : undefined} />
              {showSecondary ? (
                <>
                  <col className="w-56" />
                  <col className="w-40" />
                </>
              ) : null}
              <col className="w-28 sm:w-44" />
              {showSecondary ? (
                <>
                  <col className="w-40" />
                  <col className="w-40" />
                  <col className="w-48" />
                  <col className="w-64" />
                </>
              ) : null}
              <col className="table-action-column-1" />
            </colgroup>
            <TableHeader className={cn(stickyTableHeaderClassName, '[&_th]:whitespace-normal')}>
              <TableRow variant="static">
                <TableHead>{t('billingPage.balance.columns.time')}</TableHead>
                {showSecondary ? (
                  <>
                    <TableHead>{t('billingPage.balance.columns.user')}</TableHead>
                    <TableHead>{t('billingPage.balance.columns.type')}</TableHead>
                  </>
                ) : null}
                <TableHead>{t('billingPage.balance.columns.amount')}</TableHead>
                {showSecondary ? (
                  <>
                    <TableHead>{t('billingPage.balance.columns.before')}</TableHead>
                    <TableHead>{t('billingPage.balance.columns.after')}</TableHead>
                    <TableHead>{t('billingPage.balance.columns.operator')}</TableHead>
                    <TableHead>{t('billingPage.balance.columns.note')}</TableHead>
                  </>
                ) : null}
                <TableHead className="table-sticky-action-head table-action-column-1 text-right">
                  <span className="sr-only sm:not-sr-only">{t('billingPage.common.actions')}</span>
                </TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              <TableSpacerRow height={balanceRows.paddingTop} colSpan={balanceColumns} />
              {balanceRows.items.map(({ index }) => {
                const record = workbench.balanceRecords[index]
                return (
                  <TableRow
                    key={record.id}
                    variant="resource"
                    ref={balanceRows.measureRow}
                    data-index={index}
                  >
                    <TableCell className="whitespace-normal">
                      {formatDateTime(record.createdAt, emptyValueText)}
                    </TableCell>
                    {showSecondary ? (
                      <>
                        <TableCell className="truncate">
                          {formatUserReference(
                            record.username,
                            record.userId,
                            workbench.users,
                            emptyValueText,
                          )}
                        </TableCell>
                        <TableCell className="truncate">
                          {record.type === 'recharge'
                            ? t('billingPage.balance.types.recharge')
                            : t('billingPage.balance.types.deduct')}
                        </TableCell>
                      </>
                    ) : null}
                    <TableCell
                      className={cn(
                        'font-medium wrap-anywhere whitespace-normal tabular-nums',
                        record.type === 'deduct'
                          ? 'text-warning-foreground dark:text-warning'
                          : 'text-success',
                      )}
                    >
                      {formatSignedCreditAmount(
                        record.type === 'deduct'
                          ? -Math.abs(record.amount)
                          : Math.abs(record.amount),
                      )}
                    </TableCell>
                    {showSecondary ? (
                      <>
                        <TableCell className="wrap-anywhere whitespace-normal tabular-nums">
                          {formatCreditAmount(record.balanceBefore)}
                        </TableCell>
                        <TableCell className="wrap-anywhere whitespace-normal tabular-nums">
                          {formatCreditAmount(record.balanceAfter)}
                        </TableCell>
                      </>
                    ) : null}
                    {showSecondary ? (
                      <>
                        <TableCell className="truncate">
                          {record.operator || <EmptyValue />}
                        </TableCell>
                        <TableCell className="truncate">{record.note || <EmptyValue />}</TableCell>
                      </>
                    ) : null}
                    <TableCell className="table-sticky-action-cell table-action-column-1 text-right transition-colors">
                      <RowActions
                        menuLabel={formatDateTime(record.createdAt, emptyValueText)}
                        actions={[
                          {
                            id: 'view',
                            label: t('billingPage.common.view'),
                            icon: Eye,
                            onSelect: () => onView(record),
                          },
                        ]}
                      />
                    </TableCell>
                  </TableRow>
                )
              })}
              <TableSpacerRow height={balanceRows.paddingBottom} colSpan={balanceColumns} />
            </TableBody>
          </ContainedTable>
        </TableSurfaceContent>
      )}
    </TableSurface>
  )
}

function UnpricedPolicy({ workbench }: { workbench: ReturnType<typeof useBillingWorkbench> }) {
  const { t } = useTranslation()
  const [confirm, setConfirm] = useState(false)
  const [failure, setFailure] = useState<string | null>(null)
  const {
    billingSettings,
    billingSettingsError,
    billingSettingsLoading,
    billingSettingsFetching,
    dispatchSupport,
  } = workbench
  const allowed = billingSettings?.allowUnpricedModels
  const unsupported = allowed === undefined || dispatchSupport === 'unsupported'
  const writable = typeof allowed === 'boolean' && !unsupported && dispatchSupport !== 'storageOnly'
  const warning =
    dispatchSupport === 'nodeOnly'
      ? t('pricingPolicy.nodeOnly')
      : dispatchSupport === 'unknown'
        ? t('pricingPolicy.unknown')
        : null
  const disabled =
    !writable || workbench.mutating || billingSettingsFetching || !!billingSettingsError
  const change = async (next: boolean) => {
    if (disabled || next === allowed) return
    setFailure(null)
    try {
      await workbench.updateBillingSettings({ allowUnpricedModels: next })
      toast.success(t('pricingPolicy.saved'))
    } catch (error) {
      const message =
        error instanceof BillingSettingsUnconfirmed
          ? t('pricingPolicy.unconfirmed', { fields: t('pricingPolicy.title') })
          : t(billingSettingsErrorKey(error, true))
      setFailure(message)
      toast.error(message)
    }
  }

  if (billingSettingsLoading) return <Skeleton className="mx-4 mb-4 h-12" />
  if (billingSettingsError) return null
  return (
    <div className="mx-4 flex items-start justify-between gap-4 border-t py-4 sm:mx-5">
      <div className="grid min-w-0 gap-1">
        <p className="text-sm font-medium">{t('pricingPolicy.title')}</p>
        <p className="text-muted-foreground text-xs leading-5" id="unpriced-description">
          {t(
            unsupported
              ? 'operationState.unsupported'
              : allowed === null
                ? 'operationState.invalid'
                : dispatchSupport === 'storageOnly'
                  ? 'pricingPolicy.upgrade'
                  : allowed
                    ? 'pricingPolicy.allow'
                    : 'pricingPolicy.restrict',
          )}
          {billingSettings?.chargePrivateCredentials === false && (
            <span className="block">{t('billingPage.settings.privateUnpriced')}</span>
          )}
        </p>
        {writable && warning ? (
          <p className="text-warning-foreground text-xs" id="unpriced-warning">
            {warning}
          </p>
        ) : null}
        {failure ? (
          <p role="alert" className="text-destructive text-xs">
            {failure}
          </p>
        ) : null}
      </div>
      {typeof allowed === 'boolean' && !unsupported ? (
        <label className="control-md flex shrink-0 items-center px-0">
          {writable ? (
            <span className="text-muted-foreground">
              {t(allowed ? 'common.enabled' : 'common.disabled')}
            </span>
          ) : null}
          <Switch
            aria-label={t('pricingPolicy.title')}
            aria-describedby={
              writable && warning ? 'unpriced-description unpriced-warning' : 'unpriced-description'
            }
            checked={allowed}
            disabled={disabled}
            onCheckedChange={(next) => {
              if (next) void change(true)
              else setConfirm(true)
            }}
          />
        </label>
      ) : null}
      <AlertDialog open={confirm && allowed === true && writable} onOpenChange={setConfirm}>
        <AlertDialogContent className="flex max-h-[calc(100dvh-2rem)] flex-col">
          <AlertDialogHeader className="overflow-y-auto wrap-anywhere">
            <AlertDialogTitle>{t('pricingPolicy.confirm')}</AlertDialogTitle>
            <AlertDialogDescription>
              {t('pricingPolicy.restrict')} {warning}
              {billingSettings?.chargePrivateCredentials === false && (
                <span className="block">{t('billingPage.settings.privateUnpriced')}</span>
              )}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter className="shrink-0">
            <AlertDialogCancel>{t('common.cancel')}</AlertDialogCancel>
            <AlertDialogAction disabled={disabled} onClick={() => void change(false)}>
              {t('pricingPolicy.applyRestriction')}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  )
}

function ModelPricesTab({
  workbench,
  onCreate,
  onImport,
  onRefreshSynced,
  onEdit,
  onToggle,
  onDelete,
}: {
  workbench: ReturnType<typeof useBillingWorkbench>
  onCreate: () => void
  onImport: () => void
  onRefreshSynced: () => void
  onEdit: (resource: ModelPrice) => void
  onToggle: (resource: ModelPrice) => void
  onDelete: (resource: ModelPrice) => void
}) {
  const { t } = useTranslation()
  /*
   * Nine of the twelve columns are the price breakdown, and every one of them is
   * in the edit sheet. The model and whether the rule is live are what a phone
   * needs to find the row worth opening.
   */
  const showSecondary = useSecondaryColumns()
  const supportsRuleScopes = (workbench.modelPriceSchemaVersion ?? 0) >= 2
  const [modelSourceDraft, setModelSourceDraft] = useState<'request' | 'response'>('request')
  const [tierSourceDraft, setTierSourceDraft] = useState<'request' | 'response'>('request')
  const [publicModelPricingDraft, setPublicModelPricingDraft] = useState(false)
  const [chargePrivateDraft, setChargePrivateDraft] = useState(false)
  const [tierPolicyDialogOpen, setTierPolicyDialogOpen] = useState(false)
  const [confirmTierSourceChange, setConfirmTierSourceChange] = useState(false)
  const [settingsError, setSettingsError] = useState<string | null>(null)
  const [priceSearch, setPriceSearch] = useState('')
  const [tierFilter, setTierFilter] = useState('all')
  const [sourceFilter, setSourceFilter] = useState<'all' | ModelPriceSource>('all')
  const [stateFilter, setStateFilter] = useState<'all' | 'enabled' | 'disabled'>('all')
  const [baseline, setBaseline] = useState(workbench.billingSettings)
  const saved = tierPolicyDialogOpen ? baseline : workbench.billingSettings
  const changedElsewhere =
    tierPolicyDialogOpen &&
    (
      [
        'modelSource',
        'serviceTierSource',
        'allowUnpricedModels',
        'publicModelPricing',
        'chargePrivateCredentials',
      ] as const
    ).some((key) => saved?.[key] !== workbench.billingSettings?.[key])
  const savedModelSource = saved?.modelSource ?? 'request'
  const savedTierSource = saved?.serviceTierSource ?? 'request'
  const savedPublicModelPricing = saved?.publicModelPricing ?? false
  const modelSourceDirty = modelSourceDraft !== savedModelSource
  const tierSourceDirty = tierSourceDraft !== savedTierSource
  const publicModelPricingDirty = publicModelPricingDraft !== savedPublicModelPricing
  const chargePrivateDirty =
    saved?.chargePrivateCredentials !== undefined &&
    chargePrivateDraft !== saved.chargePrivateCredentials
  const settingsDirty =
    modelSourceDirty || tierSourceDirty || publicModelPricingDirty || chargePrivateDirty
  const settingsBusy = workbench.mutating || workbench.billingSettingsFetching
  const settingsBlocked =
    settingsBusy || changedElsewhere || Boolean(workbench.billingSettingsError)
  const settingsIssue = workbench.billingSettingsError
    ? t(workbench.billingSettingsError)
    : (settingsError ?? (changedElsewhere ? t('pricingPolicy.stale') : null))
  const canRetryRead =
    workbench.billingSettingsError === 'operationState.unavailable' ||
    workbench.billingSettingsError === 'operationState.invalid'
  const responseTierDiagnosticsUnavailable =
    Boolean(workbench.billingTierDiagnosticsError) ||
    workbench.billingTierDiagnostics?.supported === false ||
    (!workbench.billingTierDiagnosticsFetching && !workbench.billingTierDiagnostics)
  const hasPriceFilters =
    Boolean(priceSearch.trim()) ||
    tierFilter !== 'all' ||
    sourceFilter !== 'all' ||
    stateFilter !== 'all'
  const visibleModelPrices = useMemo(
    () =>
      workbench.modelPrices
        .filter((resource) => {
          const search = priceSearch.trim().toLowerCase()
          if (search && !`${resource.provider} ${resource.model}`.toLowerCase().includes(search)) {
            return false
          }
          if (tierFilter !== 'all' && resource.serviceTier !== tierFilter) return false
          if (sourceFilter !== 'all' && resource.source !== sourceFilter) return false
          if (stateFilter === 'enabled' && !resource.enabled) return false
          if (stateFilter === 'disabled' && resource.enabled) return false
          return true
        })
        .sort(
          (left, right) =>
            left.provider.localeCompare(right.provider) ||
            left.model.localeCompare(right.model) ||
            left.serviceTier.localeCompare(right.serviceTier) ||
            left.minInputTokens - right.minInputTokens,
        ),
    [priceSearch, sourceFilter, stateFilter, tierFilter, workbench.modelPrices],
  )

  const priceScrollRef = useRef<HTMLDivElement>(null)
  const priceRows = useVirtualTableRows({
    scrollRef: priceScrollRef,
    rowCount: visibleModelPrices.length,
    estimatedRowHeight: showSecondary ? 70 : 84,
    resetKey: JSON.stringify([priceSearch, sourceFilter, stateFilter, tierFilter]),
  })
  const priceColumns = showSecondary ? 12 : 3

  const editCurrentSettings = () => {
    const current = workbench.billingSettings
    if (!current || settingsBusy || workbench.billingSettingsError) return
    setBaseline(current)
    setPublicModelPricingDraft(current.publicModelPricing ?? false)
    setChargePrivateDraft(current.chargePrivateCredentials ?? false)
    setModelSourceDraft(current.modelSource)
    setTierSourceDraft(current.serviceTierSource)
    setSettingsError(null)
    setTierPolicyDialogOpen(true)
  }

  const saveTierSource = async () => {
    if (settingsBlocked || !settingsDirty) return
    setSettingsError(null)
    const update: BillingSettingsUpdate = {
      ...(modelSourceDirty ? { modelSource: modelSourceDraft } : {}),
      ...(tierSourceDirty ? { serviceTierSource: tierSourceDraft } : {}),
      ...(publicModelPricingDirty ? { publicModelPricing: publicModelPricingDraft } : {}),
      ...(chargePrivateDirty ? { chargePrivateCredentials: chargePrivateDraft } : {}),
    }
    try {
      await workbench.updateBillingSettings(update)
      toast.success(t('billingPage.settings.saved'))
      setTierPolicyDialogOpen(false)
      setConfirmTierSourceChange(false)
    } catch (error) {
      let message = t(billingSettingsErrorKey(error, true))
      if (error instanceof BillingSettingsUnconfirmed) {
        const labels = {
          modelSource: t('billingPage.settings.modelSource'),
          serviceTierSource: t('billingPage.settings.serviceTierSource'),
          publicModelPricing: t('billingPage.settings.publicModelPricing'),
          chargePrivateCredentials: t('billingPage.settings.chargePrivateCredentials'),
          allowUnpricedModels: t('pricingPolicy.title'),
          reportTimezone: 'report_timezone',
        }
        message = t('pricingPolicy.unconfirmed', {
          fields: error.fields.map((field) => labels[field]).join(' · '),
        })
        // Advance only the confirmed parts of this draft. An unrelated update
        // must still trigger the stale settings warning.
        const confirmed = { ...update }
        for (const key of error.fields) delete confirmed[key]
        setBaseline((previous) => previous && { ...previous, ...confirmed })
      }
      setConfirmTierSourceChange(false)
      setSettingsError(message)
      toast.error(message)
    }
  }

  const confirmTier =
    tierSourceDirty &&
    tierSourceDraft === 'response' &&
    (responseTierDiagnosticsUnavailable ||
      (workbench.billingTierDiagnostics?.supported &&
        workbench.billingTierDiagnostics.fallbackRequests > 0))
  const requestTierSourceSave = () => {
    if (confirmTier || chargePrivateDirty) {
      setConfirmTierSourceChange(true)
      return
    }
    void saveTierSource()
  }

  const cancelTierSourceEdit = () => {
    setModelSourceDraft(savedModelSource)
    setTierSourceDraft(savedTierSource)
    setSettingsError(null)
    setTierPolicyDialogOpen(false)
  }

  const clearPriceFilters = () => {
    setPriceSearch('')
    setTierFilter('all')
    setSourceFilter('all')
    setStateFilter('all')
  }

  const copy = (value: string) => {
    void copyText(value).then(() => toast.success(t('billingPage.toast.copied')))
  }

  const policySection = (
    <section
      className="border-info/30 bg-info/5 overflow-hidden border-y sm:rounded-md sm:border"
      aria-labelledby="tier-policy-title"
    >
      <div className="flex flex-col gap-4 px-4 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-5">
        <div className="flex min-w-0 items-start gap-3">
          <div className="border-info/30 bg-info/10 text-info flex size-9 shrink-0 items-center justify-center rounded-md border">
            <Route className="size-4" aria-hidden="true" />
          </div>
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <h2 id="tier-policy-title" className="text-sm font-semibold">
                {t('billingPage.settings.runtimeContextTitle')}
              </h2>
              <span className="bg-info/10 text-info rounded-md px-2 py-0.5 text-[11px] font-medium">
                {t('billingPage.settings.globalBadge')}
              </span>
              {supportsRuleScopes ? (
                <Tooltip>
                  <TooltipTrigger asChild>
                    <button
                      type="button"
                      className="border-info/25 bg-background text-info hover:bg-info/10 focus-visible:ring-ring/50 inline-flex items-center gap-1 rounded-md border px-2 py-0.5 text-[11px] font-medium transition-colors focus-visible:ring-[3px] focus-visible:outline-none"
                      aria-label={t('billingPage.settings.capabilityDetails')}
                    >
                      {t('billingPage.settings.scopedPricingSupported')}
                      <Info className="size-3" aria-hidden="true" />
                    </button>
                  </TooltipTrigger>
                  <TooltipContent className="max-w-72">
                    {t('billingPage.settings.schemaVersionTechnical', {
                      version: workbench.modelPriceSchemaVersion ?? t('billingPage.common.legacy'),
                    })}
                  </TooltipContent>
                </Tooltip>
              ) : null}
            </div>
            {saved && !workbench.billingSettingsError ? (
              <p className="text-foreground mt-1 text-sm font-medium">
                {t('billingPage.settings.currentRuntimeSource', {
                  source: `${t(`billingPage.settings.model_${savedModelSource}`)} / ${t(`billingPage.settings.${savedTierSource}`)}`,
                })}
                {saved.chargePrivateCredentials !== undefined && (
                  <span className="text-meta mt-1 block">
                    {t('billingPage.settings.chargePrivateCredentials')} ·{' '}
                    {t(saved.chargePrivateCredentials ? 'common.enabled' : 'common.disabled')}
                  </span>
                )}
              </p>
            ) : null}
            <p className="text-muted-foreground mt-1 max-w-3xl text-xs leading-5">
              {supportsRuleScopes
                ? t('billingPage.settings.runtimeContextDescription')
                : t('billingPage.settings.legacyModeHint')}
            </p>
          </div>
        </div>
        {workbench.billingSettings?.supported &&
        (supportsRuleScopes ||
          workbench.billingSettings.allowUnpricedModels !== undefined ||
          workbench.billingSettings.chargePrivateCredentials !== undefined) ? (
          <Button
            type="button"
            variant="outline"
            className="shrink-0"
            disabled={settingsBlocked}
            onClick={editCurrentSettings}
          >
            <Pencil className="size-4" aria-hidden="true" />
            {t('billingPage.settings.configure')}
          </Button>
        ) : workbench.billingSettingsLoading ? (
          <Skeleton className="h-9 w-28 shrink-0 rounded-md" />
        ) : null}
      </div>
      {workbench.billingSettingsError ? (
        <div className="mx-4 mb-4 flex flex-wrap items-center gap-2 text-sm sm:mx-5" role="alert">
          <span>{t(workbench.billingSettingsError)}</span>
          {canRetryRead ? (
            <Button
              type="button"
              variant="text"
              disabled={workbench.billingSettingsFetching}
              onClick={() => void workbench.refreshBillingSettings()}
            >
              {t('operationState.retry')}
            </Button>
          ) : null}
        </div>
      ) : (
        <UnpricedPolicy key={workbench.settingsScope} workbench={workbench} />
      )}
    </section>
  )
  function renderPriceTable() {
    if (workbench.modelPricesLoading) return <Skeleton className="h-[420px] rounded-lg" />
    if (workbench.modelPricesError)
      return (
        <ErrorNotice
          message={workbench.modelPricesError}
          fallback={t('billingPage.error.description')}
        />
      )
    return (
      <TableSurface>
        <TableSurfaceHeader
          title={t('billingPage.prices.title')}
          description={t('billingPage.prices.description')}
          actions={
            <div className="flex flex-wrap gap-2">
              {supportsRuleScopes ? (
                <>
                  <Button variant="outline" onClick={onRefreshSynced}>
                    <RefreshCw className="size-4" aria-hidden="true" />
                    {t('billingPage.prices.actions.refreshSynced')}
                  </Button>
                  <Button variant="outline" onClick={onImport}>
                    <Download className="size-4" aria-hidden="true" />
                    {t('billingPage.prices.actions.import')}
                  </Button>
                </>
              ) : null}
              <Button onClick={onCreate}>
                <Plus className="size-4" aria-hidden="true" />
                {t('billingPage.prices.actions.create')}
              </Button>
            </div>
          }
        />
        <TableSurfaceContent>
          <div className="mb-3 flex flex-col gap-2 sm:flex-row sm:flex-wrap sm:items-center">
            <div className="relative w-full sm:w-72 sm:shrink-0">
              <Search
                className="text-muted-foreground pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2"
                aria-hidden="true"
              />
              <Input
                size="md"
                className={cn('pl-9')}
                type="search"
                value={priceSearch}
                placeholder={t('billingPage.prices.filters.search')}
                onChange={(event) => setPriceSearch(event.target.value)}
              />
            </div>
            <Select value={tierFilter} onValueChange={setTierFilter}>
              <SelectTrigger
                className={cn('w-full sm:w-40')}
                size="md"
                aria-label={t('billingPage.prices.filters.tier')}
              >
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">{t('billingPage.prices.filters.allTiers')}</SelectItem>
                <ModelPriceTierOptions />
              </SelectContent>
            </Select>
            <Select
              value={sourceFilter}
              onValueChange={(value) => setSourceFilter(value as typeof sourceFilter)}
            >
              <SelectTrigger
                className={cn('w-full sm:w-40')}
                size="md"
                aria-label={t('billingPage.prices.filters.source')}
              >
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">{t('billingPage.prices.filters.allSources')}</SelectItem>
                <SelectItem value="manual">{t('billingPage.prices.sources.manual')}</SelectItem>
                <SelectItem value="sync">{t('billingPage.prices.sources.sync')}</SelectItem>
                <SelectItem value="default">{t('billingPage.prices.sources.default')}</SelectItem>
              </SelectContent>
            </Select>
            <Select
              value={stateFilter}
              onValueChange={(value) => setStateFilter(value as typeof stateFilter)}
            >
              <SelectTrigger
                className={cn('w-full sm:w-40')}
                size="md"
                aria-label={t('billingPage.prices.filters.state')}
              >
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">{t('billingPage.prices.filters.allStates')}</SelectItem>
                <SelectItem value="enabled">{t('billingPage.common.enabled')}</SelectItem>
                <SelectItem value="disabled">{t('billingPage.common.disabled')}</SelectItem>
              </SelectContent>
            </Select>
            <Button
              type="button"
              variant="outline"
              size="md"
              className={cn('justify-center sm:ml-auto')}
              disabled={!hasPriceFilters}
              onClick={clearPriceFilters}
            >
              <RefreshCw className="size-4" aria-hidden="true" />
              {t('billingPage.prices.filters.clear')}
            </Button>
          </div>
          {workbench.modelPrices.length === 0 ? (
            <TableEmptyState className="m-0" kind="empty" title={t('billingPage.prices.empty')} />
          ) : visibleModelPrices.length === 0 ? (
            <TableEmptyState
              className="m-0"
              kind="filtered-empty"
              title={t('billingPage.prices.filters.empty')}
              action={
                <Button type="button" variant="outline" size="md" onClick={clearPriceFilters}>
                  <RefreshCw className="size-4" aria-hidden="true" />
                  {t('billingPage.prices.filters.clear')}
                </Button>
              }
            />
          ) : (
            <ContainedTable
              containerRef={priceScrollRef}
              className="table-fixed"
              containerClassName="rounded-md border"
            >
              <colgroup>
                {showSecondary ? <col className="w-44" /> : null}
                <col className={showSecondary ? 'w-56' : undefined} />
                <col className="w-20 sm:w-40" />
                {showSecondary ? (
                  <>
                    <col className="w-48" />
                    <col className="w-32" />
                    <col className="w-32" />
                    <col className="w-32" />
                    <col className="w-44" />
                    <col className="w-32" />
                    <col className="w-40" />
                  </>
                ) : null}
                {showSecondary ? <col className="w-48" /> : null}
                <col className="table-action-column-2" />
              </colgroup>
              <TableHeader className={cn(stickyTableHeaderClassName, '[&_th]:whitespace-normal')}>
                <TableRow variant="static">
                  {showSecondary ? (
                    <TableHead>{t('billingPage.prices.columns.provider')}</TableHead>
                  ) : null}
                  <TableHead>{t('billingPage.prices.columns.model')}</TableHead>
                  <TableHead className="text-center sm:text-left">
                    {t('billingPage.prices.columns.state')}
                  </TableHead>
                  {showSecondary ? (
                    <>
                      <TableHead>{t('billingPage.prices.columns.scope')}</TableHead>
                      <TableHead>{t('billingPage.prices.columns.input')}</TableHead>
                      <TableHead>{t('billingPage.prices.columns.output')}</TableHead>
                      <TableHead>{t('billingPage.prices.columns.cacheRead')}</TableHead>
                      <TableHead>{t('billingPage.prices.columns.cacheWrite')}</TableHead>
                      <TableHead>{t('billingPage.prices.columns.request')}</TableHead>
                      <TableHead>{t('billingPage.prices.columns.source')}</TableHead>
                    </>
                  ) : null}
                  {showSecondary ? (
                    <TableHead>{t('billingPage.prices.columns.updatedAt')}</TableHead>
                  ) : null}
                  <TableHead className="table-sticky-action-head table-action-column-2 text-right">
                    <span className="sr-only sm:not-sr-only">
                      {t('billingPage.common.actions')}
                    </span>
                  </TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                <TableSpacerRow height={priceRows.paddingTop} colSpan={priceColumns} />
                {priceRows.items.map(({ index }) => {
                  const resource = visibleModelPrices[index]
                  return (
                    <TableRow
                      key={resource.id}
                      variant="resource"
                      ref={priceRows.measureRow}
                      data-index={index}
                    >
                      {showSecondary ? (
                        <TableCell className="truncate" title={resource.provider}>
                          {resource.provider}
                        </TableCell>
                      ) : null}
                      <TableCell title={formatModelPriceIdentity(resource, t)}>
                        <div className="flex min-w-0 items-center gap-1.5">
                          <span className="min-w-0 truncate font-mono text-xs">
                            {resource.model}
                          </span>
                          {resource.model ? (
                            <Button
                              type="button"
                              variant="text"
                              size="icon-xs"
                              onClick={() => copy(resource.model)}
                            >
                              <Copy className="size-3" aria-hidden="true" />
                              <span className="sr-only">{t('billingPage.common.copy')}</span>
                            </Button>
                          ) : null}
                        </div>
                        {!showSecondary ? (
                          <p className="text-muted-foreground text-xs wrap-anywhere whitespace-normal">
                            {resource.provider} · {formatServiceTier(resource.serviceTier, t)} ·{' '}
                            {formatContextBand(resource.minInputTokens, t)}
                          </p>
                        ) : null}
                      </TableCell>
                      <TableCell>
                        <StateToggle
                          enabled={resource.enabled}
                          disabled={workbench.mutating}
                          label={t('billingPage.prices.actions.toggleState', {
                            model: formatModelPriceIdentity(resource, t),
                          })}
                          onToggle={() => onToggle(resource)}
                        />
                      </TableCell>
                      {showSecondary ? (
                        <>
                          <TableCell className="wrap-anywhere whitespace-normal">
                            {supportsRuleScopes ? (
                              <div className="grid gap-1 text-xs">
                                <span className="bg-muted w-fit rounded-md px-2 py-1 font-medium">
                                  {formatServiceTier(resource.serviceTier, t)}
                                </span>
                                <span className="text-muted-foreground">
                                  {formatContextBand(resource.minInputTokens, t)}
                                </span>
                              </div>
                            ) : (
                              <span className="text-muted-foreground text-xs">
                                {t('billingPage.prices.scope.flatPrice')}
                              </span>
                            )}
                          </TableCell>
                          <TableCell className="tabular-nums">
                            {formatModelPrice(resource.inputPricePerMillion)}
                          </TableCell>
                          <TableCell className="tabular-nums">
                            {formatModelPrice(resource.outputPricePerMillion)}
                          </TableCell>
                          <TableCell className="tabular-nums">
                            {formatModelPrice(resource.cacheReadPricePerMillion)}
                          </TableCell>
                          <TableCell>
                            <CacheWritePriceValue
                              value={resource.cacheWritePricePerMillion}
                              t={t}
                              className="whitespace-normal"
                            />
                          </TableCell>
                          <TableCell className="tabular-nums">
                            {formatModelPrice(resource.requestPrice)}
                          </TableCell>
                          <TableCell>
                            {t(`billingPage.prices.sources.${resource.source}`)}
                          </TableCell>
                        </>
                      ) : null}
                      {showSecondary ? (
                        <TableCell className="whitespace-normal">
                          {formatDateTime(resource.updatedAt, emptyValueText)}
                        </TableCell>
                      ) : null}
                      <TableCell className="table-sticky-action-cell table-action-column-2 text-right transition-colors">
                        <RowActions
                          menuLabel={formatModelPriceIdentity(resource, t)}
                          actions={[
                            {
                              id: 'edit',
                              label: t('billingPage.common.edit'),
                              ariaLabel: t('billingPage.prices.actions.editExact', {
                                rule: formatModelPriceIdentity(resource, t),
                              }),
                              icon: Pencil,
                              onSelect: () => onEdit(resource),
                            },
                            {
                              id: 'delete',
                              label: t('billingPage.common.delete'),
                              ariaLabel: t('billingPage.prices.actions.deleteExact', {
                                rule: formatModelPriceIdentity(resource, t),
                              }),
                              icon: Trash2,
                              tone: 'destructive',
                              onSelect: () => onDelete(resource),
                            },
                          ]}
                        />
                      </TableCell>
                    </TableRow>
                  )
                })}
                <TableSpacerRow height={priceRows.paddingBottom} colSpan={priceColumns} />
              </TableBody>
            </ContainedTable>
          )}
        </TableSurfaceContent>
      </TableSurface>
    )
  }
  return (
    <>
      {policySection}
      {renderPriceTable()}

      <Dialog
        open={tierPolicyDialogOpen}
        onOpenChange={(open) => {
          if (open) {
            setTierPolicyDialogOpen(true)
            return
          }
          if (!workbench.mutating) cancelTierSourceEdit()
        }}
      >
        <DialogContent
          className="flex max-h-[calc(100dvh-2rem)] max-w-xl flex-col gap-0 overflow-hidden p-0"
          closeLabel={t('close')}
          showCloseButton={!workbench.mutating}
        >
          <DialogHeader className="shrink-0 border-b p-5 pr-12">
            <DialogTitle>{t('billingPage.settings.dialogTitle')}</DialogTitle>
            <DialogDescription>
              {t(
                saved?.chargePrivateCredentials === undefined
                  ? 'billingPage.settings.runtimeContextDescription'
                  : 'billingPage.settings.dialogDescription',
              )}
            </DialogDescription>
          </DialogHeader>

          <div className="grid min-h-0 gap-5 overflow-y-auto p-5">
            <div className="grid gap-2">
              <span className="text-xs font-semibold">{t('billingPage.settings.modelSource')}</span>
              <RadioGroup
                value={modelSourceDraft}
                disabled={workbench.mutating || workbench.billingSettingsLoading}
                aria-label={t('billingPage.settings.modelSource')}
                onValueChange={(value) => {
                  if (value === 'request' || value === 'response') setModelSourceDraft(value)
                }}
              >
                {(['request', 'response'] as const).map((source) => (
                  <label
                    key={`model-${source}`}
                    className={cn(
                      'control-bordered flex min-w-0 cursor-pointer items-start gap-3 rounded-md border px-3 py-3',
                      modelSourceDraft === source
                        ? 'border-primary/40 bg-primary/5'
                        : 'border-border bg-background',
                      workbench.mutating && 'cursor-not-allowed opacity-60',
                    )}
                  >
                    <RadioGroupItem value={source} className="mt-0.5" />
                    <span className="grid min-w-0 gap-1">
                      <span className="flex flex-wrap items-center gap-2 text-sm font-medium">
                        {t(`billingPage.settings.model_${source}`)}
                        {source === 'request' ? (
                          <span className="bg-muted text-muted-foreground rounded px-1.5 py-0.5 text-[11px] font-medium">
                            {t('billingPage.settings.defaultBadge')}
                          </span>
                        ) : null}
                      </span>
                      <span className="text-muted-foreground text-xs leading-5">
                        {source === 'request'
                          ? t('billingPage.settings.modelRequestOptionDescription')
                          : t('billingPage.settings.modelResponseOptionDescription')}
                      </span>
                    </span>
                  </label>
                ))}
              </RadioGroup>
            </div>

            <div className="border-border flex items-start justify-between gap-3 rounded-md border px-3 py-3">
              <div className="grid min-w-0 gap-1">
                <span className="text-sm font-medium">
                  {t('billingPage.settings.publicModelPricing')}
                </span>
                <span className="text-muted-foreground text-xs leading-5">
                  {t('billingPage.settings.publicModelPricingDescription')}
                </span>
              </div>
              <Switch
                checked={publicModelPricingDraft}
                disabled={workbench.mutating || workbench.billingSettingsLoading}
                aria-label={t('billingPage.settings.publicModelPricing')}
                onCheckedChange={setPublicModelPricingDraft}
              />
            </div>

            {saved?.chargePrivateCredentials !== undefined && (
              <div className="border-border flex items-start justify-between gap-3 rounded-md border px-3 py-3">
                <div className="grid min-w-0 gap-1">
                  <span className="text-label">
                    {t('billingPage.settings.chargePrivateCredentials')}
                  </span>
                  <span id="private-billing-hint" className="text-muted-foreground text-meta">
                    {t('billingPage.settings.privateBillingDescription')}
                  </span>
                </div>
                <Switch
                  checked={chargePrivateDraft}
                  disabled={workbench.mutating || workbench.billingSettingsLoading}
                  aria-label={t('billingPage.settings.chargePrivateCredentials')}
                  aria-describedby="private-billing-hint"
                  onCheckedChange={setChargePrivateDraft}
                />
              </div>
            )}

            <div className="grid gap-2">
              <span className="text-xs font-semibold">
                {t('billingPage.settings.serviceTierSource')}
              </span>
              <RadioGroup
                value={tierSourceDraft}
                disabled={workbench.mutating || workbench.billingSettingsLoading}
                aria-label={t('billingPage.settings.serviceTierSource')}
                onValueChange={(value) => {
                  if (value === 'request' || value === 'response') setTierSourceDraft(value)
                }}
              >
                {(['request', 'response'] as const).map((source) => (
                  <label
                    key={source}
                    className={cn(
                      'control-bordered flex min-w-0 cursor-pointer items-start gap-3 rounded-md border px-3 py-3',
                      tierSourceDraft === source
                        ? 'border-primary/40 bg-primary/5'
                        : 'border-border bg-background',
                      workbench.mutating && 'cursor-not-allowed opacity-60',
                    )}
                  >
                    <RadioGroupItem value={source} className="mt-0.5" />
                    <span className="grid min-w-0 gap-1">
                      <span className="flex flex-wrap items-center gap-2 text-sm font-medium">
                        {t(`billingPage.settings.${source}`)}
                        {source === 'request' ? (
                          <span className="bg-muted text-muted-foreground rounded px-1.5 py-0.5 text-[11px] font-medium">
                            {t('billingPage.settings.defaultBadge')}
                          </span>
                        ) : null}
                      </span>
                      <span className="text-muted-foreground text-xs leading-5">
                        {source === 'request'
                          ? t('billingPage.settings.requestOptionDescription')
                          : t('billingPage.settings.responseOptionDescription')}
                      </span>
                    </span>
                  </label>
                ))}
              </RadioGroup>
            </div>

            {settingsDirty ? (
              <div className="bg-muted/40 text-meta grid gap-2 rounded-md px-3 py-2" role="status">
                <p className="text-muted-foreground">{t('billingPage.settings.proposedValue')}</p>
                <dl className="grid gap-1">
                  {chargePrivateDirty && (
                    <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
                      <dt className="text-muted-foreground">
                        {t('billingPage.settings.chargePrivateCredentials')}
                      </dt>
                      <dd className="font-medium">
                        {t(chargePrivateDraft ? 'common.enabled' : 'common.disabled')}
                      </dd>
                    </div>
                  )}
                  {publicModelPricingDirty ? (
                    <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
                      <dt className="text-muted-foreground">
                        {t('billingPage.settings.publicModelPricing')}
                      </dt>
                      <dd className="font-medium">
                        {t(publicModelPricingDraft ? 'common.enabled' : 'common.disabled')}
                      </dd>
                    </div>
                  ) : null}
                  <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
                    <dt className="text-muted-foreground">
                      {t('billingPage.settings.modelSource')}
                    </dt>
                    <dd className="font-medium">
                      {t(`billingPage.settings.model_${modelSourceDraft}`)}
                    </dd>
                  </div>
                  <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
                    <dt className="text-muted-foreground">
                      {t('billingPage.settings.serviceTierSource')}
                    </dt>
                    <dd className="font-medium">{t(`billingPage.settings.${tierSourceDraft}`)}</dd>
                  </div>
                </dl>
              </div>
            ) : null}

            {tierSourceDirty &&
            tierSourceDraft === 'response' &&
            workbench.billingTierDiagnosticsFetching ? (
              <p className="text-muted-foreground text-xs leading-5" role="status">
                {t('billingPage.settings.diagnosticsLoading')}
              </p>
            ) : null}
            {tierSourceDirty &&
            tierSourceDraft === 'response' &&
            !workbench.billingTierDiagnosticsFetching &&
            !workbench.billingTierDiagnosticsError &&
            workbench.billingTierDiagnostics?.supported ? (
              <div
                role={workbench.billingTierDiagnostics.fallbackRequests > 0 ? 'alert' : 'status'}
                className={cn(
                  'rounded-md border px-3 py-2 text-xs leading-5',
                  workbench.billingTierDiagnostics.fallbackRequests > 0
                    ? 'border-warning/30 bg-warning/10 text-warning'
                    : 'border-border bg-muted/30 text-muted-foreground',
                )}
              >
                {workbench.billingTierDiagnostics.responseTierRequests === 0 &&
                workbench.billingTierDiagnostics.eligibleRequests > 0
                  ? t('billingPage.settings.noResponseTierWarningProposed', {
                      count: workbench.billingTierDiagnostics.eligibleRequests,
                    })
                  : t('billingPage.settings.fallbackSummaryProposed', {
                      fallback: workbench.billingTierDiagnostics.fallbackRequests,
                      total: workbench.billingTierDiagnostics.eligibleRequests,
                    })}
              </div>
            ) : null}
            {tierSourceDirty &&
            tierSourceDraft === 'response' &&
            !workbench.billingTierDiagnosticsFetching &&
            responseTierDiagnosticsUnavailable ? (
              <p className="text-warning text-xs leading-5">
                {t('billingPage.settings.diagnosticsUnavailable')}
              </p>
            ) : null}
            {settingsIssue && (
              <p className="text-destructive text-sm" role="alert">
                {settingsIssue}
              </p>
            )}
          </div>

          <DialogFooter className="shrink-0 border-t p-4">
            <Button
              type="button"
              variant="outline"
              disabled={workbench.mutating}
              onClick={cancelTierSourceEdit}
            >
              {t('common.cancel')}
            </Button>
            {canRetryRead ? (
              <Button
                type="button"
                disabled={settingsBusy}
                onClick={() => void workbench.refreshBillingSettings()}
              >
                {t('operationState.retry')}
              </Button>
            ) : changedElsewhere && !workbench.billingSettingsError ? (
              <Button type="button" disabled={settingsBusy} onClick={editCurrentSettings}>
                {t('billingPage.settings.reload')}
              </Button>
            ) : (
              <Button
                type="button"
                disabled={
                  settingsBlocked ||
                  !settingsDirty ||
                  (tierSourceDirty &&
                    tierSourceDraft === 'response' &&
                    workbench.billingTierDiagnosticsFetching)
                }
                onClick={requestTierSourceSave}
              >
                {workbench.mutating ? (
                  <Loader2 className="size-4 animate-spin" aria-hidden="true" />
                ) : (
                  <Check className="size-4" aria-hidden="true" />
                )}
                {t('billingPage.common.save')}
              </Button>
            )}
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <AlertDialog open={confirmTierSourceChange} onOpenChange={setConfirmTierSourceChange}>
        <AlertDialogContent className="flex max-h-[calc(100dvh-2rem)] flex-col">
          <AlertDialogHeader className="overflow-y-auto wrap-anywhere">
            <AlertDialogTitle>
              {t(
                chargePrivateDirty
                  ? 'billingPage.settings.confirmPrivateBilling'
                  : 'billingPage.settings.confirmResponseTitle',
              )}
            </AlertDialogTitle>
            <AlertDialogDescription>
              {chargePrivateDirty && (
                <span className="block">
                  {t(
                    chargePrivateDraft
                      ? 'billingPage.settings.enablePrivateBilling'
                      : 'billingPage.settings.disablePrivateBilling',
                  )}
                </span>
              )}
              {confirmTier
                ? responseTierDiagnosticsUnavailable
                  ? t('billingPage.settings.confirmResponseUnknownDescription')
                  : t('billingPage.settings.confirmResponseDescription', {
                      fallback: workbench.billingTierDiagnostics?.fallbackRequests ?? 0,
                      total: workbench.billingTierDiagnostics?.eligibleRequests ?? 0,
                    })
                : null}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter className="shrink-0">
            <AlertDialogCancel>{t('common.cancel')}</AlertDialogCancel>
            <AlertDialogAction disabled={settingsBlocked} onClick={() => void saveTierSource()}>
              {t(
                chargePrivateDirty
                  ? 'billingPage.common.save'
                  : 'billingPage.settings.confirmResponseAction',
              )}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  )
}

export function ChargeDetailSheet({
  record,
  users,
}: {
  record: ChargeRecord
  users: UserResource[]
}) {
  const { t } = useTranslation()
  const unpricedMessage = chargeMessage(record, t)
  const copy = (value: string) => {
    void copyText(value).then(() => toast.success(t('billingPage.toast.copied')))
  }
  // Typed rather than inferred: one row now renders a component, and without
  // the annotation the tuple widens enough to let a React element reach copy().
  const rows: Array<[string, ReactNode, boolean]> = [
    [t('chargeAudit.filter'), record.costDiagnostic, true],
    [t('chargeAudit.auth'), record.authIndex, true],
    [t('billingPage.chargeDetail.requestId'), record.requestId, true],
    [t('billingPage.chargeDetail.user'), renderChargeUser(record, users), false],
    [t('billingPage.chargeDetail.key'), record.apiKeyMasked || record.apiKeyLabel, true],
    [t('billingPage.chargeDetail.provider'), record.provider, false],
    [t('billingPage.chargeDetail.model'), record.model, true],
    [t('billingPage.chargeDetail.originalModel'), record.originalModel, true],
    [t('billingPage.chargeDetail.actualModel'), record.actualModel, true],
    [t('billingPage.chargeDetail.endpoint'), record.endpoint, true],
    [t('billingPage.chargeDetail.inputTokens'), formatRecordedCount(record.inputTokens, t), false],
    [
      t('billingPage.chargeDetail.outputTokens'),
      formatRecordedCount(record.outputTokens, t),
      false,
    ],
    [t('billingPage.chargeDetail.cacheTokens'), formatRecordedCount(record.cacheTokens, t), false],
    [t('billingPage.chargeDetail.matchedPriceRule'), record.matchedPriceRule, true],
    [t('billingPage.chargeDetail.selectedTier'), record.priceSnapshot.serviceTier, false],
    [
      t('billingPage.chargeDetail.selectedBand'),
      record.priceSnapshot.minInputTokens == null || !record.priceSnapshot.serviceTier
        ? null
        : formatContextBand(record.priceSnapshot.minInputTokens, t),
      false,
    ],
    [t('billingPage.chargeDetail.requestedTier'), record.priceSnapshot.requestedServiceTier, false],
    [t('billingPage.chargeDetail.responseTier'), record.priceSnapshot.responseServiceTier, false],
    [t('billingPage.chargeDetail.tierSource'), record.priceSnapshot.serviceTierSource, false],
    [t('billingPage.chargeDetail.effectiveTier'), record.priceSnapshot.effectiveServiceTier, false],
    [
      t('billingPage.chargeDetail.responseTierFallback'),
      record.priceSnapshot.responseServiceTierFallback == null
        ? null
        : record.priceSnapshot.responseServiceTierFallback
          ? t('billingPage.common.yes')
          : t('billingPage.common.no'),
      false,
    ],
    [
      t('billingPage.chargeDetail.balanceBefore'),
      record.balanceBefore === null ? null : formatDetailedCreditAmount(record.balanceBefore),
      false,
    ],
    [
      t('billingPage.chargeDetail.balanceAfter'),
      record.balanceAfter === null ? null : formatDetailedCreditAmount(record.balanceAfter),
      false,
    ],
    [
      t('billingPage.chargeDetail.createdAt'),
      formatDateTime(record.createdAt, emptyValueText),
      false,
    ],
  ] as const

  return (
    <DrawerScaffoldBody className="grid gap-5">
      <ChargeBreakdown record={record} />
      {unpricedMessage ? (
        <div
          className="border-warning/35 bg-warning/12 text-warning-foreground dark:text-warning flex items-start gap-3 rounded-md border px-3 py-2.5 text-sm"
          role="status"
        >
          <AlertTriangle className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
          <p className="min-w-0 text-xs leading-5 break-words">{unpricedMessage}</p>
        </div>
      ) : null}
      <div className="grid gap-2">
        {rows.map(([label, value, copyable]) => (
          <div key={label} className="grid gap-1 rounded-md border px-3 py-2">
            <span className="text-muted-foreground text-xs">{label}</span>
            <div className="flex min-w-0 items-center justify-between gap-2">
              <span className="min-w-0 truncate text-sm">{value || <EmptyValue />}</span>
              {copyable && typeof value === 'string' && value ? (
                <Button type="button" variant="text" size="icon-xs" onClick={() => copy(value)}>
                  <Copy className="size-3" aria-hidden="true" />
                  <span className="sr-only">{t('billingPage.common.copy')}</span>
                </Button>
              ) : null}
            </div>
          </div>
        ))}
      </div>
      <div className="rounded-md border p-3">
        <h3 className="text-sm font-semibold">{t('billingPage.chargeDetail.priceSnapshot')}</h3>
        {record.priceSnapshot.recorded ? (
          <dl className="mt-3 grid gap-2 text-sm">
            {(
              [
                ['input', record.priceSnapshot.inputPricePerMillion],
                ['output', record.priceSnapshot.outputPricePerMillion],
                ['cacheRead', record.priceSnapshot.cacheReadPricePerMillion],
                ['cacheWrite', record.priceSnapshot.cacheWritePricePerMillion],
                ['request', record.priceSnapshot.requestPrice],
              ] as const
            ).map(([label, value]) => (
              <div key={label} className="flex justify-between gap-3">
                <dt className="text-muted-foreground">
                  {t('billingPage.prices.columns.' + label)}
                </dt>
                <dd className="tabular-nums">
                  {value == null ? (
                    t('emptyValue.notRecorded')
                  ) : label === 'cacheWrite' ? (
                    <CacheWritePriceValue value={value} t={t} />
                  ) : (
                    formatModelPrice(value)
                  )}
                </dd>
              </div>
            ))}
          </dl>
        ) : (
          <p className="text-muted-foreground mt-2 text-sm">{t('emptyValue.notRecorded')}</p>
        )}
      </div>
      {record.priceSnapshot.tokenBuckets ? (
        <div className="rounded-md border p-3">
          <h3 className="text-sm font-semibold">{t('billingPage.chargeDetail.tokenBuckets')}</h3>
          <div className="mt-3 grid gap-2 text-sm">
            {(
              [
                ['uncachedInput', 'uncachedInput'],
                ['cacheRead', 'cacheRead'],
                ['cacheWrite', 'cacheWrite'],
                ['output', 'output'],
              ] as const
            ).map(([key, label]) => (
              <div key={key} className="flex justify-between gap-3">
                <span className="text-muted-foreground">
                  {t(`billingPage.chargeDetail.buckets.${label}`)}
                </span>
                <span className="tabular-nums">
                  {formatRecordedCount(record.priceSnapshot.tokenBuckets?.[key], t)}
                </span>
              </div>
            ))}
          </div>
        </div>
      ) : null}
      {record.requestSummary ? (
        <div className="rounded-md border p-3">
          <h3 className="text-sm font-semibold">{t('billingPage.chargeDetail.requestSummary')}</h3>
          <p className="text-muted-foreground mt-2 text-sm leading-6">{record.requestSummary}</p>
        </div>
      ) : null}
    </DrawerScaffoldBody>
  )
}

function BalanceDetailSheet({ record, users }: { record: BalanceRecord; users: UserResource[] }) {
  const { t } = useTranslation()
  const amount = record.type === 'deduct' ? -Math.abs(record.amount) : Math.abs(record.amount)
  const rows: Array<[string, ReactNode]> = [
    [t('billingPage.balanceDetail.createdAt'), formatDateTime(record.createdAt, emptyValueText)],
    [
      t('billingPage.balanceDetail.user'),
      formatUserReference(record.username, record.userId, users, emptyValueText),
    ],
    [
      t('billingPage.balanceDetail.type'),
      record.type === 'recharge'
        ? t('billingPage.balance.types.recharge')
        : t('billingPage.balance.types.deduct'),
    ],
    [t('billingPage.balanceDetail.amount'), formatSignedDetailedCreditAmount(amount)],
    [
      t('billingPage.balanceDetail.balanceBefore'),
      formatDetailedCreditAmount(record.balanceBefore),
    ],
    [t('billingPage.balanceDetail.balanceAfter'), formatDetailedCreditAmount(record.balanceAfter)],
    [t('billingPage.balanceDetail.operator'), record.operator || <EmptyValue />],
    [t('billingPage.balanceDetail.note'), record.note || <EmptyValue />],
  ]

  return (
    <DrawerScaffoldBody className="grid gap-2">
      {rows.map(([label, value]) => (
        <div key={label} className="grid gap-1 rounded-md border px-3 py-2">
          <span className="text-muted-foreground text-xs">{label}</span>
          <span className="min-w-0 text-sm break-words">{value}</span>
        </div>
      ))}
    </DrawerScaffoldBody>
  )
}

function createModelPriceCandidateValue(provider: string, model: string) {
  return createBillingModelPriceCandidateId(provider, model)
}

function createCurrentModelPriceCandidate(
  input: Pick<ModelPriceInput, 'provider' | 'model'>,
): BillingModelPriceCandidate | null {
  const provider = input.provider.trim()
  const model = input.model.trim()
  if (!provider || !model) return null

  return {
    id: createBillingModelPriceCandidateId(provider, model),
    provider,
    model,
    label: model,
    description: model,
    ownedBy: null,
    type: null,
    scopes: [],
  }
}

function ModelPriceSheet({
  mode,
  target,
  candidates,
  candidatesLoading,
  candidatesFetching,
  candidatesError,
  candidatesIssue,
  schemaVersion,
  advancedPricing,
  tierSource,
  mutating,
  onCancel,
  onRetryCandidates,
  onSubmit,
  onSubmitted,
}: {
  mode: { type: 'create' } | { type: 'edit'; resource: ModelPrice }
  target?: BillingModelTarget
  candidates: BillingModelPriceCandidate[]
  candidatesLoading: boolean
  candidatesFetching: boolean
  candidatesError: string | null
  candidatesIssue: string | null
  schemaVersion: number | null
  advancedPricing: boolean
  tierSource: BillingServiceTierSource | null
  mutating: boolean
  onCancel: () => void
  onRetryCandidates: () => void
  onSubmit: (inputs: ModelPriceInput[]) => Promise<void>
  onSubmitted?: () => void
}) {
  const { t } = useTranslation()
  const resource = mode.type === 'edit' ? mode.resource : null
  const supportsRuleScopes = (schemaVersion ?? 0) >= 2
  const [advancedDraft, setAdvancedDraft] = useState(() => priceDraft(resource?.advanced))
  const [input, setInput] = useState<ModelPriceDraft>(() => createModelPriceDraft(resource, target))
  const [contextPreset, setContextPreset] = useState<'base' | 'over272K' | 'custom'>(() =>
    resource?.minInputTokens === 272001
      ? 'over272K'
      : (resource?.minInputTokens ?? 0) === 0
        ? 'base'
        : 'custom',
  )
  const [selectedCandidateKeys, setSelectedCandidateKeys] = useState<Set<string>>(
    () =>
      new Set(resource ? [createModelPriceCandidateValue(resource.provider, resource.model)] : []),
  )
  const [error, setError] = useState<string | null>(null)
  const [fieldErrors, setFieldErrors] = useState<
    Partial<Record<keyof ModelPriceInput | 'provider' | 'model', string>>
  >({})
  const [modelSearch, setModelSearch] = useState('')
  const currentCandidate = useMemo(() => createCurrentModelPriceCandidate(input), [input])
  const candidateOptions = useMemo(() => {
    const options = [...candidates]
    if (
      currentCandidate &&
      !options.some(
        (candidate) =>
          candidate.provider === currentCandidate.provider &&
          candidate.model === currentCandidate.model,
      )
    ) {
      options.unshift(currentCandidate)
    }

    return options
  }, [candidates, currentCandidate])
  const selectedCandidate =
    candidateOptions.find(
      (candidate) =>
        candidate.provider === input.provider.trim() && candidate.model === input.model.trim(),
    ) ?? currentCandidate
  const selectedCandidates = useMemo(() => {
    if (target || mode.type === 'edit') return selectedCandidate ? [selectedCandidate] : []

    return candidateOptions.filter((candidate) =>
      selectedCandidateKeys.has(
        createModelPriceCandidateValue(candidate.provider, candidate.model),
      ),
    )
  }, [candidateOptions, mode.type, selectedCandidate, selectedCandidateKeys, target])
  const hasSelectedTargets =
    mode.type === 'create' ? selectedCandidates.length > 0 : Boolean(selectedCandidate)
  const representativeCandidate =
    mode.type === 'create' ? (selectedCandidates[0] ?? null) : selectedCandidate
  const filteredCandidates = useMemo(() => {
    const normalizedSearch = modelSearch.trim().toLowerCase()
    if (!normalizedSearch) return candidateOptions

    return candidateOptions.filter((candidate) =>
      [
        candidate.provider,
        candidate.model,
        candidate.label,
        candidate.description,
        candidate.ownedBy ?? '',
        candidate.type ?? '',
      ]
        .join(' ')
        .toLowerCase()
        .includes(normalizedSearch),
    )
  }, [candidateOptions, modelSearch])

  useEffect(() => {
    setAdvancedDraft(priceDraft(resource?.advanced))
    setInput(createModelPriceDraft(resource, target))
    setContextPreset(
      resource?.minInputTokens === 272001
        ? 'over272K'
        : (resource?.minInputTokens ?? 0) === 0
          ? 'base'
          : 'custom',
    )
    setSelectedCandidateKeys(
      new Set(resource ? [createModelPriceCandidateValue(resource.provider, resource.model)] : []),
    )
    setError(null)
    setFieldErrors({})
    setModelSearch('')
  }, [resource, target])

  const setNumber = (key: ModelPriceNumberField, value: string) => {
    setInput((current) => ({ ...current, [key]: value }))
    setFieldErrors((current) => ({ ...current, [key]: undefined }))
  }

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const nextFieldErrors: typeof fieldErrors = {}

    if (
      mode.type === 'create'
        ? selectedCandidates.length === 0
        : !input.provider.trim() || !input.model.trim()
    ) {
      nextFieldErrors.model = t('billingPage.prices.validation.modelRequired')
    }
    const parsedPrices = {} as Record<ModelPriceNumberField, number>
    modelPriceNumberFields.forEach((key) => {
      const value = parsePriceValue(input[key])
      if (value === null || (key === 'minInputTokens' && !Number.isSafeInteger(value))) {
        nextFieldErrors[key] =
          key === 'minInputTokens'
            ? t('billingPage.prices.validation.minInputTokensInvalid')
            : t('billingPage.prices.validation.priceInvalid')
      } else {
        parsedPrices[key] = value
      }
    })

    if (Object.keys(nextFieldErrors).length > 0) {
      setFieldErrors(nextFieldErrors)
      setError(null)
      return
    }

    setFieldErrors({})
    setError(null)
    try {
      const { minInputTokens, ...priceValues } = parsedPrices
      const advanced = advancedPricing ? parseAdvancedPrices(advancedDraft, resource?.advanced) : {}
      if (!advanced) {
        setError(t('advancedPrice.invalid'))
        return
      }
      const baseInput = {
        advanced,
        ...priceValues,
        ...(supportsRuleScopes
          ? {
              serviceTier: input.serviceTier.trim() || '*',
              minInputTokens,
            }
          : {}),
        enabled: input.enabled,
        note: input.note?.trim(),
      }
      const inputs =
        mode.type === 'create'
          ? selectedCandidates.map((candidate) => ({
              ...baseInput,
              provider: candidate.provider,
              model: candidate.model,
            }))
          : [
              {
                ...baseInput,
                provider: input.provider.trim(),
                model: input.model.trim(),
              },
            ]

      await onSubmit(inputs)

      if (mode.type === 'create') {
        setSelectedCandidateKeys(new Set())
        setModelSearch('')
      }
      onSubmitted?.()
    } catch (error) {
      if (error instanceof Error && error.message === 'price_fields_unconfirmed') {
        setError(t('advancedPrice.unconfirmed'))
        return
      }
      setError(error instanceof Error ? error.message : t('billingPage.toast.actionFailed'))
    }
  }

  const priceFields = [
    ['inputPricePerMillion', 'input'],
    ['outputPricePerMillion', 'output'],
    ['cacheReadPricePerMillion', 'cacheRead'],
    ['cacheWritePricePerMillion', 'cacheWrite'],
    ['requestPrice', 'request'],
  ] as const

  return (
    <form
      noValidate
      className="flex min-h-0 flex-1 flex-col"
      onSubmit={(event) => void handleSubmit(event)}
    >
      <CompactDrawerFormBody>
        {mode.type === 'create' && !target ? (
          <div className="border-info/30 bg-info/10 text-info rounded-md border px-3 py-2 text-xs leading-5">
            <div className="flex items-start gap-2">
              <Info className="mt-0.5 size-3.5 shrink-0" aria-hidden="true" />
              <span className="min-w-0 text-pretty">{t('billingPage.prices.form.batchHint')}</span>
            </div>
          </div>
        ) : null}
        {!target && (
          <section className="grid gap-2">
            <CompactField
              label={t('billingPage.prices.form.modelSelect')}
              error={fieldErrors.model}
            >
              <div className="grid gap-2">
                <div className="relative">
                  <Search
                    className="text-muted-foreground pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2"
                    aria-hidden="true"
                  />
                  <Input
                    value={modelSearch}
                    className="pl-9"
                    placeholder={t('billingPage.prices.form.modelSearchPlaceholder')}
                    disabled={mutating || (candidatesLoading && candidateOptions.length === 0)}
                    onChange={(event) => setModelSearch(event.target.value)}
                  />
                </div>
                <div className="bg-muted/20 rounded-md border p-1.5">
                  <div
                    className="grid max-h-72 gap-1 overflow-y-auto pr-1"
                    role="listbox"
                    aria-label={t('billingPage.prices.form.modelSelect')}
                  >
                    {filteredCandidates.length > 0 ? (
                      filteredCandidates.map((candidate) => {
                        const candidateKey = createModelPriceCandidateValue(
                          candidate.provider,
                          candidate.model,
                        )
                        const selected =
                          mode.type === 'create'
                            ? selectedCandidateKeys.has(candidateKey)
                            : candidate.provider === input.provider.trim() &&
                              candidate.model === input.model.trim()

                        return (
                          <button
                            key={candidateKey}
                            type="button"
                            role="option"
                            aria-label={`${candidate.label}, ${candidate.model}, ${candidate.provider}`}
                            aria-selected={selected}
                            disabled={mutating}
                            className={cn(
                              'hover:bg-accent focus-visible:ring-ring/50 grid w-full grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-3 rounded-md border px-3 py-2.5 text-left text-sm transition-colors focus-visible:ring-2 focus-visible:outline-none disabled:cursor-not-allowed disabled:opacity-60',
                              selected
                                ? 'border-primary/45 bg-primary/10'
                                : 'bg-card border-transparent',
                            )}
                            onClick={() => {
                              if (mode.type === 'create') {
                                setSelectedCandidateKeys((current) => {
                                  const next = new Set(current)
                                  if (next.has(candidateKey)) {
                                    next.delete(candidateKey)
                                  } else {
                                    next.add(candidateKey)
                                  }
                                  return next
                                })
                              } else {
                                setInput((current) => ({
                                  ...current,
                                  provider: candidate.provider,
                                  model: candidate.model,
                                }))
                                setSelectedCandidateKeys(new Set([candidateKey]))
                              }
                              setFieldErrors((current) => ({
                                ...current,
                                provider: undefined,
                                model: undefined,
                              }))
                            }}
                          >
                            <ProviderLogo providerId={candidate.provider} size="sm" />
                            <span className="grid min-w-0 gap-0.5">
                              <span className="min-w-0 truncate font-medium">
                                {candidate.label}
                              </span>
                              <span className="text-muted-foreground grid min-w-0 gap-1 text-xs leading-5 sm:grid-cols-[minmax(0,1fr)_auto]">
                                <span className="min-w-0 truncate">{candidate.model}</span>
                                <span className="min-w-0 truncate sm:text-right">
                                  {candidate.provider}
                                </span>
                              </span>
                            </span>
                            {selected ? (
                              <span className="bg-primary text-primary-foreground flex size-5 shrink-0 items-center justify-center rounded-full">
                                <Check className="size-3.5" aria-hidden="true" />
                              </span>
                            ) : (
                              <span
                                className="border-muted-foreground/30 size-5 shrink-0 rounded-full border"
                                aria-hidden="true"
                              />
                            )}
                          </button>
                        )
                      })
                    ) : (
                      <div className="text-muted-foreground px-2 py-6 text-center text-sm">
                        {modelSearch.trim()
                          ? t('billingPage.prices.form.modelSearchEmpty')
                          : t('billingPage.prices.form.modelCandidateEmpty')}
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </CompactField>
            {candidatesLoading ? (
              <div className="grid gap-2">
                <Skeleton className="h-9 rounded-md" />
                <Skeleton className="h-16 rounded-md" />
              </div>
            ) : null}
            {candidatesError ? (
              <div className="border-destructive/30 bg-destructive/10 rounded-md border px-3 py-3">
                <p className="text-destructive text-sm">{candidatesError}</p>
                <Button
                  type="button"
                  variant="outline"
                  size="md"
                  className="mt-3"
                  disabled={mutating || candidatesFetching}
                  onClick={onRetryCandidates}
                >
                  {candidatesFetching ? (
                    <Loader2 className="size-4 animate-spin" aria-hidden="true" />
                  ) : (
                    <RefreshCw className="size-4" aria-hidden="true" />
                  )}
                  {t('billingPage.prices.form.reloadModels')}
                </Button>
              </div>
            ) : candidatesIssue ? (
              <div className="border-warning/35 bg-warning/12 text-warning-foreground dark:text-warning rounded-md border px-3 py-2 text-xs leading-5">
                {candidatesIssue}
              </div>
            ) : null}
          </section>
        )}
        <section
          aria-live="polite"
          className={cn(
            'grid gap-3 rounded-md border px-3 py-3 text-sm',
            hasSelectedTargets ? 'border-primary/30 bg-primary/10' : 'bg-muted/25 border-dashed',
          )}
        >
          <div className="flex min-w-0 items-start gap-3">
            <div
              className={cn(
                'mt-0.5 flex size-8 shrink-0 items-center justify-center rounded-md border',
                hasSelectedTargets
                  ? 'border-primary/30 bg-primary/12 text-primary'
                  : 'bg-background text-muted-foreground',
              )}
            >
              {representativeCandidate ? (
                <ProviderLogo providerId={representativeCandidate.provider} size="sm" />
              ) : (
                <PackageCheck className="size-4" aria-hidden="true" />
              )}
            </div>
            <div className="grid min-w-0 gap-1">
              <span className="text-muted-foreground text-xs font-medium">
                {t('billingPage.prices.form.pricingTarget')}
              </span>
              {mode.type === 'create' && !target && selectedCandidates.length > 0 ? (
                <>
                  <span className="font-semibold">
                    {t('billingPage.prices.form.selectedModelsCount', {
                      count: selectedCandidates.length,
                    })}
                  </span>
                  <div className="flex max-h-24 flex-wrap gap-1 overflow-y-auto pr-1">
                    {selectedCandidates.map((candidate) => (
                      <span
                        key={createModelPriceCandidateValue(candidate.provider, candidate.model)}
                        className="bg-background text-muted-foreground inline-flex max-w-full items-center gap-1 rounded border px-2 py-1 text-xs"
                      >
                        <ProviderLogo providerId={candidate.provider} size="xs" />
                        <span className="min-w-0 truncate">{candidate.model}</span>
                      </span>
                    ))}
                  </div>
                  <Button
                    type="button"
                    variant="text"
                    size="md"
                    className="w-fit px-0"
                    disabled={mutating}
                    onClick={() => setSelectedCandidateKeys(new Set())}
                  >
                    {t('billingPage.prices.form.clearSelection')}
                  </Button>
                </>
              ) : selectedCandidate ? (
                <>
                  <span className="min-w-0 truncate font-semibold">{selectedCandidate.label}</span>
                  <div className="text-muted-foreground flex min-w-0 flex-wrap gap-x-3 gap-y-1 text-xs leading-5">
                    <span className="min-w-0 truncate">
                      {t('billingPage.prices.form.provider')} {selectedCandidate.provider}
                    </span>
                    <span className="min-w-0 truncate">
                      {t('billingPage.prices.form.model')} {selectedCandidate.model}
                    </span>
                  </div>
                </>
              ) : (
                <span className="text-muted-foreground">
                  {t('billingPage.prices.form.selectedModelPlaceholder')}
                </span>
              )}
            </div>
          </div>
        </section>
        {supportsRuleScopes ? (
          <section className="grid gap-3 rounded-md border px-3 py-3">
            <div>
              <h3 className="text-sm font-semibold">{t('billingPage.prices.form.ruleScope')}</h3>
              <p className="text-muted-foreground mt-1 text-xs leading-5">
                {t('billingPage.prices.form.ruleScopeHint')}
              </p>
            </div>
            <div className="bg-muted/30 grid gap-1 rounded-md px-3 py-2 text-xs leading-5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-muted-foreground">
                  {t('billingPage.prices.form.globalTierPolicy')}
                </span>
                <span className="font-medium">
                  {t(`billingPage.settings.${tierSource ?? 'request'}`)}
                </span>
              </div>
              <p className="text-muted-foreground">
                {t('billingPage.prices.form.matchingChain', {
                  source: t(`billingPage.settings.${tierSource ?? 'request'}`),
                })}
              </p>
            </div>
            <div className={formGridClassName}>
              <CompactField
                label={t('billingPage.prices.form.serviceTier')}
                error={fieldErrors.serviceTier}
              >
                <Select
                  value={input.serviceTier || '*'}
                  onValueChange={(value) =>
                    setInput((current) => ({ ...current, serviceTier: value }))
                  }
                  disabled={mutating}
                >
                  <SelectTrigger aria-label={t('billingPage.prices.form.serviceTier')}>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <ModelPriceTierOptions />
                    {input.serviceTier && !modelPriceServiceTiers.includes(input.serviceTier) ? (
                      <SelectItem value={input.serviceTier}>{input.serviceTier}</SelectItem>
                    ) : null}
                  </SelectContent>
                </Select>
              </CompactField>
              <CompactField label={t('billingPage.prices.form.contextPreset')}>
                <Select
                  value={contextPreset}
                  disabled={mutating}
                  onValueChange={(value) => {
                    const preset = value as 'base' | 'over272K' | 'custom'
                    setContextPreset(preset)
                    if (preset === 'base') setNumber('minInputTokens', '0')
                    if (preset === 'over272K') setNumber('minInputTokens', '272001')
                  }}
                >
                  <SelectTrigger aria-label={t('billingPage.prices.form.contextPreset')}>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="base">
                      {t('billingPage.prices.scope.baseContext')}
                    </SelectItem>
                    <SelectItem value="over272K">
                      {t('billingPage.prices.scope.over272K')}
                    </SelectItem>
                    <SelectItem value="custom">{t('billingPage.prices.scope.custom')}</SelectItem>
                  </SelectContent>
                </Select>
              </CompactField>
            </div>
            {contextPreset === 'custom' ? (
              <CompactField
                label={t('billingPage.prices.form.minInputTokens')}
                error={fieldErrors.minInputTokens}
              >
                <Input
                  type="number"
                  inputMode="numeric"
                  min="0"
                  step="1"
                  value={input.minInputTokens}
                  aria-label={t('billingPage.prices.form.minInputTokens')}
                  aria-invalid={Boolean(fieldErrors.minInputTokens)}
                  disabled={mutating}
                  onChange={(event) => setNumber('minInputTokens', event.target.value)}
                />
              </CompactField>
            ) : null}
            <p className="text-muted-foreground text-xs leading-5">
              {t('billingPage.prices.form.scopeSummary', {
                tier: formatServiceTier(input.serviceTier, t),
                band: formatContextBand(Number(input.minInputTokens) || 0, t),
              })}
            </p>
          </section>
        ) : (
          <div className="border-warning/30 bg-warning/10 text-warning rounded-md border px-3 py-2 text-xs leading-5">
            {t('billingPage.prices.form.legacyScopeHint')}
          </div>
        )}
        <section className="grid gap-3">
          <div>
            <h3 className="text-sm font-semibold">{t('billingPage.prices.form.pricing')}</h3>
            <p className="text-muted-foreground mt-1 text-xs leading-5">
              {t('billingPage.prices.form.pricingHint')}
            </p>
          </div>
          <div className={formGridClassName}>
            {priceFields.map(([key, label]) => (
              <CompactField
                key={key}
                label={t(`billingPage.prices.form.${label}`)}
                error={fieldErrors[key]}
              >
                <Input
                  type="number"
                  inputMode="decimal"
                  min="0"
                  step="0.000001"
                  value={input[key]}
                  aria-label={t(`billingPage.prices.form.${label}`)}
                  aria-invalid={Boolean(fieldErrors[key])}
                  disabled={mutating}
                  onChange={(event) => setNumber(key, event.target.value)}
                />
              </CompactField>
            ))}
          </div>
        </section>
        {advancedPricing ? (
          <AdvancedPriceEditor
            draft={advancedDraft}
            onChange={setAdvancedDraft}
            original={resource?.advanced}
            disabled={mutating}
          />
        ) : (
          <p className="text-muted-foreground text-sm">{t('advancedPrice.unavailable')}</p>
        )}
        <section className="grid gap-3 rounded-md border px-3 py-3">
          <div>
            <h3 className="text-sm font-semibold">{t('billingPage.prices.form.state')}</h3>
            <p className="text-muted-foreground mt-1 text-xs leading-5">
              {t('billingPage.prices.form.stateHint')}
            </p>
          </div>
          <CompactField label={t('billingPage.prices.form.enabled')}>
            <Select
              value={input.enabled ? 'enabled' : 'disabled'}
              onValueChange={(value) =>
                setInput((current) => ({ ...current, enabled: value === 'enabled' }))
              }
              disabled={mutating}
            >
              <SelectTrigger aria-label={t('billingPage.prices.form.enabled')}>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="enabled">{t('billingPage.common.enabled')}</SelectItem>
                <SelectItem value="disabled">{t('billingPage.common.disabled')}</SelectItem>
              </SelectContent>
            </Select>
          </CompactField>
          <CompactField label={t('billingPage.prices.form.note')}>
            <Textarea
              value={input.note ?? ''}
              className="min-h-20"
              aria-label={t('billingPage.prices.form.note')}
              disabled={mutating}
              onChange={(event) =>
                setInput((current) => ({ ...current, note: event.target.value }))
              }
            />
          </CompactField>
        </section>
        {error ? <ErrorNotice message={error} fallback={error} /> : null}
      </CompactDrawerFormBody>
      <DrawerScaffoldFooter>
        <Button type="button" variant="outline" disabled={mutating} onClick={onCancel}>
          {t('common.cancel')}
        </Button>
        <Button
          type="submit"
          disabled={mutating || (mode.type === 'create' && selectedCandidates.length === 0)}
        >
          {mutating ? <Loader2 className="size-4 animate-spin" aria-hidden="true" /> : null}
          {mode.type === 'create'
            ? selectedCandidates.length > 0
              ? t('billingPage.prices.actions.createSelected', {
                  count: selectedCandidates.length,
                })
              : t('billingPage.prices.actions.selectModels')
            : t('billingPage.common.save')}
        </Button>
      </DrawerScaffoldFooter>
    </form>
  )
}

export function BillingWorkbenchPage() {
  const { t } = useTranslation()
  const search = useSearch({ from: '/admin/billing' })
  const navigate = useNavigate({ from: '/admin/billing' })
  const priceTarget = useMemo(
    () =>
      search.priceProvider && search.priceModel
        ? { provider: search.priceProvider, model: search.priceModel }
        : undefined,
    [search.priceProvider, search.priceModel],
  )
  const [targetRuleId, setTargetRuleId] = useState<string | null>(null)
  const [filters, setFilters] = useState<BillingFilters>(() => createDefaultBillingFilters())
  const [textFilters, setTextFilters] = useState(() => createDefaultBillingTextFilters())
  const [datePreset, setDatePreset] = useState<DateRangePreset>('7d')
  const [selectedTab, setActiveTab] = useState<BillingTab>('overview')
  const activeTab = priceTarget ? 'modelPrices' : selectedTab
  const [chargePagination, setChargePagination] = usePersistentPagination(
    uiPreferenceKeys.billingChargePageSize,
    defaultBillingPagination,
    billingPageSizes,
  )
  const [balancePagination, setBalancePagination] = usePersistentPagination(
    uiPreferenceKeys.billingBalancePageSize,
    defaultBillingPagination,
    billingPageSizes,
  )
  const [localSheetMode, setSheetMode] = useState<SheetMode | null>(null)
  const [modelPriceImportApplying, setModelPriceImportApplying] = useState(false)
  const [pendingDelete, setPendingDelete] = useState<PendingDelete | null>(null)
  const previousReportTimezoneRef = useRef<string | null>(null)
  const [diagnostic, setDiagnostic] = useState<DiagnosticFilter>('all')
  const workbench = useBillingWorkbench(
    activeTab,
    filters,
    chargePagination,
    balancePagination,
    diagnostic,
  )
  const targetRules = useMemo(
    () =>
      priceTarget
        ? workbench.modelPrices.filter((rule) => isTargetPriceRule(rule, priceTarget))
        : [],
    [priceTarget, workbench.modelPrices],
  )
  const targetRule =
    targetRuleId === ''
      ? undefined
      : (targetRules.find((rule) => rule.id === targetRuleId) ??
        targetRules.find((rule) => rule.serviceTier === '*' && rule.minInputTokens === 0) ??
        targetRules[0])
  let sheetMode = localSheetMode
  if (priceTarget && workbench.ready && workbench.modelPricesReady) {
    sheetMode = targetRule
      ? { type: 'model-price-edit', resource: targetRule }
      : { type: 'model-price-create' }
  }
  const modelPriceCandidateIssues: string[] = []
  if (workbench.modelPriceCandidatesIssue) {
    modelPriceCandidateIssues.push(workbench.modelPriceCandidatesIssue)
  }
  if (workbench.modelPriceCandidatesMissingProviderMetadataCount > 0) {
    modelPriceCandidateIssues.push(
      t('billingPage.prices.form.providerMetadataMissing', {
        count: workbench.modelPriceCandidatesMissingProviderMetadataCount,
      }),
    )
  }
  const modelPriceCandidatesIssue = modelPriceCandidateIssues.join('\n') || null
  const activeFetching =
    workbench.billingSettingsFetching ||
    (activeTab === 'overview'
      ? workbench.overviewFetching
      : activeTab === 'charges'
        ? workbench.chargesFetching
        : activeTab === 'balanceRecords'
          ? workbench.balanceRecordsFetching
          : workbench.modelPricesFetching ||
            workbench.modelPriceCandidatesFetching ||
            workbench.billingTierDiagnosticsFetching)

  useEffect(() => {
    const timezone = workbench.reportTimezone
    if (!timezone) return

    const previousTimezone = previousReportTimezoneRef.current
    previousReportTimezoneRef.current = timezone
    setFilters((current) => alignBillingFiltersToReportTimezone(current, datePreset, timezone))

    if (previousTimezone && previousTimezone !== timezone) {
      toast.info(t('billingPage.filters.reportTimezoneChanged', { timezone }))
    }
    if (previousTimezone !== timezone) {
      setChargePagination((current) => ({ ...current, offset: 0 }))
      setBalancePagination((current) => ({ ...current, offset: 0 }))
    }
  }, [datePreset, t, workbench.reportTimezone])

  useEffect(() => {
    const timeout = window.setTimeout(() => {
      if (
        filters.user === textFilters.user &&
        filters.model === textFilters.model &&
        filters.provider === textFilters.provider
      ) {
        return
      }

      setFilters((current) => ({
        ...current,
        user: textFilters.user,
        model: textFilters.model,
        provider: textFilters.provider,
      }))
      setChargePagination((current) => ({ ...current, offset: 0 }))
      setBalancePagination((current) => ({ ...current, offset: 0 }))
    }, 300)

    return () => window.clearTimeout(timeout)
  }, [
    filters.model,
    filters.provider,
    filters.user,
    textFilters.model,
    textFilters.provider,
    textFilters.user,
  ])

  if (workbench.checking || (workbench.connected && !workbench.ready)) {
    return <BillingOverviewLoadingState />
  }

  if (!workbench.connected) return <BillingDisconnectedState />

  const updateFilters = (patch: Partial<BillingFilters>) => {
    setFilters((current) => ({ ...current, ...patch }))
    setChargePagination((current) => ({ ...current, offset: 0 }))
    setBalancePagination((current) => ({ ...current, offset: 0 }))
  }

  const handlePresetChange = (preset: DateRangePreset) => {
    setDatePreset(preset)
    if (preset !== 'custom') {
      updateFilters(createDatePresetRange(preset, filters.timezone))
    }
  }

  const refreshCurrentView = () => {
    if (activeTab === 'modelPrices') {
      void Promise.all([
        workbench.refreshModelPrices(),
        workbench.refreshBillingSettings(),
        workbench.refreshModelPriceCandidates(),
        workbench.refreshBillingTierDiagnostics(),
      ])
      return
    }

    const previousTimezone = workbench.reportTimezone
    void workbench.refreshBillingSettings().then((result) => {
      if (!previousTimezone || result.isError || result.data?.reportTimezone !== previousTimezone) {
        return
      }

      if (activeTab === 'overview') void workbench.refreshOverview()
      if (activeTab === 'charges') void workbench.refreshCharges()
      if (activeTab === 'balanceRecords') void workbench.refreshBalanceRecords()
    })
  }

  const dateFiltersDisabled =
    workbench.billingSettingsLoading ||
    Boolean(workbench.billingSettingsError) ||
    !workbench.reportTimezone
  const closeSheet = () => {
    if (sheetMode?.type === 'model-price-import' && modelPriceImportApplying) return
    setSheetMode(null)
    if (priceTarget) {
      setActiveTab('modelPrices')
      setTargetRuleId(null)
      void navigate({ search: {}, replace: true })
    }
  }
  const showMutationError = (error: unknown) => {
    toast.error(error instanceof Error ? error.message : t('billingPage.toast.actionFailed'))
  }

  return (
    <section className="grid gap-5">
      <PageHeader
        className="md:p-6"
        title={t('billingPage.header.title')}
        description={t('billingPage.header.description')}
        actions={
          <Button variant="outline" disabled={activeFetching} onClick={refreshCurrentView}>
            <RefreshCw
              className={activeFetching ? 'size-4 animate-spin' : 'size-4'}
              aria-hidden="true"
            />
            {t('billingPage.actions.refresh')}
          </Button>
        }
      />

      <Tabs
        value={activeTab}
        className="grid gap-5"
        onValueChange={(value) => {
          setActiveTab(value as BillingTab)
          if (priceTarget) void navigate({ search: {}, replace: true })
        }}
      >
        <TabsList aria-label={t('billingPage.tabs.label')}>
          {tabs.map((tab) => (
            <TabsTrigger key={tab} value={tab} className="min-w-32">
              {t(`billingPage.tabs.${tab}`)}
            </TabsTrigger>
          ))}
        </TabsList>

        {activeTab !== 'modelPrices' ? (
          <div className="bg-card rounded-lg border p-4 shadow-sm">
            <div className={filterRowClassName}>
              <div className={flexibleFilterFieldClassName}>
                <DateTimeRangePicker
                  precision="date"
                  size="lg"
                  from={filters.from}
                  to={filters.to}
                  preset={datePreset}
                  disabled={dateFiltersDisabled}
                  timeZone={workbench.reportTimezone || undefined}
                  presets={[
                    { value: 'today', label: t('billingPage.filters.today') },
                    { value: '7d', label: t('billingPage.filters.last7d') },
                    { value: '30d', label: t('billingPage.filters.last30d') },
                  ]}
                  onPresetChange={handlePresetChange}
                  onChange={(range) => {
                    setDatePreset('custom')
                    updateFilters(range)
                  }}
                />
              </div>
              <div className={flexibleFilterFieldClassName}>
                <Input
                  value={textFilters.user}
                  placeholder={t('billingPage.filters.user')}
                  onChange={(event) =>
                    setTextFilters((current) => ({ ...current, user: event.target.value }))
                  }
                />
              </div>
              <div className={flexibleFilterFieldClassName}>
                <Input
                  value={textFilters.model}
                  placeholder={t('billingPage.filters.model')}
                  onChange={(event) =>
                    setTextFilters((current) => ({ ...current, model: event.target.value }))
                  }
                />
              </div>
              <div className={cn('relative', flexibleFilterFieldClassName)}>
                <Search className="text-muted-foreground pointer-events-none absolute top-2.5 left-3 size-4" />
                <Input
                  className="pl-9"
                  value={textFilters.provider}
                  placeholder={t('billingPage.filters.provider')}
                  onChange={(event) =>
                    setTextFilters((current) => ({ ...current, provider: event.target.value }))
                  }
                />
              </div>
            </div>
            {!workbench.billingSettingsLoading &&
            (workbench.billingSettingsError || !workbench.reportTimezone) ? (
              <div
                className="text-destructive mt-3 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs"
                role="alert"
              >
                <span>{t('billingPage.filters.reportTimezoneLoadError')}</span>
                <Button
                  type="button"
                  variant="text"
                  size="md"
                  className="text-destructive hover:text-destructive h-auto px-1 py-0 text-xs"
                  disabled={workbench.billingSettingsFetching}
                  onClick={() => void workbench.refreshBillingSettings()}
                >
                  <RefreshCw
                    className={
                      workbench.billingSettingsFetching ? 'size-3.5 animate-spin' : 'size-3.5'
                    }
                    aria-hidden="true"
                  />
                  {t('billingPage.filters.reportTimezoneRetry')}
                </Button>
              </div>
            ) : null}
          </div>
        ) : null}

        <TabsContent value="overview">
          {!workbench.billingSettingsError ? <OverviewTab workbench={workbench} /> : null}
        </TabsContent>
        <TabsContent value="charges">
          {!workbench.billingSettingsError ? (
            <>
              <div className="mb-3">
                <Select
                  value={diagnostic}
                  onValueChange={(v) => {
                    setDiagnostic(v as DiagnosticFilter)
                    setChargePagination((current) => ({ ...current, offset: 0 }))
                  }}
                  disabled={diagnostic === 'all' && workbench.diagnosticUnsupported}
                >
                  <SelectTrigger className="w-full sm:w-64" aria-label={t('chargeAudit.filter')}>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {['all', 'unpriced_model', 'zero_price', 'any'].map((v) => (
                      <SelectItem key={v} value={v}>
                        {t('chargeAudit.' + v)}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                {workbench.diagnosticUnsupported ? (
                  <p className="text-muted-foreground text-xs">{t('chargeAudit.legacy')}</p>
                ) : null}
              </div>
              {diagnostic !== 'all' && workbench.diagnosticUnsupported ? null : (
                <ChargeRecordsTab
                  workbench={workbench}
                  pagination={chargePagination}
                  onPaginationChange={setChargePagination}
                  onView={(record) => setSheetMode({ type: 'charge-detail', record })}
                />
              )}
            </>
          ) : null}
        </TabsContent>
        <TabsContent value="balanceRecords">
          {!workbench.billingSettingsError ? (
            <BalanceRecordsTab
              workbench={workbench}
              pagination={balancePagination}
              onPaginationChange={setBalancePagination}
              onView={(record) => setSheetMode({ type: 'balance-detail', record })}
            />
          ) : null}
        </TabsContent>
        <TabsContent value="modelPrices">
          <ModelPricesTab
            workbench={workbench}
            onCreate={() => setSheetMode({ type: 'model-price-create' })}
            onImport={() => setSheetMode({ type: 'model-price-import', intent: 'import' })}
            onRefreshSynced={() =>
              setSheetMode({
                type: 'model-price-import',
                intent: 'refresh-synced',
                initialOverwriteMode: 'sync',
                initialTargetFilter: 'synced',
              })
            }
            onEdit={(resource) => setSheetMode({ type: 'model-price-edit', resource })}
            onToggle={(resource) => {
              void workbench
                .updateModelPrice({
                  resource,
                  input: toModelPriceInput(
                    resource,
                    !resource.enabled,
                    (workbench.modelPriceSchemaVersion ?? 0) >= 2,
                  ),
                })
                .then(() => toast.success(t('billingPage.toast.priceUpdated')))
                .catch(showMutationError)
            }}
            onDelete={(resource) => setPendingDelete({ type: 'model-price', resource })}
          />
        </TabsContent>
      </Tabs>

      <Sheet
        open={Boolean(sheetMode)}
        onOpenChange={(open) => {
          if (!open) closeSheet()
        }}
      >
        <DrawerScaffoldContent
          className={sheetMode?.type === 'model-price-import' ? 'sm:max-w-5xl' : 'sm:max-w-2xl'}
          showCloseButton={!modelPriceImportApplying}
          aria-busy={sheetMode?.type === 'model-price-import' && modelPriceImportApplying}
          onEscapeKeyDown={(event) => {
            if (modelPriceImportApplying) event.preventDefault()
          }}
          onPointerDownOutside={(event) => {
            if (modelPriceImportApplying) event.preventDefault()
          }}
        >
          {sheetMode ? (
            <>
              <DrawerScaffoldHeader>
                <SheetTitle>
                  {sheetMode.type === 'charge-detail'
                    ? t('billingPage.chargeDetail.title')
                    : sheetMode.type === 'balance-detail'
                      ? t('billingPage.balanceDetail.title')
                      : sheetMode.type === 'model-price-create'
                        ? t('billingPage.prices.sheet.createTitle')
                        : sheetMode.type === 'model-price-import'
                          ? t(
                              sheetMode.intent === 'refresh-synced'
                                ? 'billingPage.prices.sheet.refreshSyncedTitle'
                                : 'billingPage.prices.sheet.importTitle',
                            )
                          : t('billingPage.prices.sheet.editTitle')}
                </SheetTitle>
                {sheetMode.type === 'model-price-create' ||
                sheetMode.type === 'model-price-edit' ||
                sheetMode.type === 'model-price-import' ? (
                  <SheetDescription>
                    {sheetMode.type === 'model-price-create'
                      ? t('billingPage.prices.sheet.createDescription')
                      : sheetMode.type === 'model-price-import'
                        ? t(
                            sheetMode.intent === 'refresh-synced'
                              ? 'billingPage.prices.sheet.refreshSyncedDescription'
                              : 'billingPage.prices.sheet.importDescription',
                          )
                        : t('billingPage.prices.sheet.editDescription')}
                  </SheetDescription>
                ) : (
                  <SheetDescription>
                    {sheetMode.type === 'charge-detail'
                      ? t('billingPage.chargeDetail.description')
                      : t('billingPage.balanceDetail.description')}
                  </SheetDescription>
                )}
              </DrawerScaffoldHeader>
              {priceTarget && targetRules.length > 0 ? (
                <div className="border-b px-5 py-3">
                  <CompactField label={t('providersPage.acp.rule')}>
                    <Select
                      value={targetRule?.id ?? 'new'}
                      disabled={workbench.mutating}
                      onValueChange={(id) => setTargetRuleId(id === 'new' ? '' : id)}
                    >
                      <SelectTrigger aria-label={t('providersPage.acp.rule')}>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {targetRules.map((rule) => (
                          <SelectItem key={rule.id} value={rule.id}>
                            {formatServiceTier(rule.serviceTier, t)} ·{' '}
                            {formatContextBand(rule.minInputTokens, t)}
                            {!rule.enabled && ` · ${t('billingPage.common.disabled')}`}
                          </SelectItem>
                        ))}
                        <SelectItem value="new">
                          {t('billingPage.prices.actions.create')}
                        </SelectItem>
                      </SelectContent>
                    </Select>
                  </CompactField>
                </div>
              ) : null}
              {sheetMode.type === 'charge-detail' ? (
                <ChargeDetailSheet record={sheetMode.record} users={workbench.users} />
              ) : null}
              {sheetMode.type === 'balance-detail' ? (
                <BalanceDetailSheet record={sheetMode.record} users={workbench.users} />
              ) : null}
              {sheetMode.type === 'model-price-import' ? (
                <ModelPriceImportSheet
                  key={workbench.modelPriceImportSession}
                  candidates={workbench.modelPriceCandidates}
                  candidatesLoading={workbench.modelPriceCandidatesLoading}
                  candidatesFetching={workbench.modelPriceCandidatesFetching}
                  candidatesError={workbench.modelPriceCandidatesError}
                  candidatesIssue={modelPriceCandidatesIssue}
                  existingPrices={workbench.modelPrices}
                  schemaVersion={workbench.modelPriceSchemaVersion}
                  tierSource={workbench.billingSettings?.serviceTierSource ?? null}
                  entryIntent={sheetMode.intent}
                  serverEnabled={workbench.modelPriceImportServerEnabled}
                  supportsInline={workbench.catalogJson}
                  supportsCachePolicy={workbench.importCachePrices}
                  preferenceScope={workbench.modelPriceImportPreferenceScope}
                  initialOverwriteMode={sheetMode.initialOverwriteMode}
                  initialTargetFilter={sheetMode.initialTargetFilter}
                  mutating={workbench.mutating}
                  onCancel={closeSheet}
                  onApplyingChange={setModelPriceImportApplying}
                  onRetryCandidates={() => {
                    void workbench.refreshModelPriceCandidates()
                  }}
                  onPreview={workbench.previewModelPriceImport}
                  onApplyServer={workbench.applyModelPriceImport}
                  onApplyCompatibility={async (
                    items: ModelPriceImportApplyItem[],
                    onProgress: (progress: ModelPriceImportProgress) => void,
                  ) => {
                    const operationId = `compatibility:${Date.now()}`
                    const rows: ModelPriceImportApplyResult['rows'] = []

                    for (const [index, item] of items.entries()) {
                      onProgress({
                        completed: index,
                        total: items.length,
                        currentModel: item.input.model,
                      })
                      try {
                        let resourceId: string | null = item.resource?.id ?? null
                        if (item.mode === 'create') {
                          resourceId = await workbench.createModelPrice(item.input)
                        } else if (item.resource) {
                          resourceId = await workbench.updateModelPrice({
                            resource: item.resource,
                            input: item.input,
                          })
                        } else {
                          throw new Error(
                            t('billingPage.prices.import.validation.existingRuleMissing'),
                          )
                        }

                        rows.push({
                          key: item.key,
                          provider: item.input.provider,
                          model: item.input.model,
                          action: item.action,
                          status:
                            item.action === 'create'
                              ? 'created'
                              : item.action === 'overwrite'
                                ? 'overwritten'
                                : 'updated',
                          resourceId,
                          errorCode: null,
                          errorMessage: null,
                        })
                      } catch (legacyError) {
                        rows.push({
                          key: item.key,
                          provider: item.input.provider,
                          model: item.input.model,
                          action: item.action,
                          status: 'failed',
                          resourceId: item.resource?.id ?? null,
                          errorCode: null,
                          errorMessage:
                            legacyError instanceof Error
                              ? legacyError.message
                              : t('billingPage.toast.actionFailed'),
                        })
                      }
                      onProgress({
                        completed: index + 1,
                        total: items.length,
                        currentModel: item.input.model,
                      })
                    }

                    await workbench.refreshModelPrices().catch(() => undefined)
                    const successful = rows.filter((row) => row.status !== 'failed')
                    const failed = rows.length - successful.length
                    return {
                      operationId,
                      previewId: 'compatibility',
                      status:
                        failed === 0 ? 'applied' : successful.length > 0 ? 'partial' : 'failed',
                      atomic: false,
                      appliedAt: new Date().toISOString(),
                      summary: {
                        total: rows.length,
                        creates: rows.filter((row) => row.status === 'created').length,
                        updatesSync: rows.filter((row) => row.status === 'updated').length,
                        overwrites: rows.filter((row) => row.status === 'overwritten').length,
                        skips: 0,
                        reviews: 0,
                        conflicts: 0,
                        failed,
                      },
                      rows,
                      raw: { mode: 'compatibility' },
                    }
                  }}
                />
              ) : null}
              {sheetMode.type === 'model-price-create' || sheetMode.type === 'model-price-edit' ? (
                <ModelPriceSheet
                  key={priceTarget ? (targetRule?.id ?? 'new') : undefined}
                  target={priceTarget}
                  mode={
                    sheetMode.type === 'model-price-create'
                      ? { type: 'create' }
                      : { type: 'edit', resource: sheetMode.resource }
                  }
                  candidates={workbench.modelPriceCandidates}
                  candidatesLoading={workbench.modelPriceCandidatesLoading}
                  candidatesFetching={workbench.modelPriceCandidatesFetching}
                  candidatesError={workbench.modelPriceCandidatesError}
                  candidatesIssue={modelPriceCandidatesIssue}
                  schemaVersion={workbench.modelPriceSchemaVersion}
                  tierSource={workbench.billingSettings?.serviceTierSource ?? null}
                  advancedPricing={workbench.advancedPricing}
                  mutating={workbench.mutating}
                  onCancel={closeSheet}
                  onRetryCandidates={() => {
                    void workbench.refreshModelPriceCandidates()
                  }}
                  onSubmit={async (inputs) => {
                    if (sheetMode.type === 'model-price-create') {
                      await workbench.createModelPrices(inputs)
                      toast.success(t('billingPage.toast.pricesCreated', { count: inputs.length }))
                    } else {
                      const [input] = inputs
                      if (!input) return
                      await workbench.updateModelPrice({ resource: sheetMode.resource, input })
                      toast.success(t('billingPage.toast.priceUpdated'))
                      closeSheet()
                    }
                  }}
                  onSubmitted={sheetMode.type === 'model-price-create' ? closeSheet : undefined}
                />
              ) : null}
            </>
          ) : null}
        </DrawerScaffoldContent>
      </Sheet>

      <AlertDialog
        open={Boolean(pendingDelete)}
        onOpenChange={(open) => !open && setPendingDelete(null)}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>{t('billingPage.prices.delete.title')}</AlertDialogTitle>
            <AlertDialogDescription>
              {t('billingPage.prices.delete.description', {
                model: pendingDelete ? formatModelPriceIdentity(pendingDelete.resource, t) : '',
              })}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={workbench.mutating}>
              {t('common.cancel')}
            </AlertDialogCancel>
            <AlertDialogAction
              className="bg-destructive hover:bg-destructive/90 focus-visible:ring-destructive/20 text-white"
              disabled={workbench.mutating}
              onClick={(event) => {
                event.preventDefault()
                if (!pendingDelete) return

                void workbench
                  .deleteModelPrice(pendingDelete.resource)
                  .then(() => {
                    toast.success(t('billingPage.toast.deleted'))
                    setPendingDelete(null)
                  })
                  .catch(showMutationError)
              }}
            >
              {workbench.mutating ? (
                <Loader2 className="size-4 animate-spin" aria-hidden="true" />
              ) : null}
              {t('billingPage.common.delete')}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </section>
  )
}
