import { useRef, useState } from 'react'

import { Copy, Loader2, Plus, RefreshCw, SlidersHorizontal, Trash2, Upload } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { toast } from 'sonner'

import { TableEmptyState } from '@/components/shared/empty-state'
import { RowActions } from '@/components/shared/row-actions'
import { useSecondaryColumns } from '@/components/shared/table-columns'
import { ContainedTable, stickyTableHeaderClassName } from '@/components/shared/table-surface'
import { TableSpacerRow, useVirtualTableRows } from '@/components/shared/virtual-table-rows'
import {
  AlertDialog,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog'
import { Button } from '@/components/ui/button'
import { Checkbox } from '@/components/ui/checkbox'
import { Skeleton } from '@/components/ui/skeleton'
import { Switch } from '@/components/ui/switch'
import { TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { type ProxyEditorMode, ProxyPoolEditor } from '@/features/config/proxy-pool-editor'
import {
  type ProxyPoolChange,
  useProxyPoolsWorkbench,
} from '@/features/config/use-proxy-pools-workbench'
import { toManagementApiError } from '@/lib/api/management/client'
import type { ProxyPoolItem } from '@/lib/api/management/proxy-pools'
import { cn } from '@/lib/utils'

function formatDateTime(value: string | null | undefined, fallback: string) {
  if (!value) return fallback
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return fallback

  return new Intl.DateTimeFormat(undefined, {
    dateStyle: 'medium',
    timeStyle: 'short',
  }).format(date)
}

function maskProxyUrl(value: string, includeProtocol: boolean) {
  try {
    const url = new URL(value)
    if (includeProtocol) return url.protocol + '//' + url.host
    if (!url.port) return url.hostname
    return (
      <>
        {url.hostname}
        <wbr />:{url.port}
      </>
    )
  } catch {
    return '—'
  }
}

function ProxyRecordStatusBadge({ enabled }: { enabled: boolean }) {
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
      {enabled
        ? t('configPage.proxyPools.common.enabled')
        : t('configPage.proxyPools.common.disabled')}
    </span>
  )
}

function ProxyTestResultBadge({ result }: { result: ProxyPoolItem['lastTestResult'] }) {
  const { t } = useTranslation()
  const classes =
    result === 'passed'
      ? 'border-success/30 bg-success/10 text-success'
      : result === 'failed'
        ? 'border-destructive/30 bg-destructive/10 text-destructive'
        : 'border-border bg-muted/45 text-muted-foreground'

  return (
    <span
      className={cn(
        'inline-flex items-center rounded-md border px-2 py-1 text-xs font-medium',
        classes,
      )}
    >
      {t(`configPage.proxyPools.testResults.${result}`)}
    </span>
  )
}

export function ProxyPoolsPanel({ enabled }: { enabled: boolean }) {
  const { t } = useTranslation()
  const showSecondary = useSecondaryColumns()
  const workbench = useProxyPoolsWorkbench(enabled)
  const { items, stats, error, mutating, loading, fetching } = workbench
  const [editor, setEditor] = useState<ProxyEditorMode | null>(null)
  const [pending, setPending] = useState<ProxyPoolChange | null>(null)
  const [selected, setSelected] = useState<string[]>([])
  const selection = new Set(selected)
  const chosen = items.filter((item) => selection.has(item.id))
  const scrollRef = useRef<HTMLDivElement>(null)
  const rows = useVirtualTableRows({ rowCount: items.length, scrollRef, estimatedRowHeight: 66 })
  const colSpan = showSecondary ? (stats ? 6 : 5) : 3

  async function copyProxy(url: string) {
    try {
      await navigator.clipboard.writeText(url)
      toast.success(t('configPage.proxyPools.toast.copied'))
    } catch {
      toast.error(t('pool.copyFailed'))
    }
  }

  function showError(cause: unknown) {
    const { backendCode } = toManagementApiError(cause)
    toast.error(
      t(
        backendCode === 'proxy_in_use'
          ? 'pool.inUse'
          : backendCode === 'proxy_unavailable'
            ? 'pool.unavailable'
            : 'configPage.proxyPools.toast.actionFailed',
      ),
    )
  }

  async function test(targets: ProxyPoolItem[]) {
    try {
      const results = await workbench.test.mutateAsync(targets)
      workbench.test.reset()
      const passed = results.filter((item) => item.result === 'passed').length
      const failed = targets.length - passed
      const message = t('pool.tested', { passed, failed })
      if (failed) toast.error(message)
      else toast.success(message)
    } catch (cause) {
      showError(cause)
    }
  }

  async function change({ resource, action }: ProxyPoolChange) {
    try {
      await workbench.change.mutateAsync({ resource, action })
      workbench.change.reset()
      setPending(null)
      setSelected((prev) => prev.filter((id) => id !== resource.id))
      toast.success(
        t(
          action === 'delete'
            ? 'configPage.proxyPools.toast.deleted'
            : 'configPage.proxyPools.toast.updated',
        ),
      )
    } catch (cause) {
      showError(cause)
    }
  }

  if (!enabled) return null

  return (
    <div className="grid min-w-0 gap-4">
      <div className="flex flex-col gap-3 lg:flex-row lg:items-start lg:justify-between">
        <div className="min-w-0">
          <h3 className="text-label">{t('configPage.proxyPools.title')}</h3>
          <p className="text-muted-foreground text-meta mt-1 max-w-3xl">
            {t(stats ? 'pool.description' : 'configPage.proxyPools.description')}
          </p>
        </div>
        <div className="flex shrink-0 flex-col gap-2 sm:flex-row">
          <Button
            variant="outline"
            size="md"
            disabled={fetching || mutating}
            onClick={() => void workbench.refetch()}
          >
            {fetching ? (
              <Loader2 className="animate-spin" aria-hidden />
            ) : (
              <RefreshCw aria-hidden />
            )}
            {t('configPage.proxyPools.actions.refresh')}
          </Button>
          {stats && (
            <Button
              variant="outline"
              size="md"
              disabled={mutating}
              onClick={() => setEditor({ type: 'import' })}
            >
              <Upload aria-hidden />
              {t('pool.import')}
            </Button>
          )}
          <Button
            size="md"
            disabled={Boolean(error) || loading || mutating}
            onClick={() => setEditor({ type: 'create' })}
          >
            <Plus aria-hidden />
            {t('configPage.proxyPools.actions.create')}
          </Button>
        </div>
      </div>
      {loading && <Skeleton className="h-[280px] rounded-lg" />}
      {error && (
        <p role="alert" className="text-destructive text-body">
          {t(
            error.code === 'not-found'
              ? 'configPage.proxyPools.unsupported'
              : 'configPage.proxyPools.error',
          )}
        </p>
      )}
      {!loading && !error && items.length === 0 && (
        <TableEmptyState kind="empty" className="m-0" title={t('configPage.proxyPools.empty')} />
      )}
      {stats && items.length > 0 && (
        <div className="text-body grid gap-1 tabular-nums">
          <p>
            {t('pool.health', stats)} · {t('pool.usage', stats)} ·{' '}
            {stats.capacity === 0
              ? t('pool.paused')
              : t('pool.load', { value: Math.round(stats.loadRatio * 100) })}
          </p>
          <p className="text-meta text-muted-foreground">{t('pool.breakdown', stats)}</p>
        </div>
      )}
      {stats && chosen.length > 0 && (
        <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
          <span className="text-meta">{t('pool.selected', { count: chosen.length })}</span>
          <Button
            variant="text"
            size="md"
            disabled={mutating || chosen.length > 1000}
            onClick={() => setEditor({ type: 'batch', ids: chosen.map((item) => item.id) })}
          >
            <SlidersHorizontal aria-hidden />
            {t('pool.batch')}
          </Button>
          <Button
            variant="text"
            size="md"
            disabled={mutating || chosen.length > 1000}
            onClick={() => void test(chosen)}
          >
            <RefreshCw aria-hidden />
            {t('pool.batchTest')}
          </Button>
          <Button variant="text" size="md" onClick={() => setSelected([])}>
            {t('common.cancel')}
          </Button>
          {chosen.length > 1000 && <p className="text-destructive text-meta">{t('pool.limit')}</p>}
        </div>
      )}
      {items.length > 0 && (
        <div className="min-w-0 overflow-hidden rounded-md border">
          <ContainedTable
            containerRef={scrollRef}
            className={cn(
              'table-fixed',
              showSecondary && (stats ? 'min-w-[1180px]' : 'min-w-[990px]'),
            )}
          >
            <colgroup>
              <col />
              <col className={showSecondary ? 'w-44' : 'w-24'} />
              {showSecondary && (
                <>
                  {stats && <col className="w-48" />}
                  <col className="w-24" />
                  <col className="w-48" />
                </>
              )}
              <col className="table-action-column-3" />
            </colgroup>
            <TableHeader className={stickyTableHeaderClassName}>
              <TableRow variant="static">
                <TableHead className="max-sm:px-1.5">
                  <div className="flex items-center gap-2">
                    {stats && (
                      <Checkbox
                        aria-label={t('pool.all')}
                        checked={
                          chosen.length === items.length ||
                          (chosen.length ? 'indeterminate' : false)
                        }
                        onCheckedChange={(checked) =>
                          setSelected(checked ? items.map((item) => item.id) : [])
                        }
                      />
                    )}
                    <span className="truncate">{t('configPage.proxyPools.columns.name')}</span>
                  </div>
                </TableHead>
                <TableHead className="max-sm:px-1 max-sm:whitespace-normal">
                  {t('configPage.proxyPools.columns.state')}
                </TableHead>
                {showSecondary && (
                  <>
                    {stats && <TableHead>{t('pool.slots')}</TableHead>}
                    <TableHead>{t('configPage.proxyPools.columns.priority')}</TableHead>
                    <TableHead>{t('configPage.proxyPools.columns.lastTest')}</TableHead>
                  </>
                )}
                <TableHead className="table-sticky-action-head table-action-column-3 text-right">
                  <span className={showSecondary ? undefined : 'sr-only'}>
                    {t('configPage.proxyPools.common.actions')}
                  </span>
                </TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              <TableSpacerRow height={rows.paddingTop} colSpan={colSpan} />
              {rows.items.map((row) => {
                const resource = items[row.index]
                const { slots } = resource
                const inUse = Boolean(slots && slots.credentials + slots.reserved > 0)
                return (
                  <TableRow
                    key={resource.id}
                    data-index={row.index}
                    ref={rows.measureRow}
                    variant="resource"
                  >
                    <TableCell className="max-sm:px-1.5">
                      <div className="flex min-w-0 items-center gap-2">
                        {stats && (
                          <Checkbox
                            aria-label={t('pool.select', { name: resource.name })}
                            checked={selection.has(resource.id)}
                            onCheckedChange={(checked) =>
                              setSelected((prev) =>
                                checked
                                  ? [...prev, resource.id]
                                  : prev.filter((id) => id !== resource.id),
                              )
                            }
                          />
                        )}
                        <div className="min-w-0">
                          <p
                            className="max-sm:line-clamp-3 max-sm:wrap-anywhere max-sm:whitespace-normal sm:truncate"
                            title={resource.name}
                          >
                            {resource.name}
                          </p>
                          <div className="flex items-center gap-1">
                            <span className="text-muted-foreground text-code min-w-0 max-sm:line-clamp-2 max-sm:wrap-anywhere max-sm:whitespace-normal sm:truncate">
                              {maskProxyUrl(resource.proxyUrl, showSecondary)}
                            </span>
                            {showSecondary && resource.proxyUrl && (
                              <Button
                                type="button"
                                variant="text"
                                size="icon-xs"
                                aria-label={t('configPage.proxyPools.common.copy')}
                                onClick={() => void copyProxy(resource.proxyUrl)}
                              >
                                <Copy aria-hidden />
                              </Button>
                            )}
                          </div>
                        </div>
                      </div>
                    </TableCell>
                    <TableCell className="max-sm:px-1">
                      <div className="flex flex-col items-start gap-2 sm:flex-row sm:items-center">
                        {(showSecondary || !slots) && (
                          <ProxyRecordStatusBadge enabled={resource.enabled} />
                        )}
                        <Switch
                          checked={resource.enabled}
                          disabled={mutating}
                          aria-label={t('configPage.proxyPools.actions.toggleState', {
                            name: resource.name,
                          })}
                          onCheckedChange={(enabled) => {
                            if (!enabled && inUse) setPending({ resource, action: 'disable' })
                            else void change({ resource, action: enabled ? 'enable' : 'disable' })
                          }}
                        />
                      </div>
                      {slots && (
                        <p className="text-muted-foreground text-meta mt-1 wrap-anywhere whitespace-normal">
                          {showSecondary
                            ? t('pool.healthStatus', {
                                status: t(`configPage.proxyPools.testResults.${resource.health}`),
                              })
                            : resource.enabled
                              ? t(`configPage.proxyPools.testResults.${resource.health}`)
                              : t('configPage.proxyPools.common.disabled')}
                        </p>
                      )}
                    </TableCell>
                    {showSecondary && (
                      <>
                        {stats && (
                          <TableCell className="wrap-anywhere whitespace-normal tabular-nums">
                            {slots ? (
                              <div title={t('pool.breakdown', slots)}>
                                <p>
                                  {slots.credentials + slots.reserved} / {slots.capacity} ·{' '}
                                  {slots.capacity === 0
                                    ? t('pool.paused')
                                    : `${Math.round(slots.loadRatio * 100)}%`}
                                </p>
                                <p className="text-muted-foreground text-meta">
                                  {t('pool.free', slots)}
                                </p>
                              </div>
                            ) : (
                              '—'
                            )}
                          </TableCell>
                        )}
                        <TableCell className="tabular-nums">{resource.priority}</TableCell>
                        <TableCell>
                          <div className="flex flex-wrap items-center gap-1">
                            <ProxyTestResultBadge result={resource.lastTestResult} />
                            {resource.consecutiveFailures !== null &&
                              resource.consecutiveFailures > 0 &&
                              resource.failureThreshold !== null && (
                                <span className="text-meta whitespace-normal">
                                  {t('pool.checks', {
                                    failures: resource.consecutiveFailures,
                                    threshold: resource.failureThreshold,
                                  })}
                                </span>
                              )}
                          </div>
                          <p className="text-muted-foreground text-meta mt-1 truncate">
                            {formatDateTime(
                              resource.lastTestedAt,
                              t('configPage.proxyPools.common.na'),
                            )}
                          </p>
                        </TableCell>
                      </>
                    )}
                    <TableCell className="table-sticky-action-cell table-action-column-3 text-right">
                      <RowActions
                        menuLabel={resource.name}
                        actions={[
                          {
                            id: 'test',
                            label: t('configPage.proxyPools.actions.test'),
                            icon: RefreshCw,
                            disabled: mutating,
                            onSelect: () => void test([resource]),
                          },
                          {
                            id: 'edit',
                            label: t('configPage.proxyPools.common.edit'),
                            icon: SlidersHorizontal,
                            disabled: mutating,
                            onSelect: () => setEditor({ type: 'edit', resource }),
                          },
                          !showSecondary &&
                            !!resource.proxyUrl && {
                              id: 'copy',
                              label: t('configPage.proxyPools.common.copy'),
                              icon: Copy,
                              onSelect: () => void copyProxy(resource.proxyUrl),
                            },
                          {
                            id: 'delete',
                            label: t('configPage.proxyPools.common.delete'),
                            icon: Trash2,
                            tone: 'destructive',
                            disabled: mutating || inUse,
                            onSelect: () => setPending({ resource, action: 'delete' }),
                          },
                        ]}
                      />
                    </TableCell>
                  </TableRow>
                )
              })}
              <TableSpacerRow height={rows.paddingBottom} colSpan={colSpan} />
            </TableBody>
          </ContainedTable>
        </div>
      )}
      {editor && (
        <ProxyPoolEditor
          mode={editor}
          workbench={workbench}
          onClose={(saved) => {
            if (editor.type === 'batch' && saved) setSelected([])
            workbench.batch.reset()
            workbench.upload.reset()
            workbench.save.reset()
            setEditor(null)
          }}
        />
      )}
      <AlertDialog
        open={Boolean(pending)}
        onOpenChange={(open) => {
          if (!open && !mutating) setPending(null)
        }}
      >
        <AlertDialogContent className="max-h-[90dvh] overflow-y-auto">
          <AlertDialogHeader>
            <AlertDialogTitle>
              {t(
                pending?.action === 'disable'
                  ? 'pool.disable'
                  : 'configPage.proxyPools.delete.title',
              )}
            </AlertDialogTitle>
            <AlertDialogDescription className="break-all">
              {t(
                pending?.action === 'disable'
                  ? 'pool.disableHint'
                  : 'configPage.proxyPools.delete.description',
                { name: pending?.resource.name },
              )}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={mutating}>{t('common.cancel')}</AlertDialogCancel>
            <Button
              variant="destructive"
              disabled={mutating}
              onClick={() => pending && void change(pending)}
            >
              {t(
                pending?.action === 'disable'
                  ? 'operationState.confirm'
                  : 'configPage.proxyPools.common.delete',
              )}
            </Button>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  )
}
