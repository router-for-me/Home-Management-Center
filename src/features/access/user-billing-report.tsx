import { useRef, useState } from 'react'

import { BarChart3, RefreshCcw, WalletCards } from 'lucide-react'
import { useTranslation } from 'react-i18next'

import { DateTimeRangePicker } from '@/components/shared/date-time-range-picker'
import { TableEmptyState } from '@/components/shared/empty-state'
import { useSecondaryColumns } from '@/components/shared/table-columns'
import { TablePaginationStatus, tableHeaderClassName } from '@/components/shared/table-surface'
import { TableSpacerRow, useVirtualTableRows } from '@/components/shared/virtual-table-rows'
import { Button } from '@/components/ui/button'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Skeleton } from '@/components/ui/skeleton'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { usePersistentPagination } from '@/hooks/use-persistent-pagination'
import type { UserBillingFilters, UserBillingPagination } from '@/lib/api/user/billing'
import { formatCreditAmount, formatDetailedCreditAmount } from '@/lib/billing/amount-format'
import { createLocalDateRange } from '@/lib/billing/date-range'
import { formatCharge, usageMetrics } from '@/lib/billing/metering'
import { uiPreferenceKeys } from '@/lib/ui-preferences'

import { useUserBillingReport } from './use-user-billing-report'

const pageSizes = [20, 50, 100] as const
const defaultPagination: UserBillingPagination = { limit: 20, offset: 0 }

type DateRangePreset = 'today' | '7d' | '30d' | 'custom'

function createDateRange(days: number): UserBillingFilters {
  return createLocalDateRange(days)
}

function formatDateTime(value: string | null | undefined, fallback: string) {
  if (!value) return fallback
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return fallback

  return new Intl.DateTimeFormat(undefined, {
    dateStyle: 'medium',
    timeStyle: 'short',
  }).format(date)
}

function formatNumber(value: number) {
  return new Intl.NumberFormat(undefined, { maximumFractionDigits: 0 }).format(value)
}

function MetricTile({
  label,
  value,
  standard,
  debit,
}: {
  label: string
  value: number | null
  standard?: number | null
  debit?: number | null
}) {
  const { t } = useTranslation()
  const amount = (n: number | null | undefined) =>
    n == null ? t('emptyValue.notRecorded') : formatDetailedCreditAmount(n)
  return (
    <div className="min-w-0 rounded-md border px-3 py-3 wrap-anywhere">
      <p className="text-muted-foreground text-xs">{label}</p>
      <p className="mt-2 text-sm font-semibold tabular-nums">{amount(value)}</p>
      {standard !== undefined && (
        <p className="text-muted-foreground text-meta mt-1 tabular-nums">
          {t('billingPage.metering.standard')} {amount(standard)}
        </p>
      )}
      {(standard !== undefined || debit != null) && (
        <p className="text-muted-foreground text-meta mt-1 tabular-nums">
          {t('billingPage.metering.debited')} {amount(debit)}
        </p>
      )}
    </div>
  )
}

function ErrorNotice({ message }: { message: string }) {
  return (
    <div className="border-destructive/30 bg-destructive/10 text-destructive rounded-md border px-3 py-2 text-sm">
      {message}
    </div>
  )
}

function PaginationBar({
  pagination,
  total,
  disabled,
  onChange,
}: {
  pagination: UserBillingPagination
  total: number
  disabled: boolean
  onChange: (pagination: UserBillingPagination) => void
}) {
  const { t } = useTranslation()
  const start = total === 0 ? 0 : pagination.offset + 1
  const end = Math.min(total, pagination.offset + pagination.limit)

  return (
    <div className="flex flex-col gap-3 border-t px-4 py-3 md:flex-row md:items-center md:justify-between">
      <TablePaginationStatus
        text={t('userWorkspace.billing.pagination.range', { start, end, total })}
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
            aria-label={t('userWorkspace.billing.pagination.pageSize')}
          >
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {pageSizes.map((size) => (
              <SelectItem key={size} value={String(size)}>
                {t('userWorkspace.billing.pagination.rows', { count: size })}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        <Button
          variant="outline"
          size="md"
          disabled={disabled || pagination.offset === 0}
          onClick={() =>
            onChange({ ...pagination, offset: Math.max(0, pagination.offset - pagination.limit) })
          }
        >
          {t('userWorkspace.billing.pagination.previous')}
        </Button>
        <Button
          variant="outline"
          size="md"
          disabled={disabled || pagination.offset + pagination.limit >= total}
          onClick={() => onChange({ ...pagination, offset: pagination.offset + pagination.limit })}
        >
          {t('userWorkspace.billing.pagination.next')}
        </Button>
      </div>
    </div>
  )
}

export function UserBillingReport() {
  const { t } = useTranslation()
  const [preset, setPreset] = useState<DateRangePreset>('30d')
  const [filters, setFilters] = useState<UserBillingFilters>(() => createDateRange(29))
  const [pagination, setPagination] = usePersistentPagination(
    uiPreferenceKeys.userBillingPageSize,
    defaultPagination,
    pageSizes,
  )
  const report = useUserBillingReport(filters, pagination)
  const usage = report.overview && usageMetrics(report.overview)
  const showSecondary = useSecondaryColumns()
  const scrollRef = useRef<HTMLDivElement>(null)
  const rows = useVirtualTableRows({
    scrollRef,
    rowCount: report.charges.length,
    estimatedRowHeight: showSecondary ? 72 : 134,
    resetKey: JSON.stringify([filters, pagination, showSecondary]),
  })
  const columns = showSecondary ? 5 : 2

  const updateFilters = (patch: Partial<UserBillingFilters>) => {
    setFilters((current) => ({ ...current, ...patch }))
    setPagination((current) => ({ ...current, offset: 0 }))
  }

  const handlePresetChange = (nextPreset: DateRangePreset) => {
    setPreset(nextPreset)
    if (nextPreset === 'today') updateFilters(createDateRange(0))
    if (nextPreset === '7d') updateFilters(createDateRange(6))
    if (nextPreset === '30d') updateFilters(createDateRange(29))
  }

  return (
    <div className="bg-card overflow-hidden rounded-lg border shadow-sm">
      <div className="flex flex-col gap-3 border-b p-4 md:flex-row md:items-start md:justify-between">
        <div className="flex items-start gap-3">
          <span className="bg-primary/10 text-primary flex size-9 shrink-0 items-center justify-center rounded-md">
            <WalletCards className="size-4" aria-hidden="true" />
          </span>
          <div className="min-w-0">
            <h2 className="text-sm font-semibold">{t('userWorkspace.billing.title')}</h2>
            <p className="text-muted-foreground mt-1 text-sm leading-6">
              {t('userWorkspace.billing.description')}
            </p>
          </div>
        </div>
        <Button
          variant="outline"
          disabled={report.overviewFetching || report.chargesFetching}
          onClick={() => {
            void report.refreshOverview()
            void report.refreshCharges()
          }}
        >
          <RefreshCcw
            className={
              report.overviewFetching || report.chargesFetching ? 'size-4 animate-spin' : 'size-4'
            }
            aria-hidden="true"
          />
          {t('userWorkspace.billing.actions.refresh')}
        </Button>
      </div>

      <div className="border-b p-4">
        <DateTimeRangePicker
          precision="date"
          size="lg"
          className="sm:w-44"
          from={filters.from}
          to={filters.to}
          preset={preset}
          presets={[
            { value: 'today', label: t('userWorkspace.billing.filters.today') },
            { value: '7d', label: t('userWorkspace.billing.filters.last7d') },
            { value: '30d', label: t('userWorkspace.billing.filters.last30d') },
          ]}
          onPresetChange={handlePresetChange}
          onChange={(range) => {
            setPreset('custom')
            updateFilters(range)
          }}
        />
      </div>

      <div className="grid gap-4 p-4">
        {report.overviewLoading ? (
          <Skeleton className="h-24 rounded-md" />
        ) : report.overviewError ? (
          <ErrorNotice message={report.overviewError} />
        ) : report.overview ? (
          <>
            <div className="grid gap-3 md:grid-cols-3">
              <MetricTile
                label={t('userWorkspace.billing.metrics.currentBalance')}
                value={report.overview.currentBalance}
              />
              <MetricTile
                label={t(
                  report.overview.todayUsage == null
                    ? 'userWorkspace.billing.metrics.todaySpend'
                    : 'billingPage.metering.today',
                )}
                value={report.overview.todayUsage ?? report.overview.todaySpend}
                standard={
                  report.overview.todayUsage == null ? undefined : report.overview.todaySpend
                }
                debit={report.overview.todayDebited}
              />
              <MetricTile
                label={t(
                  report.overview.monthUsage == null
                    ? 'userWorkspace.billing.metrics.monthSpend'
                    : 'billingPage.metering.month',
                )}
                value={report.overview.monthUsage ?? report.overview.monthSpend}
                standard={
                  report.overview.monthUsage == null ? undefined : report.overview.monthSpend
                }
                debit={report.overview.monthDebited}
              />
            </div>
            {usage && (
              <section aria-labelledby="metered-usage-title">
                <h3 id="metered-usage-title" className="text-label">
                  {t('billingPage.metering.range')}
                </h3>
                <p className="text-muted-foreground text-meta mt-1">
                  {t('billingPage.metering.breakdownHint')}
                </p>
                <dl className="mt-2 grid grid-cols-2 gap-3 sm:grid-cols-4">
                  {usage.map(([field, value]) => (
                    <div key={field} className="min-w-0 border-t pt-2">
                      <dt className="text-meta text-muted-foreground">
                        {t(`billingPage.metering.${field}`)}
                      </dt>
                      <dd className="text-label mt-1 wrap-anywhere tabular-nums">
                        {value == null
                          ? t('emptyValue.notRecorded')
                          : formatDetailedCreditAmount(value)}
                      </dd>
                    </div>
                  ))}
                </dl>
              </section>
            )}
            <div className="rounded-md border p-3">
              <div className="flex items-center justify-between gap-3">
                <h3 className="text-sm font-semibold">
                  {t('userWorkspace.billing.topModels.title')}
                </h3>
                <BarChart3 className="text-muted-foreground size-4" aria-hidden="true" />
              </div>
              {report.overview.topModels.length === 0 ? (
                <TableEmptyState
                  compact
                  kind="empty"
                  className="m-0 mt-3 min-h-24"
                  title={t('userWorkspace.billing.topModels.empty')}
                />
              ) : (
                <div className="mt-3 grid gap-2">
                  {report.overview.topModels.slice(0, 5).map((item) => (
                    <div
                      key={item.id}
                      className="grid grid-cols-[minmax(0,1fr)_auto_auto] items-center gap-3 text-sm"
                    >
                      <span className="truncate font-mono text-xs">{item.label}</span>
                      <span className="text-muted-foreground tabular-nums">
                        {t('userWorkspace.billing.topModels.requests', {
                          count: formatNumber(item.requestCount),
                        })}
                      </span>
                      <span className="font-medium tabular-nums">
                        {formatCreditAmount(item.amount)}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </>
        ) : (
          <TableEmptyState
            kind="empty"
            className="m-0 border-0"
            title={t('userWorkspace.billing.empty')}
          />
        )}
      </div>

      <div className="border-t">
        <div className="px-4 py-3">
          <h3 className="text-sm font-semibold">{t('userWorkspace.billing.records.title')}</h3>
        </div>
        {report.chargesLoading ? (
          <div className="grid gap-2 p-4">
            {Array.from({ length: 4 }).map((_, index) => (
              <Skeleton key={index} className="h-10 w-full" />
            ))}
          </div>
        ) : report.chargesError ? (
          <div className="p-4">
            <ErrorNotice message={report.chargesError} />
          </div>
        ) : report.charges.length === 0 ? (
          <TableEmptyState kind="empty" title={t('userWorkspace.billing.records.empty')} />
        ) : (
          <Table
            containerRef={scrollRef}
            containerClassName="max-h-[60dvh] overflow-y-auto"
            className={showSecondary ? 'min-w-[850px] table-fixed' : 'table-fixed'}
          >
            <colgroup>
              <col className={showSecondary ? 'w-64' : undefined} />
              {showSecondary && (
                <>
                  <col className="w-44" />
                  <col className="w-36" />
                </>
              )}
              <col className={showSecondary ? 'w-48' : 'w-[44%]'} />
              {showSecondary && <col className="w-36" />}
            </colgroup>
            <TableHeader className={tableHeaderClassName}>
              <TableRow variant="static">
                <TableHead>{t('userWorkspace.billing.records.columns.model')}</TableHead>
                {showSecondary && (
                  <>
                    <TableHead>{t('userWorkspace.billing.records.columns.time')}</TableHead>
                    <TableHead>{t('billingPage.metering.tokens')}</TableHead>
                  </>
                )}
                <TableHead className="whitespace-normal">
                  {t('billingPage.metering.value')}
                </TableHead>
                {showSecondary && (
                  <TableHead className="whitespace-normal">
                    {t('userWorkspace.billing.records.columns.balanceAfter')}
                  </TableHead>
                )}
              </TableRow>
            </TableHeader>
            <TableBody>
              <TableSpacerRow height={rows.paddingTop} colSpan={columns} />
              {rows.items.map(({ index }) => {
                const record = report.charges[index]
                const time = formatDateTime(
                  record.createdAt,
                  t('userWorkspace.summary.notAvailable'),
                )
                const charge = formatCharge(record, t)
                const balance =
                  record.balanceAfter == null
                    ? t('emptyValue.notRecorded')
                    : formatCreditAmount(record.balanceAfter)
                const tokens = (
                  <div className="text-meta whitespace-normal tabular-nums">
                    <div>
                      {t('userWorkspace.billing.records.columns.input')}{' '}
                      {formatNumber(record.inputTokens)}
                    </div>
                    <div>
                      {t('userWorkspace.billing.records.columns.output')}{' '}
                      {formatNumber(record.outputTokens)}
                    </div>
                  </div>
                )
                return (
                  <TableRow
                    key={record.id}
                    variant="resource"
                    ref={rows.measureRow}
                    data-index={index}
                  >
                    <TableCell className="wrap-anywhere whitespace-normal">
                      <div className="text-code">
                        {record.model || t('userWorkspace.summary.notAvailable')}
                      </div>
                      <div className="text-meta text-muted-foreground">
                        {[record.provider, charge.key, charge.scope].filter(Boolean).join(' · ')}
                      </div>
                      {!showSecondary && (
                        <div className="text-muted-foreground text-meta mt-1">
                          {time}
                          {tokens}
                        </div>
                      )}
                    </TableCell>
                    {showSecondary && (
                      <>
                        <TableCell className="whitespace-normal">{time}</TableCell>
                        <TableCell>{tokens}</TableCell>
                      </>
                    )}
                    <TableCell className="wrap-anywhere whitespace-normal tabular-nums">
                      <div className="font-medium">{charge.value}</div>
                      <div className="text-meta text-muted-foreground">
                        {t('billingPage.metering.debited')} {charge.debit}
                      </div>
                      {!showSecondary && (
                        <div className="text-meta text-muted-foreground mt-1">
                          {t('userWorkspace.billing.records.columns.balanceAfter')} {balance}
                        </div>
                      )}
                    </TableCell>
                    {showSecondary && (
                      <TableCell className="wrap-anywhere whitespace-normal tabular-nums">
                        {balance}
                      </TableCell>
                    )}
                  </TableRow>
                )
              })}
              <TableSpacerRow height={rows.paddingBottom} colSpan={columns} />
            </TableBody>
          </Table>
        )}
        {report.chargesTotal > 0 ? (
          <PaginationBar
            pagination={pagination}
            total={report.chargesTotal}
            disabled={report.chargesFetching}
            onChange={setPagination}
          />
        ) : null}
      </div>
    </div>
  )
}
