import { useEffect, useMemo, useRef, useState } from 'react'

import {
  AlertTriangle,
  CheckCircle2,
  Download,
  Eye,
  FileJson,
  Loader2,
  Plus,
  RefreshCw,
  Search,
  ShieldCheck,
  TimerReset,
  Trash2,
} from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { toast } from 'sonner'

import { TableEmptyState } from '@/components/shared/empty-state'
import { filterRowClassName } from '@/components/shared/form-layout'
import { OverflowTooltipText } from '@/components/shared/overflow-tooltip-text'
import { ProviderLogo } from '@/components/shared/provider-logo'
import { RowActions } from '@/components/shared/row-actions'
import { useSecondaryColumns } from '@/components/shared/table-columns'
import {
  ContainedTable,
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
import { Button, buttonVariants } from '@/components/ui/button'
import { Checkbox } from '@/components/ui/checkbox'
import { controlSizeClassNames } from '@/components/ui/control-size'
import { Input } from '@/components/ui/input'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from '@/components/ui/sheet'
import { Skeleton } from '@/components/ui/skeleton'
import { TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip'
import { getCredentialInFlightId } from '@/features/credentials/credential-concurrency'
import {
  type CreateCredentialMode,
  CreateCredentialSheet,
} from '@/features/credentials/credential-create-sheet'
import {
  CredentialDetailDrawer,
  type CredentialDrawerTab,
} from '@/features/credentials/credential-detail-drawer'
import {
  getCredentialDisplayName,
  getCredentialProviderLabel,
} from '@/features/credentials/credential-display'
import {
  filterCredentialResources,
  hasCredentialFilters,
  isCredentialWebsocketEnabled,
} from '@/features/credentials/credential-filters'
import {
  type CredentialInFlightAvailability,
  CredentialInFlightCell,
} from '@/features/credentials/credential-in-flight-cell'
import {
  CoolingCell,
  CredentialEnabledCell,
  type InlineMetadataSave,
  WebsocketsCell,
} from '@/features/credentials/credential-inline-cells'
import { findCredentialRouteResource } from '@/features/credentials/credential-route'
import {
  useCredentialModels,
  useCredentialWorkbench,
} from '@/features/credentials/use-credential-workbench'
import { CredentialQuotaSummary } from '@/features/upstream/credential-quota-summary'
import { type UpstreamAccountsStats } from '@/features/upstream/summary-cards'
import {
  type UpstreamQuotaEntry,
  countUpstreamQuotaAttentionResources,
  findUpstreamQuotaEntry,
  getCredentialQuotaId,
  resolveCredentialQuotaAction,
  resolveUpstreamQuotaCellState,
} from '@/features/upstream/upstream-quota-model'
import { upstreamQuotaListLimit } from '@/features/upstream/use-upstream-quota'
import { toManagementApiError } from '@/lib/api/management/client'
import { type RefreshTarget, refreshSelector } from '@/lib/api/management/credential-actions'
import {
  type CredentialFilters,
  type CredentialInFlightSummary,
  type CredentialMetadataPatch,
  type CredentialResource,
  type CredentialStatusFilter,
  getCredentialCooldownId,
  matchesCredentialBackendError,
  mergeCredentialConcurrencySummary,
} from '@/lib/api/management/credentials'
import { operationErrorKey } from '@/lib/api/management/operation'
import { downloadBlob } from '@/lib/download'
import { cn } from '@/lib/utils'
import { useConsoleUiStore } from '@/stores/ui-store'

import {
  type CredentialUploadItem,
  classifyCredentialUploadError,
  createCredentialUploadItem,
  isCredentialUploadRetryable,
  validateCredentialUploadFile,
} from './credential-upload'
import { ModelDiagnosticsDialog } from './model-diagnostics'
import { RefreshDialog } from './refresh-dialog'
import { useCredentialOAuth } from './use-credential-oauth'

type PendingCredentialConfirmation =
  | { type: 'delete'; resource: CredentialResource }
  | { type: 'download'; resource: CredentialResource }
  | { type: 'bulkDelete'; resources: CredentialResource[] }

const MAX_CONCURRENT_CREDENTIAL_UPLOADS = 3
const EMPTY_QUOTA_COLLECTING_IDS = new Set<string>()
const EMPTY_QUOTA_MAP = new Map<string, UpstreamQuotaEntry>()
const EMPTY_CREDENTIAL_RESOURCES: CredentialResource[] = []

function CredentialDisconnectedState() {
  const { t } = useTranslation()
  const openConnectionDialog = useConsoleUiStore((state) => state.openConnectionDialog)

  return (
    <section className="mx-auto grid w-full max-w-5xl gap-4">
      <div className="bg-card rounded-lg border p-6 shadow-sm">
        <div className="flex flex-col gap-5 md:flex-row md:items-start md:justify-between">
          <div className="flex min-w-0 gap-4">
            <div className="bg-primary/10 text-primary flex size-11 shrink-0 items-center justify-center rounded-md">
              <ShieldCheck className="size-5" aria-hidden="true" />
            </div>
            <div className="min-w-0">
              <h1 className="text-xl font-semibold tracking-normal">
                {t('credentialsPage.disconnected.title')}
              </h1>
              <p className="text-muted-foreground mt-2 max-w-2xl text-sm leading-6">
                {t('credentialsPage.disconnected.description')}
              </p>
            </div>
          </div>
          <Button className="md:shrink-0" onClick={openConnectionDialog}>
            <ShieldCheck className="size-4" aria-hidden="true" />
            {t('credentialsPage.disconnected.action')}
          </Button>
        </div>
      </div>
    </section>
  )
}

function CredentialLoadingState() {
  return (
    <div className="grid gap-4 xl:grid-cols-[260px_minmax(0,1fr)]">
      <Skeleton className="h-[560px] rounded-lg" />
      <Skeleton className="h-[560px] rounded-lg" />
    </div>
  )
}

function CredentialErrorState({
  errorMessage,
  onRetry,
}: {
  errorMessage: string | null
  onRetry: () => void
}) {
  const { t } = useTranslation()

  return (
    <section className="mx-auto grid w-full max-w-5xl gap-4">
      <div className="bg-card rounded-lg border p-6 shadow-sm">
        <div className="flex flex-col gap-5 md:flex-row md:items-start md:justify-between">
          <div className="flex min-w-0 gap-4">
            <div className="border-destructive/30 bg-destructive/10 text-destructive flex size-11 shrink-0 items-center justify-center rounded-md border">
              <AlertTriangle className="size-5" aria-hidden="true" />
            </div>
            <div className="min-w-0">
              <h1 className="text-xl font-semibold tracking-normal">
                {t('credentialsPage.error.title')}
              </h1>
              <p className="text-muted-foreground mt-2 max-w-2xl text-sm leading-6">
                {errorMessage ?? t('credentialsPage.error.description')}
              </p>
            </div>
          </div>
          <Button variant="outline" className="md:shrink-0" onClick={onRetry}>
            <RefreshCw className="size-4" aria-hidden="true" />
            {t('credentialsPage.error.retry')}
          </Button>
        </div>
      </div>
    </section>
  )
}

function CredentialQuickFilter({
  checked,
  label,
  onCheckedChange,
}: {
  checked: boolean
  label: string
  onCheckedChange: (checked: boolean) => void
}) {
  return (
    <label
      className={cn(
        'control-bordered border-input bg-background dark:bg-input/30 flex w-full min-w-0 cursor-pointer items-center border shadow-xs sm:w-auto sm:max-w-[min(18rem,100%)] sm:shrink-0',
        controlSizeClassNames.xl,
      )}
    >
      <Checkbox
        checked={checked}
        aria-label={label}
        onCheckedChange={(value) => onCheckedChange(value === true)}
      />
      <OverflowTooltipText
        value={label}
        overflowClassName="cursor-pointer"
        tooltipClassName={credentialCellTooltipClassName}
      />
    </label>
  )
}

export function AccountsToolbar({
  resources,
  scope,
  onScopeChange,
  search,
  statusFilter,
  providerFilter,
  quotaAvailable,
  attentionOnly,
  websocketOnly,
  filteredCount,
  onSearchChange,
  onStatusFilterChange,
  onProviderFilterChange,
  onAttentionOnlyChange,
  onWebsocketOnlyChange,
  onClearFilters,
}: {
  resources: CredentialResource[]
  scope?: CredentialFilters
  onScopeChange?: (scope: CredentialFilters) => void
  search: string
  statusFilter: CredentialStatusFilter
  providerFilter: string
  quotaAvailable: boolean
  attentionOnly: boolean
  websocketOnly: boolean
  filteredCount: number
  onSearchChange: (search: string) => void
  onStatusFilterChange: (filter: CredentialStatusFilter) => void
  onProviderFilterChange: (provider: string) => void
  onAttentionOnlyChange: (attentionOnly: boolean) => void
  onWebsocketOnlyChange: (websocketOnly: boolean) => void
  onClearFilters: () => void
}) {
  const { i18n, t } = useTranslation()
  const providerCollator = new Intl.Collator(i18n.resolvedLanguage, {
    sensitivity: 'base',
    usage: 'sort',
  })
  const providers = Array.from(new Set(resources.map((resource) => resource.provider)))
    .map((provider) => ({
      id: provider,
      label: getCredentialProviderLabel(t, provider),
    }))
    .sort((left, right) => providerCollator.compare(left.label, right.label))
  const statusFilters: CredentialStatusFilter[] = ['all', 'active', 'disabled', 'unavailable']
  if (scope) statusFilters.push('pending', 'refreshing', 'error', 'unknown')
  const owners = new Map(
    resources.flatMap((r) => (r.userId ? [[r.userId, r.username] as const] : [])),
  )
  const exits = new Map(
    resources.flatMap((r) =>
      r.effectiveProxyId ? [[r.effectiveProxyId, r.proxyName] as const] : [],
    ),
  )
  // Keep a now-empty filter visible after the last matching row moves or is deleted.
  if (scope?.userId && !owners.has(scope.userId)) owners.set(scope.userId, null)
  if (scope?.proxyId && !exits.has(scope.proxyId)) exits.set(scope.proxyId, null)
  const hasActiveFilters = hasCredentialFilters({
    scope,
    search,
    statusFilter,
    providerFilter,
    quotaAvailable,
    attentionOnly,
    websocketOnly,
  })

  return (
    <TooltipProvider delayDuration={120}>
      <div
        className={cn(filterRowClassName, 'border-b px-4 py-3 sm:flex-wrap')}
        role="group"
        aria-label={t('credentialsPage.filters.quickFilters')}
      >
        <div className="relative w-full min-w-0 sm:max-w-80 sm:min-w-[min(13rem,100%)] sm:flex-1">
          <Search
            className="text-muted-foreground pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2"
            aria-hidden="true"
          />
          <Input
            type="search"
            size="xl"
            className="pl-9"
            value={search}
            onChange={(event) => onSearchChange(event.target.value)}
            placeholder={t('credentialsPage.list.filterPlaceholder')}
            aria-label={t('credentialsPage.list.filterPlaceholder')}
          />
        </div>
        <Select
          value={statusFilter}
          onValueChange={(value) => onStatusFilterChange(value as CredentialStatusFilter)}
        >
          <SelectTrigger
            size="xl"
            className="w-full max-w-full sm:w-40"
            aria-label={t('credentialsPage.filters.status')}
          >
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {statusFilters.map((filter) => (
              <SelectItem key={filter} value={filter}>
                {t(
                  ['pending', 'refreshing', 'error', 'unknown'].includes(filter)
                    ? `privateStatus.${filter}`
                    : `credentialsPage.statusFilters.${filter}`,
                )}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>

        <Select value={providerFilter} onValueChange={onProviderFilterChange}>
          <SelectTrigger
            size="xl"
            className="w-full max-w-full sm:w-52"
            aria-label={t('credentialsPage.filters.provider')}
          >
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">{t('credentialsPage.filters.allProviders')}</SelectItem>
            {providers.map((provider) => (
              <SelectItem key={provider.id} value={provider.id}>
                {provider.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>

        {scope && onScopeChange && (
          <>
            <Select
              value={scope.ownership ?? 'all'}
              onValueChange={(value) =>
                onScopeChange({
                  ...scope,
                  ownership: value === 'private' || value === 'public' ? value : undefined,
                  userId: value === 'public' ? undefined : scope.userId,
                })
              }
            >
              <SelectTrigger size="xl" className="w-full sm:w-40" aria-label={t('ownership.kind')}>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {['all', 'public', 'private'].map((value) => (
                  <SelectItem key={value} value={value}>
                    {t(`ownership.${value}`)}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Select
              value={String(scope.userId ?? 'all')}
              onValueChange={(value) =>
                onScopeChange({
                  ...scope,
                  userId: value === 'all' ? undefined : Number(value),
                  ownership: value === 'all' ? scope.ownership : 'private',
                })
              }
            >
              <SelectTrigger size="xl" className="w-full sm:w-48" aria-label={t('ownership.owner')}>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">{t('ownership.allUsers')}</SelectItem>
                {Array.from(owners, ([id, name]) => (
                  <SelectItem key={id} value={String(id)}>
                    {name} #{id}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Select
              value={scope.proxyId ?? 'all'}
              onValueChange={(value) =>
                onScopeChange({ ...scope, proxyId: value === 'all' ? undefined : value })
              }
            >
              <SelectTrigger
                size="xl"
                className="w-full sm:w-48"
                aria-label={t('assignment.proxy')}
              >
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">{t('assignment.all')}</SelectItem>
                {Array.from(exits, ([id, name]) => (
                  <SelectItem key={id} value={id}>
                    {name ? name + ' · ' + id : id}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </>
        )}
        {quotaAvailable ? (
          <CredentialQuickFilter
            checked={attentionOnly}
            label={t('upstreamPage.quotaChips.attention')}
            onCheckedChange={onAttentionOnlyChange}
          />
        ) : null}
        <CredentialQuickFilter
          checked={websocketOnly}
          label={t('upstreamPage.quotaChips.ws')}
          onCheckedChange={onWebsocketOnlyChange}
        />

        <div className="flex w-full max-w-full min-w-0 items-center justify-between gap-2 sm:ml-auto sm:w-auto sm:shrink-0">
          <p
            className="text-muted-foreground text-meta min-w-0 tabular-nums"
            role="status"
            aria-live="polite"
          >
            {t('credentialsPage.filters.resultCount', {
              visible: filteredCount,
              total: resources.length,
            })}
          </p>
          <Button
            type="button"
            variant="text"
            size="xl"
            disabled={!hasActiveFilters}
            onClick={onClearFilters}
          >
            {t('credentialsPage.filters.clear')}
          </Button>
        </div>
      </div>
    </TooltipProvider>
  )
}

const credentialCellTooltipClassName =
  'max-h-[calc(100dvh-2rem)] max-w-[min(24rem,calc(100vw-2rem))] overflow-y-auto wrap-anywhere whitespace-normal'

function CredentialList({
  resources,
  selectedResourceId,
  selectedResourceIds,
  mutating,
  cooldownResetSupported,
  quotaAvailable,
  quotaLoading,
  quotaReadFailed,
  quotaRecollectAvailable,
  quotaSyncing,
  quotaTruncated,
  quotaMap,
  quotaCollectingIds,
  inFlightByCredentialId,
  inFlightAvailability,
  emptyState,
  onClearFilters,
  onRefreshToken,
  standalone,
  onClearCooldown,
  onCollectQuota,
  onDeleteResource,
  onDownloadResource,
  onOpenDrawer,
  onSaveInline,
  onToggleSelection,
  onToggleAll,
  onToggleStatus,
}: {
  resources: CredentialResource[]
  selectedResourceId: string | null
  selectedResourceIds: Set<string>
  mutating: boolean
  cooldownResetSupported: boolean
  quotaAvailable: boolean
  quotaLoading: boolean
  quotaReadFailed: boolean
  quotaRecollectAvailable: boolean
  quotaSyncing: boolean
  quotaTruncated: boolean
  quotaMap: Map<string, UpstreamQuotaEntry>
  quotaCollectingIds: Set<string>
  inFlightByCredentialId: Map<string, CredentialInFlightSummary>
  inFlightAvailability: CredentialInFlightAvailability
  emptyState: 'empty' | 'filtered-empty'
  onClearFilters: () => void
  onRefreshToken: (target: RefreshTarget) => void
  standalone: boolean
  onClearCooldown: (resource: CredentialResource) => void
  onCollectQuota: (resource: CredentialResource) => void
  onDeleteResource: (resource: CredentialResource) => void
  onDownloadResource: (resource: CredentialResource) => void
  onOpenDrawer: (resource: CredentialResource, tab: CredentialDrawerTab) => void
  onSaveInline: InlineMetadataSave
  onToggleSelection: (resource: CredentialResource) => void
  onToggleAll: () => void
  onToggleStatus: (resource: CredentialResource, disabled: boolean) => void
}) {
  const { t } = useTranslation()
  /*
   * Provider, quota, websockets and priority all live in the detail drawer the
   * eye opens. What cannot move there is which credential a row is and whether it
   * is currently serving traffic, so those two are what a phone keeps.
   */
  const showSecondary = useSecondaryColumns()
  const allSelected =
    resources.length > 0 && resources.every((resource) => selectedResourceIds.has(resource.id))
  const partiallySelected =
    !allSelected && resources.some((resource) => selectedResourceIds.has(resource.id))
  const scrollRef = useRef<HTMLDivElement>(null)
  const rows = useVirtualTableRows({
    rowCount: resources.length,
    scrollRef,
    estimatedRowHeight: 86,
    resetKey: resources[0]?.id,
  })
  const colSpan = showSecondary ? 10 : 3

  if (resources.length === 0) {
    const filtered = emptyState === 'filtered-empty'
    return (
      <TableEmptyState
        kind={emptyState}
        className="m-0"
        title={t(
          filtered ? 'credentialsPage.list.filteredEmptyTitle' : 'credentialsPage.list.emptyTitle',
        )}
        description={t(
          filtered
            ? 'credentialsPage.list.filteredEmptyDescription'
            : 'credentialsPage.list.emptyDescription',
        )}
        action={
          filtered ? (
            <Button type="button" variant="outline" size="xl" onClick={onClearFilters}>
              {t('credentialsPage.filters.clear')}
            </Button>
          ) : undefined
        }
      />
    )
  }

  return (
    <TooltipProvider delayDuration={120}>
      <ContainedTable
        containerRef={scrollRef}
        containerClassName="credential-quota-table rounded-md border max-sm:-mx-4 max-sm:w-auto max-sm:rounded-none max-sm:border-x-0"
        className="table-fixed sm:min-w-[1480px]"
      >
        {/*
        The identity column is the one given `auto`: in a fixed layout the
        remaining width lands on it, so the table fits any viewport without a
        min-width floor and the cell still truncates. Status keeps a fixed width
        so the two do not split the remainder between them.
      */}
        <colgroup>
          <col className={showSecondary ? 'w-[284px]' : undefined} />
          {showSecondary ? (
            <>
              <col className="w-[144px]" />
              <col className="w-24" />
            </>
          ) : (
            <col className="w-16" />
          )}
          {showSecondary ? (
            <>
              <col className="w-[22rem]" />
              <col className="w-[112px]" />
              <col className="w-[9rem]" />
              <col className="w-[116px]" />
              <col className="w-[6.5rem]" />
              <col className="w-[5.5rem]" />
            </>
          ) : null}
          <col className="table-action-column-3" />
        </colgroup>
        <TableHeader className={stickyTableHeaderClassName}>
          <TableRow variant="static">
            <TableHead className="whitespace-normal">
              <div className="flex min-w-0 items-center gap-3">
                <Checkbox
                  checked={partiallySelected ? 'indeterminate' : allSelected}
                  aria-label={t('credentialsPage.bulk.selectAll')}
                  disabled={mutating}
                  onCheckedChange={onToggleAll}
                />
                {t('credentialsPage.list.credential')}
              </div>
            </TableHead>
            {showSecondary ? (
              <TableHead className="whitespace-normal">
                {t('credentialsPage.list.provider')}
              </TableHead>
            ) : null}
            <TableHead className="max-sm:px-1 max-sm:whitespace-normal">
              {t('credentialsPage.list.enabled')}
            </TableHead>
            {showSecondary ? (
              <>
                <TableHead>{t('credentialsPage.list.quota')}</TableHead>
                <TableHead>{t('credentialsPage.list.inFlight')}</TableHead>
                <TableHead>
                  <Tooltip>
                    <TooltipTrigger asChild>
                      <span className="cursor-pointer" tabIndex={0}>
                        {t('credentialsPage.list.ws')}
                      </span>
                    </TooltipTrigger>
                    <TooltipContent className="max-w-[min(24rem,calc(100vw-2rem))] whitespace-normal">
                      {t('credentialsPage.form.websocketsHint')}
                    </TooltipContent>
                  </Tooltip>
                </TableHead>
                <TableHead className="whitespace-normal">
                  {t('credentialsPage.list.cooling')}
                </TableHead>
                <TableHead>{t('credentialsPage.list.priority')}</TableHead>
                <TableHead>{t('credentialsPage.list.weight')}</TableHead>
              </>
            ) : null}
            <TableHead className="table-sticky-action-head table-action-column-3 text-right">
              <span className={showSecondary ? undefined : 'sr-only'}>
                {t('credentialsPage.list.actions')}
              </span>
            </TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          <TableSpacerRow colSpan={colSpan} height={rows.paddingTop} />
          {rows.items.map((row) => {
            const resource = resources[row.index]
            const displayName = getCredentialDisplayName(resource)
            const providerLabel = getCredentialProviderLabel(t, resource.provider)
            const refreshTarget = refreshSelector(resource, standalone)
            const quotaAction = resolveCredentialQuotaAction({
              resource,
              entry: findUpstreamQuotaEntry(quotaMap, resource),
              available: quotaAvailable && quotaRecollectAvailable,
              collecting: quotaSyncing || quotaCollectingIds.has(getCredentialQuotaId(resource)),
            })
            const quotaBlocked = ['disabled', 'unsupported', 'unavailable'].includes(quotaAction)

            return (
              <TableRow
                key={resource.id}
                ref={rows.measureRow}
                data-index={row.index}
                className={cn('group', resource.id === selectedResourceId ? 'bg-primary/8' : null)}
                variant="resource"
              >
                <TableCell>
                  <div className="flex min-w-0 items-center gap-2.5 pr-2">
                    <Checkbox
                      checked={selectedResourceIds.has(resource.id)}
                      aria-label={t('credentialsPage.bulk.selectOne', {
                        name: displayName,
                      })}
                      disabled={mutating}
                      onCheckedChange={() => onToggleSelection(resource)}
                      onClick={(event) => event.stopPropagation()}
                    />
                    <span className="bg-primary/10 text-primary hidden size-8 shrink-0 items-center justify-center rounded-md sm:flex">
                      <FileJson className="size-4" aria-hidden="true" />
                    </span>
                    <div className="min-w-0 flex-1">
                      <OverflowTooltipText
                        value={displayName}
                        className="font-medium"
                        overflowClassName="cursor-pointer"
                        tooltipClassName={credentialCellTooltipClassName}
                      />
                      <OverflowTooltipText
                        value={resource.name ?? resource.authIndex ?? resource.identifier}
                        className="text-muted-foreground mt-1 font-mono text-xs"
                        overflowClassName="cursor-pointer"
                        tooltipClassName={credentialCellTooltipClassName}
                      />
                      {resource.ownership && (
                        <OverflowTooltipText
                          value={[
                            t(`ownership.${resource.ownership}`),
                            resource.username ?? (resource.userId ? '#' + resource.userId : null),
                            resource.proxyName ||
                              resource.effectiveProxyId ||
                              (resource.ownership === 'private' ? t('assignment.unbound') : null),
                          ]
                            .filter(Boolean)
                            .join(' · ')}
                          className="text-muted-foreground text-meta mt-0.5"
                          overflowClassName="cursor-pointer"
                          tooltipClassName={credentialCellTooltipClassName}
                        />
                      )}
                      {resource.note ? (
                        <OverflowTooltipText
                          value={resource.note}
                          className="text-muted-foreground mt-0.5 text-xs"
                          overflowClassName="cursor-pointer"
                          tooltipClassName={credentialCellTooltipClassName}
                        />
                      ) : null}
                    </div>
                  </div>
                </TableCell>
                {showSecondary ? (
                  <TableCell>
                    <div className="flex min-w-0 items-center gap-2">
                      <ProviderLogo providerId={resource.provider} size="xs" />
                      <OverflowTooltipText
                        value={providerLabel}
                        overflowClassName="cursor-pointer"
                        tooltipClassName={credentialCellTooltipClassName}
                      />
                    </div>
                  </TableCell>
                ) : null}
                <TableCell className="max-sm:px-1">
                  <CredentialEnabledCell
                    resource={resource}
                    mutating={mutating}
                    onToggleStatus={onToggleStatus}
                    onInspect={() => onOpenDrawer(resource, 'overview')}
                  />
                </TableCell>
                {showSecondary ? (
                  <>
                    <TableCell>
                      <CredentialQuotaSummary
                        onInspect={() => onOpenDrawer(resource, 'quota')}
                        collecting={quotaAction === 'collecting'}
                        unavailableReason={
                          quotaBlocked ? t(`upstreamPage.quota.actions.${quotaAction}`) : undefined
                        }
                        state={resolveUpstreamQuotaCellState({
                          available: quotaAvailable,
                          loading: quotaLoading,
                          readFailed: quotaReadFailed,
                          truncated: quotaTruncated,
                          map: quotaMap,
                          resource,
                        })}
                      />
                    </TableCell>
                    <TableCell>
                      <CredentialInFlightCell
                        resource={resource}
                        summary={
                          inFlightByCredentialId.get(getCredentialInFlightId(resource)) ?? null
                        }
                        availability={inFlightAvailability}
                        onInspect={() => onOpenDrawer(resource, 'concurrency')}
                      />
                    </TableCell>
                    <TableCell>
                      <WebsocketsCell
                        resource={resource}
                        mutating={mutating || resource.ownership === 'private'}
                        onSave={onSaveInline}
                      />
                    </TableCell>
                    <TableCell>
                      <CoolingCell
                        resource={resource}
                        mutating={mutating || resource.ownership === 'private'}
                        onSave={onSaveInline}
                      />
                    </TableCell>
                    <TableCell>
                      {resource.priority === null ? (
                        <span className="text-muted-foreground text-body tabular-nums">0</span>
                      ) : (
                        <span className="text-body font-medium tabular-nums">
                          {resource.priority}
                        </span>
                      )}
                    </TableCell>
                    <TableCell>
                      {resource.weight === null || resource.weight === undefined ? (
                        <span className="text-muted-foreground text-body tabular-nums">1</span>
                      ) : (
                        <span className="text-body font-medium tabular-nums">
                          {resource.weight}
                        </span>
                      )}
                    </TableCell>
                  </>
                ) : null}
                <TableCell className="table-sticky-action-cell table-action-column-3 pl-4 text-right transition-colors">
                  <RowActions
                    menuLabel={displayName}
                    actions={[
                      {
                        id: 'detail',
                        label: t('credentialsPage.actions.detail'),
                        icon: Eye,
                        onSelect: () => onOpenDrawer(resource, 'overview'),
                      },
                      !quotaBlocked
                        ? {
                            id: 'collect-quota',
                            label: t(`upstreamPage.quota.actions.${quotaAction}`),
                            ariaLabel: `${t(`upstreamPage.quota.actions.${quotaAction}`)}: ${displayName}`,
                            icon: RefreshCw,
                            busy: quotaAction === 'collecting',
                            disabled: mutating,
                            onSelect: () => onCollectQuota(resource),
                          }
                        : null,
                      refreshTarget
                        ? {
                            id: 'refresh-token',
                            icon: RefreshCw,
                            label: t('credentialActions.refresh'),
                            disabled: mutating,
                            onSelect: () => onRefreshToken(refreshTarget),
                          }
                        : null,
                      {
                        id: 'download',
                        label: t('credentialsPage.actions.download'),
                        icon: Download,
                        disabled: mutating,
                        onSelect: () => onDownloadResource(resource),
                      },
                      cooldownResetSupported && getCredentialCooldownId(resource) !== null
                        ? {
                            id: 'clear-cooldown',
                            label: t('credentialsPage.actions.clearCooldown'),
                            ariaLabel: t('credentialsPage.actions.clearCooldownFor', {
                              name: displayName,
                            }),
                            icon: TimerReset,
                            disabled: mutating,
                            onSelect: () => onClearCooldown(resource),
                          }
                        : null,
                      {
                        id: 'delete',
                        label: t('credentialsPage.actions.delete'),
                        icon: Trash2,
                        tone: 'destructive',
                        disabled: mutating,
                        onSelect: () => onDeleteResource(resource),
                      },
                    ]}
                  />
                </TableCell>
              </TableRow>
            )
          })}
          <TableSpacerRow colSpan={colSpan} height={rows.paddingBottom} />
        </TableBody>
      </ContainedTable>
    </TooltipProvider>
  )
}

export function AccountsPanel({
  initialCredentialId,
  initialSearch = '',
  onSearchChange,
  attentionOnly = false,
  websocketOnly = false,
  onAttentionOnlyChange,
  onWebsocketOnlyChange,
  quotaAvailable = false,
  quotaLoading = false,
  quotaReadFailed = false,
  quotaTruncated = false,
  quotaMap,
  quotaRecollectAvailable = false,
  quotaSyncing = false,
  quotaCollectingIds = EMPTY_QUOTA_COLLECTING_IDS,
  onCollectQuota,
  onStatsChange,
}: {
  initialCredentialId?: string
  initialSearch?: string
  onSearchChange?: (search: string) => void
  attentionOnly?: boolean
  websocketOnly?: boolean
  onAttentionOnlyChange?: (attentionOnly: boolean) => void
  onWebsocketOnlyChange?: (websocketOnly: boolean) => void
  quotaAvailable?: boolean
  quotaLoading?: boolean
  quotaReadFailed?: boolean
  quotaTruncated?: boolean
  quotaMap?: Map<string, UpstreamQuotaEntry>
  quotaRecollectAvailable?: boolean
  quotaSyncing?: boolean
  quotaCollectingIds?: Set<string>
  onCollectQuota?: (resource: CredentialResource) => Promise<void>
  onStatsChange?: (stats: UpstreamAccountsStats) => void
}) {
  const { t } = useTranslation()
  const fileInputRef = useRef<HTMLInputElement | null>(null)
  const detailTriggerRef = useRef<HTMLElement | null>(null)
  const [refreshOpen, setRefreshOpen] = useState(false)
  const [statusFilter, setStatusFilter] = useState<CredentialStatusFilter>('all')
  const [providerFilter, setProviderFilter] = useState('all')
  const [scope, setScope] = useState<CredentialFilters>({})
  const workbench = useCredentialWorkbench({
    ...scope,
    provider: providerFilter === 'all' ? undefined : providerFilter,
    status: statusFilter === 'all' || statusFilter === 'unavailable' ? undefined : statusFilter,
  })
  const [search, setSearch] = useState(initialSearch)
  const [selectedResourceId, setSelectedResourceId] = useState<string | null>(null)
  const [selectedResourceIds, setSelectedResourceIds] = useState<Set<string>>(() => new Set())
  const [drawerTab, setDrawerTab] = useState<CredentialDrawerTab>('overview')
  const [detailSheetOpen, setDetailSheetOpen] = useState(false)
  const [createSheetOpen, setCreateSheetOpen] = useState(false)
  const [createMode, setCreateMode] = useState<CreateCredentialMode>('oauth')
  const [uploadItems, setUploadItems] = useState<CredentialUploadItem[]>([])
  const [confirmation, setConfirmation] = useState<PendingCredentialConfirmation | null>(null)
  const autoOpenedCredentialRef = useRef<string | null>(null)
  const { reset: resetOAuth, ...oauth } = useCredentialOAuth(workbench, () =>
    setCreateSheetOpen(false),
  )
  useEffect(() => {
    setCreateSheetOpen(false)
    setRefreshOpen(false)
    setDetailSheetOpen(false)
    setSelectedResourceId(null)
    setScope({})
    setStatusFilter('all')
    setProviderFilter('all')
    setSelectedResourceIds(new Set())
    setConfirmation(null)
  }, [workbench.connection])

  const resolvedQuotaMap = quotaMap ?? EMPTY_QUOTA_MAP
  const resources = workbench.snapshot?.resources ?? EMPTY_CREDENTIAL_RESOURCES
  const scopedResources = workbench.scopedResources ?? EMPTY_CREDENTIAL_RESOURCES
  const inFlightByCredentialId = useMemo(() => {
    const observed = new Map(
      (workbench.inFlightSnapshot?.items ?? []).map((item) => [item.credentialId, item]),
    )
    const limiter = new Map(
      (workbench.concurrencySnapshot?.items ?? []).map((item) => [item.credentialId, item]),
    )
    const credentialIds = new Set([...observed.keys(), ...limiter.keys()])
    const merged = new Map<string, CredentialInFlightSummary>()
    for (const credentialId of credentialIds) {
      const summary = mergeCredentialConcurrencySummary(
        observed.get(credentialId) ?? null,
        limiter.get(credentialId) ?? null,
      )
      if (summary) merged.set(credentialId, summary)
    }
    return merged
  }, [workbench.concurrencySnapshot, workbench.inFlightSnapshot])
  const concurrencyErrorMessage = [
    workbench.inFlightErrorMessage,
    workbench.concurrencyErrorMessage,
  ]
    .filter(
      (message, index, messages): message is string =>
        Boolean(message) && messages.indexOf(message) === index,
    )
    .join(' · ')
  const filteredResources = useMemo(() => {
    return filterCredentialResources(scopedResources, resolvedQuotaMap, {
      scope,
      search,
      statusFilter,
      providerFilter,
      quotaAvailable,
      attentionOnly,
      websocketOnly,
    })
  }, [
    attentionOnly,
    providerFilter,
    quotaAvailable,
    resolvedQuotaMap,
    scopedResources,
    scope,
    search,
    statusFilter,
    websocketOnly,
  ])
  const hasActiveFilters = hasCredentialFilters({
    scope,
    search,
    statusFilter,
    providerFilter,
    quotaAvailable,
    attentionOnly,
    websocketOnly,
  })
  const selectedResource =
    scopedResources.find((resource) => resource.id === selectedResourceId) ?? null
  const modelsQuery = useCredentialModels(
    selectedResource,
    detailSheetOpen &&
      ((drawerTab === 'metadata' && selectedResource?.ownership !== 'private') ||
        drawerTab === 'models'),
  )
  const selectedResources = filteredResources.filter((resource) =>
    selectedResourceIds.has(resource.id),
  )
  const selectedDisabledCount = selectedResources.filter((resource) => resource.disabled).length
  const selectedEnabledCount = selectedResources.length - selectedDisabledCount
  const uploadInProgress = uploadItems.some(
    (item) => item.status === 'queued' || item.status === 'uploading',
  )

  const handleClearFilters = () => {
    setScope({})
    setSearch('')
    setStatusFilter('all')
    setProviderFilter('all')
    onSearchChange?.('')
    onAttentionOnlyChange?.(false)
    onWebsocketOnlyChange?.(false)
  }

  useEffect(() => {
    setSearch((current) => (current === initialSearch ? current : initialSearch))
  }, [initialSearch])

  useEffect(() => {
    if (workbench.snapshot && !workbench.supportsScope) {
      setScope((current) => (Object.keys(current).length ? {} : current))
      setStatusFilter((current) =>
        ['pending', 'refreshing', 'error', 'unknown'].includes(current) ? 'all' : current,
      )
    }
  }, [workbench.snapshot, workbench.supportsScope])

  useEffect(() => {
    if (
      providerFilter !== 'all' &&
      !resources.some((resource) => resource.provider === providerFilter)
    ) {
      setProviderFilter('all')
    }
  }, [providerFilter, resources])

  useEffect(() => {
    if (
      !initialCredentialId ||
      resources.length === 0 ||
      autoOpenedCredentialRef.current === initialCredentialId
    ) {
      return
    }

    autoOpenedCredentialRef.current = initialCredentialId
    const resource = findCredentialRouteResource(resources, initialCredentialId, initialSearch)
    if (!resource) return

    setSelectedResourceId(resource.id)
    setDrawerTab('overview')
    setDetailSheetOpen(true)
  }, [initialCredentialId, initialSearch, resources])

  useEffect(() => {
    if (
      selectedResourceId &&
      !workbench.scopePending &&
      (!selectedResource || workbench.scopeError)
    ) {
      setSelectedResourceId(null)
      setDrawerTab('overview')
      setDetailSheetOpen(false)
    }
  }, [selectedResource, selectedResourceId, workbench.scopePending, workbench.scopeError])

  useEffect(() => {
    const resourceIds = new Set(filteredResources.map((resource) => resource.id))
    setSelectedResourceIds((current) => {
      const nextSelection = new Set(
        Array.from(current).filter((resourceId) => resourceIds.has(resourceId)),
      )

      return nextSelection.size === current.size ? current : nextSelection
    })
  }, [filteredResources])

  useEffect(() => {
    if (!workbench.snapshot) return
    onStatsChange?.({
      total: resources.length,
      active: resources.filter((resource) => !resource.disabled && !resource.unavailable).length,
      disabled: resources.filter((resource) => resource.disabled).length,
      unavailable: resources.filter((resource) => resource.unavailable).length,
      websockets: resources.filter(isCredentialWebsocketEnabled).length,
      attention: countUpstreamQuotaAttentionResources(resources, resolvedQuotaMap),
    })
  }, [onStatsChange, resolvedQuotaMap, resources, workbench.snapshot])

  if (workbench.checking) {
    return <CredentialLoadingState />
  }

  if (!workbench.connected) {
    return <CredentialDisconnectedState />
  }

  if (workbench.isPending) {
    return <CredentialLoadingState />
  }

  if (workbench.isError || !workbench.snapshot) {
    return (
      <CredentialErrorState errorMessage={workbench.errorMessage} onRetry={workbench.refetch} />
    )
  }

  const updateUploadItem = (itemId: string, patch: Partial<CredentialUploadItem>) => {
    setUploadItems((current) =>
      current.map((item) => (item.id === itemId ? { ...item, ...patch } : item)),
    )
  }

  const runCredentialUploads = async (items: CredentialUploadItem[]) => {
    if (items.length === 0) return

    let nextIndex = 0
    let successfulUploads = 0
    const worker = async () => {
      while (nextIndex < items.length) {
        const item = items[nextIndex]
        nextIndex += 1
        updateUploadItem(item.id, {
          status: 'uploading',
          progress: 0,
          resultName: null,
          errorCode: null,
        })

        try {
          const result = await workbench.uploadCredential(item.file, (progress) => {
            updateUploadItem(item.id, { progress })
          })
          successfulUploads += 1
          updateUploadItem(item.id, {
            status: 'success',
            progress: 100,
            resultName: result.files[0] ?? item.file.name,
            errorCode: null,
          })
        } catch (error) {
          updateUploadItem(item.id, {
            status: 'error',
            progress: 0,
            resultName: null,
            errorCode: classifyCredentialUploadError(error),
          })
        }
      }
    }
    const workerCount = Math.min(MAX_CONCURRENT_CREDENTIAL_UPLOADS, items.length)

    await Promise.all(Array.from({ length: workerCount }, () => worker()))
    if (successfulUploads > 0) {
      await workbench.refreshCredentials()
    }
  }

  const handleUpload = async (fileList: FileList | null) => {
    const files = Array.from(fileList ?? [])
    if (fileInputRef.current) fileInputRef.current.value = ''
    if (files.length === 0) return

    const items = files.map(createCredentialUploadItem)
    setUploadItems((current) => [...current, ...items])
    const validationResults = await Promise.all(
      items.map(async (item) => ({
        item,
        errorCode: await validateCredentialUploadFile(item.file),
      })),
    )
    const uploadableItems: CredentialUploadItem[] = []

    validationResults.forEach(({ item, errorCode }) => {
      if (errorCode) {
        updateUploadItem(item.id, { status: 'error', errorCode })
      } else {
        uploadableItems.push(item)
      }
    })

    await runCredentialUploads(uploadableItems)
  }

  const handleRetryUpload = async (item: CredentialUploadItem) => {
    await runCredentialUploads([item])
  }

  const handleRetryFailedUploads = async () => {
    await runCredentialUploads(
      uploadItems.filter(
        (item) => item.status === 'error' && isCredentialUploadRetryable(item.errorCode),
      ),
    )
  }

  const handleCreateSheetOpenChange = (open: boolean) => {
    if (!open && uploadInProgress) return

    setCreateSheetOpen(open)
    if (!open) {
      // Reset the OAuth flow so reopening never shows a stale authorization page.
      resetOAuth()
      setUploadItems([])
      if (fileInputRef.current) fileInputRef.current.value = ''
    }
  }

  const handleDownload = async (resource = selectedResource) => {
    if (!resource) return

    try {
      const result = await workbench.downloadCredential(resource)
      downloadBlob(result.blob, result.fileName)
      toast.success(t('credentialsPage.toast.downloaded'))
    } catch (error) {
      toast.error(error instanceof Error ? error.message : String(error))
    }
  }

  const handleClearCooldown = async (resource: CredentialResource) => {
    try {
      const result = await workbench.clearCooldown(resource)
      toast[result.cleared ? 'success' : 'info'](
        result.cleared
          ? t('credentialsPage.toast.cooldownCleared')
          : t('credentialsPage.toast.cooldownNotActive'),
      )
    } catch (error) {
      if (matchesCredentialBackendError(error, 503, 'cooldown_reset_unavailable')) {
        toast.error(t('credentialsPage.toast.cooldownResetUnavailable'))
        return
      }
      if (matchesCredentialBackendError(error, 404, 'credential_not_found')) {
        toast.error(t('credentialsPage.toast.cooldownCredentialMissing'))
        return
      }
      toast.error(error instanceof Error ? error.message : String(error))
    }
  }

  const handleSetStatus = async (resource: CredentialResource, disabled: boolean) => {
    try {
      await workbench.updateStatus({
        resource,
        disabled,
      })
      toast.success(t('credentialsPage.toast.statusUpdated'))
    } catch (error) {
      toast.error(error instanceof Error ? error.message : String(error))
    }
  }

  const handleToggleStatus = async (resource = selectedResource) => {
    if (!resource) return
    await handleSetStatus(resource, !resource.disabled)
  }

  const handleToggleSelection = (resource: CredentialResource) => {
    setSelectedResourceIds((current) => {
      const nextSelection = new Set(current)

      if (nextSelection.has(resource.id)) {
        nextSelection.delete(resource.id)
      } else {
        nextSelection.add(resource.id)
      }

      return nextSelection
    })
  }

  const handleToggleAll = () => {
    setSelectedResourceIds((current) => {
      const everyFilteredResourceSelected = filteredResources.every((resource) =>
        current.has(resource.id),
      )
      const nextSelection = new Set(current)

      for (const resource of filteredResources) {
        if (everyFilteredResourceSelected) {
          nextSelection.delete(resource.id)
        } else {
          nextSelection.add(resource.id)
        }
      }

      return nextSelection
    })
  }

  const handleBulkStatus = async (disabled: boolean) => {
    if (selectedResources.length === 0) return

    try {
      const failed = await workbench.bulkChange({
        resources: selectedResources,
        action: disabled ? 'disable' : 'enable',
      })
      if (failed.size) {
        setSelectedResourceIds(failed)
        toast.error(
          t('ownership.partial', { failed: failed.size, total: selectedResources.length }),
        )
        return
      }
      toast.success(
        t(disabled ? 'credentialsPage.toast.bulkDisabled' : 'credentialsPage.toast.bulkEnabled', {
          count: selectedResources.length,
        }),
      )
    } catch (error) {
      toast.error(error instanceof Error ? error.message : String(error))
    }
  }

  const handleDelete = (resource = selectedResource) => {
    if (!resource) return
    setConfirmation({ type: 'delete', resource })
  }

  const handleBulkDelete = () => {
    if (selectedResources.length === 0) return
    setConfirmation({ type: 'bulkDelete', resources: selectedResources })
  }

  const handleConfirmAction = async () => {
    const currentConfirmation = confirmation
    if (!currentConfirmation) return

    try {
      if (currentConfirmation.type === 'download') {
        await handleDownload(currentConfirmation.resource)
        setConfirmation(null)
        return
      }
      if (currentConfirmation.type === 'delete') {
        await workbench.deleteCredential(currentConfirmation.resource)
        toast.success(t('credentialsPage.toast.deleted'))
        setSelectedResourceIds((current) => {
          const nextSelection = new Set(current)
          nextSelection.delete(currentConfirmation.resource.id)
          return nextSelection
        })
        if (selectedResourceId === currentConfirmation.resource.id) {
          setSelectedResourceId(null)
          setDetailSheetOpen(false)
        }
      } else {
        const failed = await workbench.bulkChange({
          resources: currentConfirmation.resources,
          action: 'delete',
        })
        if (failed.size)
          toast.error(
            t('ownership.partial', {
              failed: failed.size,
              total: currentConfirmation.resources.length,
            }),
          )
        else
          toast.success(
            t('credentialsPage.toast.bulkDeleted', {
              count: currentConfirmation.resources.length,
            }),
          )
        setSelectedResourceIds(failed)
        if (
          selectedResourceId &&
          !failed.has(selectedResourceId) &&
          currentConfirmation.resources.some((resource) => resource.id === selectedResourceId)
        ) {
          setSelectedResourceId(null)
          setDetailSheetOpen(false)
        }
      }

      setDrawerTab('overview')
      setConfirmation(null)
    } catch (error) {
      toast.error(error instanceof Error ? error.message : String(error))
    }
  }

  const handleMetadataUpdate = async (input: CredentialMetadataPatch) => {
    if (!selectedResource) return
    await workbench.updateMetadata({
      resource: selectedResource,
      input,
    })
    toast.success(t('credentialsPage.toast.updated'))
  }

  const handleInlineMetadataSave: InlineMetadataSave = async (resource, patch) => {
    await workbench.updateMetadata({
      resource,
      input: patch,
    })
  }

  const handleFetchModels = async () => {
    if (!selectedResource) return

    try {
      await modelsQuery.refetch({ throwOnError: true })
    } catch (error) {
      toast.error(error instanceof Error ? error.message : String(error))
    }
  }

  const handleImportVertex = async (input: { file: File; location: string }) => {
    await workbench.importVertexCredential(input)
    toast.success(t('credentialsPage.toast.vertexImported'))
  }

  const confirmationCopy =
    confirmation?.type === 'download'
      ? {
          title: t('credentialsPage.actions.download'),
          description: t('ownership.download', {
            name: getCredentialDisplayName(confirmation.resource),
          }),
          action: t('credentialsPage.actions.download'),
        }
      : confirmation?.type === 'delete'
        ? {
            title: t('credentialsPage.delete.title'),
            description: t(
              confirmation.resource.ownership === 'private'
                ? 'ownership.delete'
                : 'credentialsPage.delete.confirm',
              {
                name: getCredentialDisplayName(confirmation.resource),
                owner: confirmation.resource.username ?? confirmation.resource.userId,
              },
            ),
            action: t('credentialsPage.actions.delete'),
          }
        : confirmation?.type === 'bulkDelete'
          ? {
              title: t('credentialsPage.bulk.deleteTitle'),
              description: t(
                confirmation.resources.some((r) => r.ownership === 'private')
                  ? 'ownership.deleteMany'
                  : 'credentialsPage.bulk.deleteConfirm',
                {
                  count: confirmation.resources.length,
                  privateCount: confirmation.resources.filter((r) => r.ownership === 'private')
                    .length,
                },
              ),
              action: t('credentialsPage.bulk.deleteSelected'),
            }
          : null

  return (
    <section className="grid w-full gap-4">
      <TableSurface className="min-w-0">
        <TableSurfaceHeader
          title={t('credentialsPage.list.title')}
          actions={
            <div className="flex flex-col gap-2 sm:flex-row">
              <ModelDiagnosticsDialog />
              <Button
                variant="outline"
                disabled={workbench.mutating || workbench.scopeError || !filteredResources.length}
                onClick={() => {
                  workbench.refreshTokens.reset()
                  setRefreshOpen(true)
                }}
              >
                <RefreshCw />
                {t(hasActiveFilters ? 'ownership.refresh' : 'credentialActions.refreshAll')}
              </Button>
              <Button
                size="md"
                disabled={workbench.mutating}
                onClick={() => setCreateSheetOpen(true)}
              >
                <Plus className="size-4" aria-hidden="true" />
                {t('credentialsPage.actions.addCredential')}
              </Button>
            </div>
          }
          actionsClassName="w-full md:w-auto"
        />
        <AccountsToolbar
          resources={resources}
          scope={workbench.supportsScope ? scope : undefined}
          onScopeChange={setScope}
          search={search}
          statusFilter={statusFilter}
          providerFilter={providerFilter}
          quotaAvailable={quotaAvailable}
          attentionOnly={attentionOnly}
          websocketOnly={websocketOnly}
          filteredCount={filteredResources.length}
          onSearchChange={(value) => {
            setSearch(value)
            onSearchChange?.(value)
          }}
          onStatusFilterChange={setStatusFilter}
          onProviderFilterChange={setProviderFilter}
          onAttentionOnlyChange={(value) => onAttentionOnlyChange?.(value)}
          onWebsocketOnlyChange={(value) => onWebsocketOnlyChange?.(value)}
          onClearFilters={handleClearFilters}
        />
        <TableSurfaceContent>
          {selectedResources.length > 0 && !workbench.scopeError ? (
            <div className="bg-muted/60 mb-3 flex flex-col gap-3 rounded-md border px-3 py-2.5 lg:flex-row lg:items-center lg:justify-between">
              <div className="min-w-0">
                <p className="text-sm font-medium">
                  {t('credentialsPage.bulk.selected', { count: selectedResources.length })}
                </p>
                <p className="text-muted-foreground mt-0.5 text-xs">
                  {t('credentialsPage.bulk.selectedSummary', {
                    enabled: selectedEnabledCount,
                    disabled: selectedDisabledCount,
                  })}
                </p>
              </div>
              <div className="flex flex-col gap-2 sm:flex-row sm:flex-wrap">
                <Button
                  variant="text"
                  size="md"
                  disabled={workbench.mutating}
                  onClick={() => setSelectedResourceIds(new Set())}
                >
                  {t('credentialsPage.bulk.clearSelection')}
                </Button>
                <Button
                  variant="text"
                  size="md"
                  disabled={workbench.mutating || selectedDisabledCount === 0}
                  onClick={() => void handleBulkStatus(false)}
                >
                  <CheckCircle2 className="size-4" aria-hidden="true" />
                  {t('credentialsPage.bulk.enableSelected')}
                </Button>
                <Button
                  variant="text"
                  size="md"
                  disabled={workbench.mutating || selectedEnabledCount === 0}
                  onClick={() => void handleBulkStatus(true)}
                >
                  <AlertTriangle className="size-4" aria-hidden="true" />
                  {t('credentialsPage.bulk.disableSelected')}
                </Button>
                <Button
                  variant="destructiveText"
                  size="md"
                  disabled={workbench.mutating}
                  onClick={handleBulkDelete}
                >
                  <Trash2 className="size-4" aria-hidden="true" />
                  {t('credentialsPage.bulk.deleteSelected')}
                </Button>
              </div>
            </div>
          ) : null}
          {workbench.scopePending ? (
            <Skeleton className="h-40 w-full" />
          ) : workbench.scopeError ? (
            <CredentialErrorState
              errorMessage={t('operationState.unavailable')}
              onRetry={workbench.refetch}
            />
          ) : (
            <CredentialList
              resources={filteredResources}
              selectedResourceId={selectedResourceId}
              selectedResourceIds={selectedResourceIds}
              mutating={workbench.mutating}
              cooldownResetSupported={workbench.credentialCooldownReset}
              quotaAvailable={quotaAvailable}
              quotaLoading={quotaLoading}
              quotaReadFailed={quotaReadFailed}
              quotaRecollectAvailable={quotaRecollectAvailable && Boolean(onCollectQuota)}
              quotaSyncing={quotaSyncing}
              quotaTruncated={quotaTruncated}
              quotaMap={resolvedQuotaMap}
              quotaCollectingIds={quotaCollectingIds}
              inFlightByCredentialId={inFlightByCredentialId}
              inFlightAvailability={{
                available: workbench.credentialInFlight || workbench.credentialConcurrencyLimits,
                pending:
                  (workbench.credentialInFlight && workbench.inFlightPending) ||
                  (workbench.credentialConcurrencyLimits && workbench.concurrencyPending),
                stale:
                  workbench.inFlightStale ||
                  workbench.concurrencyStale ||
                  Boolean(workbench.inFlightSnapshot?.stale) ||
                  Boolean(
                    workbench.inFlightSnapshot &&
                    (!workbench.inFlightSnapshot.coverageComplete ||
                      !workbench.inFlightSnapshot.aggregatesComplete),
                  ),
                errorMessage: concurrencyErrorMessage || null,
              }}
              emptyState={resources.length > 0 && hasActiveFilters ? 'filtered-empty' : 'empty'}
              onClearFilters={handleClearFilters}
              onCollectQuota={(resource) => void onCollectQuota?.(resource)}
              standalone={workbench.standalone}
              onRefreshToken={(target) =>
                workbench.refreshTokens.mutate(target, {
                  onSuccess: () => toast.success(t('credentialActions.done')),
                  onError: (error) => {
                    const e = toManagementApiError(error)
                    toast.error(
                      t(
                        e.backendCode === 'refresh_outcome_unknown' ||
                          e.message.includes('refresh_outcome_unknown')
                          ? 'credentialActions.unknown'
                          : e.backendCode === 'refresh_failed'
                            ? 'credentialActions.failed'
                            : operationErrorKey(error, true),
                      ),
                    )
                  },
                })
              }
              onClearCooldown={(resource) => void handleClearCooldown(resource)}
              onDeleteResource={(resource) => {
                handleDelete(resource)
              }}
              onDownloadResource={(resource) =>
                resource.ownership === 'private'
                  ? setConfirmation({ type: 'download', resource })
                  : void handleDownload(resource)
              }
              onOpenDrawer={(resource, tab) => {
                detailTriggerRef.current =
                  document.activeElement instanceof HTMLElement ? document.activeElement : null
                setSelectedResourceId(resource.id)
                setDrawerTab(tab)
                setDetailSheetOpen(true)
              }}
              onSaveInline={handleInlineMetadataSave}
              onToggleSelection={handleToggleSelection}
              onToggleAll={handleToggleAll}
              onToggleStatus={(resource, disabled) => {
                void handleSetStatus(resource, disabled)
              }}
            />
          )}
          {quotaAvailable && quotaTruncated ? (
            <p className="text-muted-foreground mt-3 text-xs leading-5">
              {t('upstreamPage.quota.truncated', { count: upstreamQuotaListLimit })}
            </p>
          ) : null}
        </TableSurfaceContent>
      </TableSurface>

      <Sheet open={detailSheetOpen} onOpenChange={setDetailSheetOpen}>
        <SheetContent
          className="flex w-full flex-col gap-0 overflow-hidden p-0 sm:max-w-xl"
          onCloseAutoFocus={(event) => {
            const trigger = detailTriggerRef.current
            if (!trigger?.isConnected) return
            event.preventDefault()
            trigger.focus({ preventScroll: true })
          }}
        >
          {selectedResource ? (
            <CredentialDetailDrawer
              key={JSON.stringify([workbench.connection, selectedResource.id])}
              resource={selectedResource}
              open={detailSheetOpen}
              tab={drawerTab}
              mutating={workbench.mutating}
              models={modelsQuery.data?.models ?? null}
              exclusionModels={modelsQuery.data?.exclusionModels ?? null}
              modelsLoading={modelsQuery.isFetching}
              modelsError={modelsQuery.error?.message ?? null}
              quotaEntry={findUpstreamQuotaEntry(resolvedQuotaMap, selectedResource)}
              quotaRecollectAvailable={quotaRecollectAvailable && Boolean(onCollectQuota)}
              quotaCollecting={
                quotaSyncing || quotaCollectingIds.has(getCredentialQuotaId(selectedResource))
              }
              onCollectQuota={() => void onCollectQuota?.(selectedResource)}
              showConcurrency={
                workbench.credentialInFlight || workbench.credentialConcurrencyLimits
              }
              observationAvailable={workbench.credentialInFlight}
              canEditConcurrency={workbench.credentialConcurrencyLimits}
              inFlightSummary={
                inFlightByCredentialId.get(getCredentialInFlightId(selectedResource)) ?? null
              }
              inFlightObservation={workbench.inFlightSnapshot}
              concurrencyPending={
                (workbench.credentialInFlight && workbench.inFlightPending) ||
                (workbench.credentialConcurrencyLimits && workbench.concurrencyPending)
              }
              concurrencyStale={workbench.inFlightStale || workbench.concurrencyStale}
              concurrencyErrorMessage={concurrencyErrorMessage || null}
              onTabChange={setDrawerTab}
              onUpdateMetadata={handleMetadataUpdate}
              onToggleStatus={() => handleToggleStatus(selectedResource)}
              onFetchModels={handleFetchModels}
              onDownload={async () => {
                if (selectedResource.ownership === 'private')
                  setConfirmation({ type: 'download', resource: selectedResource })
                else await handleDownload(selectedResource)
              }}
              onDelete={() => {
                setDetailSheetOpen(false)
                handleDelete(selectedResource)
              }}
            />
          ) : (
            <SheetHeader className="border-b p-5">
              <SheetTitle>{t('credentialsPage.detail.title')}</SheetTitle>
              <SheetDescription>{t('credentialsPage.detail.empty')}</SheetDescription>
            </SheetHeader>
          )}
        </SheetContent>
      </Sheet>

      <RefreshDialog
        refresh={workbench.refreshTokens}
        filters={workbench.filters}
        filtered={hasActiveFilters}
        count={filteredResources.length}
        targets={
          hasActiveFilters &&
          (search.trim() ||
            websocketOnly ||
            (quotaAvailable && attentionOnly) ||
            statusFilter === 'unavailable' ||
            !workbench.supportsScope)
            ? filteredResources.flatMap(
                (resource) => refreshSelector(resource, workbench.standalone) ?? [],
              )
            : undefined
        }
        open={refreshOpen}
        close={() => {
          setRefreshOpen(false)
          workbench.refreshTokens.reset()
        }}
      />
      <CreateCredentialSheet
        open={createSheetOpen}
        mode={createMode}
        fileInputRef={fileInputRef}
        oauthProviders={workbench.oauthProviders}
        oauthPluginProvidersError={workbench.oauthPluginProvidersError}
        {...oauth}
        vertexImportResult={workbench.vertexImportResult}
        mutating={workbench.mutating}
        uploadItems={uploadItems}
        uploadInProgress={uploadInProgress}
        onOpenChange={handleCreateSheetOpenChange}
        onModeChange={setCreateMode}
        onUpload={handleUpload}
        onRetryUpload={handleRetryUpload}
        onRetryFailedUploads={handleRetryFailedUploads}
        onRemoveUploadResult={(itemId) => {
          setUploadItems((current) => current.filter((item) => item.id !== itemId))
        }}
        onClearUploadResults={() => setUploadItems([])}
        onImportVertex={handleImportVertex}
      />

      <AlertDialog
        open={Boolean(confirmation)}
        onOpenChange={(open) => {
          if (!open && !workbench.mutating) setConfirmation(null)
        }}
      >
        <AlertDialogContent className="max-h-[90dvh] overflow-y-auto">
          <AlertDialogHeader>
            <AlertDialogTitle>{confirmationCopy?.title}</AlertDialogTitle>
            <AlertDialogDescription>{confirmationCopy?.description}</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={workbench.mutating}>
              {t('common.cancel')}
            </AlertDialogCancel>
            <AlertDialogAction
              className={
                confirmation?.type !== 'download'
                  ? buttonVariants({ variant: 'destructive' })
                  : undefined
              }
              disabled={workbench.mutating}
              onClick={(event) => {
                event.preventDefault()
                void handleConfirmAction()
              }}
            >
              {workbench.mutating ? (
                <Loader2 className="size-4 animate-spin" aria-hidden="true" />
              ) : null}
              {confirmationCopy?.action}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </section>
  )
}
