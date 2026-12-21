import { useRef, useState } from 'react'

import { Link } from '@tanstack/react-router'

import { ChevronDown, ChevronRight, Eye, RefreshCw } from 'lucide-react'
import { useTranslation } from 'react-i18next'

import { CopyValueButton } from '@/components/shared/diagnostic-detail'
import { RowActions } from '@/components/shared/row-actions'
import { useSecondaryColumns } from '@/components/shared/table-columns'
import { ContainedTable, stickyTableHeaderClassName } from '@/components/shared/table-surface'
import { TableSpacerRow, useVirtualTableRows } from '@/components/shared/virtual-table-rows'
import { Button } from '@/components/ui/button'
import { TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { RequestDetailSheet } from '@/features/observability/observability-components'
import { RequestEventDetailSheet } from '@/features/request-events/request-events-page'
import { operationErrorKey } from '@/lib/api/management/operation'
import type {
  RecordSource,
  SessionNode,
  TreeLookup,
  TurnLookup,
} from '@/lib/api/management/usage-session-tree'

import { SessionLookupUnavailable, shortSessionId } from './session-controls'
import { useSessionTree, useTurnDetails } from './use-session-tree'

function TurnDetails({
  turn,
  source,
  close,
}: {
  turn: TurnLookup
  source: RecordSource
  close: () => void
}) {
  const { t } = useTranslation()
  const { lookup, detail, id, setSelected, download, onDownloadRequestLog } = useTurnDetails(
    source,
    turn,
  )
  if (!id) {
    const results = lookup.data
    return (
      <div className="grid min-w-0 gap-2 rounded-md border p-3 text-sm" role="status">
        {lookup.isError ? (
          <>
            <p className="text-destructive">{t(operationErrorKey(lookup.error))}</p>
            <Button variant="outline" onClick={() => void lookup.refetch()}>
              {t('operationState.retry')}
            </Button>
          </>
        ) : lookup.isPending ? (
          t('operationState.loading')
        ) : results?.items.length ? (
          t('sessions.choices')
        ) : (
          t('sessions.noMatch')
        )}
        {results?.partial ? <p>{t('sessions.partial')}</p> : null}
        <div className="grid max-h-[32dvh] min-w-0 gap-2 overflow-y-auto">
          {results?.items.map((item) => (
            <Button key={item.id} variant="outline" onClick={() => setSelected(item.id)}>
              <span className="truncate">
                {[item.timestamp, item.model, item.requestId, item.id].filter(Boolean).join(' · ')}
              </span>
            </Button>
          ))}
        </div>
        <Button variant="text" onClick={close}>
          {t('close')}
        </Button>
      </div>
    )
  }
  const shared = {
    pending: detail.isPending,
    mutating: download.isPending,
    downloadingRequestLogId: download.variables?.requestId ?? null,
    isDownloadingRequestLog: download.isPending,
    onOpenChange: (open: boolean) => {
      if (!open) close()
    },
  }
  if (source === 'event')
    return (
      <RequestEventDetailSheet
        {...shared}
        detail={detail.data?.event ?? null}
        error={detail.error}
        onDownloadRequestLog={onDownloadRequestLog}
      />
    )
  const usage = detail.data?.usage
  const log = usage?.related?.requestLog
  return (
    <RequestDetailSheet
      {...shared}
      detail={usage}
      error={detail.error ? t(operationErrorKey(detail.error)) : null}
      onDownloadRequestLog={log?.available && log.requestId ? onDownloadRequestLog : undefined}
    />
  )
}

function Timeline({ node, source }: { node: SessionNode; source: RecordSource | null }) {
  const { t, i18n } = useTranslation()
  const [turn, setTurn] = useState<TurnLookup | null>(null)
  const scrollRef = useRef<HTMLDivElement>(null)
  const rows = useVirtualTableRows({
    rowCount: node.timeline.length,
    scrollRef,
    estimatedRowHeight: 62,
    resetKey: node.sessionId,
  })
  const showSecondary = useSecondaryColumns()
  const count = showSecondary ? 7 : 3
  const detailLabel = t('requestEventsPage.actions.viewDetail')
  const date = (time: string | null) =>
    time && Number.isFinite(Date.parse(time)) ? new Date(time).toLocaleString(i18n.language) : '—'
  return (
    <section className="grid min-w-0 content-start gap-3">
      <h2 className="font-medium">{t('sessions.timeline')}</h2>
      <p className="text-muted-foreground text-xs">
        {date(node.firstSeenAt)} – {date(node.lastSeenAt)} · {t('sessions.tokens')}{' '}
        {node.totalTokens?.toLocaleString(i18n.language) ?? '—'}
      </p>
      {!source ? <p className="text-muted-foreground text-sm">{t('sessions.noDetails')}</p> : null}
      {turn && source ? (
        <TurnDetails
          key={JSON.stringify(turn)}
          turn={turn}
          source={source}
          close={() => setTurn(null)}
        />
      ) : null}
      {node.timeline.length === 0 ? (
        <p>{t('operationState.empty')}</p>
      ) : (
        <ContainedTable
          containerRef={scrollRef}
          className="table-fixed sm:min-w-[1050px]"
          containerClassName="bg-card max-h-[58dvh] rounded-md border"
          aria-label={t('sessions.timeline')}
          aria-rowcount={node.timeline.length + 1}
        >
          <colgroup>
            <col />
            {showSecondary ? (
              <>
                <col className="w-48" />
                <col className="w-44" />
              </>
            ) : null}
            <col className="w-24" />
            {showSecondary ? (
              <>
                <col className="w-44" />
                <col className="w-32" />
              </>
            ) : null}
            <col className="table-action-column-1" />
          </colgroup>
          <TableHeader className={stickyTableHeaderClassName}>
            <TableRow variant="static" aria-rowindex={1}>
              <TableHead>{t('sessions.turn')}</TableHead>
              {showSecondary ? (
                <>
                  <TableHead>{t('requestEventsPage.detail.fields.requestId')}</TableHead>
                  <TableHead>{t('sessions.model')}</TableHead>
                </>
              ) : null}
              <TableHead>{t('sessions.status')}</TableHead>
              {showSecondary ? (
                <>
                  <TableHead className="text-right">{t('sessions.latency')}</TableHead>
                  <TableHead className="text-right">{t('sessions.tokens')}</TableHead>
                </>
              ) : null}
              <TableHead className="table-sticky-action-head table-action-column-1 text-right max-sm:px-0 max-sm:text-center">
                {t('requestEventsPage.table.columns.actions')}
              </TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            <TableSpacerRow height={rows.paddingTop} colSpan={count} />
            {rows.items.map(({ index, key }) => {
              const item = node.timeline[index]
              const { requestId, timestamp } = item
              return (
                <TableRow
                  key={key}
                  variant="resource"
                  data-index={index}
                  aria-rowindex={index + 2}
                  ref={rows.measureRow}
                >
                  <TableCell className="tabular-nums">
                    <p className="truncate">
                      #{item.turn ?? '—'}
                      {showSecondary ? '' : ' · ' + (item.model ?? '—')}
                    </p>
                    <p
                      className="text-muted-foreground truncate text-xs"
                      title={timestamp ?? undefined}
                    >
                      {date(timestamp)}
                    </p>
                  </TableCell>
                  {showSecondary ? (
                    <>
                      <TableCell className="truncate font-mono" title={requestId ?? undefined}>
                        {requestId ?? '—'}
                      </TableCell>
                      <TableCell>
                        <p className="truncate">{item.model ?? '—'}</p>
                        <p className="text-muted-foreground truncate text-xs">
                          {item.provider ?? '—'}
                        </p>
                      </TableCell>
                    </>
                  ) : null}
                  <TableCell>
                    <p className={item.failed ? 'text-destructive' : undefined}>
                      {t(item.failed ? 'sessions.failed' : 'sessions.success')}
                    </p>
                    <p className="text-muted-foreground text-xs">
                      {item.statusCode || '—'}
                      {item.upstreamStatusCode ? ' / ' + item.upstreamStatusCode : ''}
                    </p>
                  </TableCell>
                  {showSecondary ? (
                    <>
                      <TableCell className="text-right tabular-nums">
                        {item.latencyMs ?? '—'} / {item.ttftMs ?? '—'}
                      </TableCell>
                      <TableCell className="text-right tabular-nums">
                        {item.totalTokens?.toLocaleString(i18n.language) ?? '—'}
                      </TableCell>
                    </>
                  ) : null}
                  <TableCell className="table-sticky-action-cell table-action-column-1 text-right transition-colors">
                    <RowActions
                      menuLabel={requestId ?? t('sessions.detail')}
                      actions={[
                        {
                          id: 'detail',
                          label: detailLabel,
                          ariaLabel: requestId ? `${detailLabel} · ${requestId}` : undefined,
                          icon: Eye,
                          disabled: !source || !timestamp || !requestId,
                          onSelect: () => {
                            if (timestamp && requestId)
                              setTurn({ requestId, timestamp, sessionId: node.sessionId })
                          },
                        },
                      ]}
                    />
                  </TableCell>
                </TableRow>
              )
            })}
            <TableSpacerRow height={rows.paddingBottom} colSpan={count} />
          </TableBody>
        </ContainedTable>
      )}
    </section>
  )
}

function Nodes({
  nodes,
  active,
  onSelect,
}: {
  nodes: SessionNode[]
  active: SessionNode
  onSelect: (id: string) => void
}) {
  const { t } = useTranslation()
  const [collapsed, setCollapsed] = useState(new Set<string>())
  let hiddenAt = Infinity
  const visible = nodes.filter((node) => {
    if (node.depth > hiddenAt) return false
    hiddenAt = collapsed.has(node.sessionId) ? node.depth : Infinity
    return true
  })
  const ref = useRef<HTMLDivElement>(null)
  const rows = useVirtualTableRows({
    rowCount: visible.length,
    scrollRef: ref,
    estimatedRowHeight: 70,
  })
  return (
    <div
      ref={ref}
      className="max-h-[32dvh] min-w-0 overflow-auto rounded-md border lg:max-h-[68dvh]"
      aria-label={t('sessions.tree')}
      role="group"
    >
      <div style={{ height: rows.paddingTop }} />
      {rows.items.map(({ index }) => {
        const node = visible[index]
        const id = node.sessionId
        const hidden = collapsed.has(id)
        return (
          <div
            key={id}
            ref={rows.measureRow}
            data-index={index}
            style={{ paddingInlineStart: Math.min(6, node.depth) * 12 }}
            className={active === node ? 'bg-muted border-b' : 'border-b'}
          >
            <div className="flex min-w-0 items-center gap-1 p-1">
              {node.hasChildren ? (
                <Button
                  size="icon-md"
                  variant="text"
                  aria-expanded={!hidden}
                  aria-label={t('sessions.toggle', { id })}
                  onClick={() => {
                    const next = new Set(collapsed)
                    if (hidden) next.delete(id)
                    else next.add(id)
                    setCollapsed(next)
                  }}
                >
                  {hidden ? <ChevronRight /> : <ChevronDown />}
                </Button>
              ) : null}
              <div className="min-w-0 flex-1">
                <Button
                  variant="text"
                  className="max-w-full"
                  title={id}
                  aria-pressed={active === node}
                  onClick={() => onSelect(id)}
                >
                  <span className="truncate">{shortSessionId(id)}</span>
                </Button>
                <p className="text-muted-foreground px-2 pb-1 text-xs">
                  {[
                    t('sessions.node', {
                      count: node.requestCount ?? undefined,
                      failed: node.failedCount ?? '—',
                    }),
                    node.isFork ? t('sessions.fork') : null,
                    node.isCompaction ? t('sessions.compaction') : null,
                    node.kind,
                  ]
                    .filter(Boolean)
                    .join(' · ')}
                </p>
              </div>
            </div>
          </div>
        )
      })}
      <div style={{ height: rows.paddingBottom }} />
    </div>
  )
}

export function SessionTreePage({ by, id }: { by: TreeLookup; id: string }) {
  const { query, connectedAt, checking, connected, enabled, source, recordsView } = useSessionTree(
    by,
    id,
  )
  const [selected, setSelected] = useState<string | null>(null)
  const { t, i18n } = useTranslation()
  const { data } = query
  const node =
    data?.nodes.find((n) => n.sessionId === selected) ??
    data?.nodes.find((n) =>
      by === 'request' ? n.timeline.some((item) => item.requestId === id) : n.sessionId === id,
    ) ??
    data?.nodes[0]
  const format = (n: number | null) => n?.toLocaleString(i18n.language) ?? '—'
  return (
    <main className="grid min-w-0 gap-4">
      <header className="flex min-w-0 flex-col justify-between gap-2 sm:flex-row sm:items-center">
        <div className="min-w-0">
          <h1 className="text-xl font-semibold">{t('sessions.tree')}</h1>
          <p className="text-muted-foreground truncate font-mono text-xs" title={id}>
            {id}
          </p>
        </div>
        <div className="flex flex-col gap-2 sm:flex-row">
          {enabled && node ? (
            <Button variant="outline" asChild>
              <Link to="/admin/usage" search={{ view: recordsView, sessionId: node.sessionId }}>
                {t('sessions.records')}
              </Link>
            </Button>
          ) : null}
          {enabled ? (
            <Button
              variant="outline"
              disabled={query.isFetching}
              onClick={() => void query.refetch()}
            >
              <RefreshCw />
              {t('operationState.refresh')}
            </Button>
          ) : null}
        </div>
      </header>
      {checking || (enabled && query.isPending) ? (
        <p role="status">{t('operationState.loading')}</p>
      ) : !connected ? (
        <p role="status">{t('operationState.unavailable')}</p>
      ) : !enabled ? (
        <SessionLookupUnavailable />
      ) : query.error ? (
        <p role="alert" className="text-destructive">
          {t(operationErrorKey(query.error))}
        </p>
      ) : !node ? (
        <p role="status">{t('operationState.empty')}</p>
      ) : null}
      {enabled && data && node ? (
        <>
          {data.truncated ? (
            <p role="status" className="rounded-md border p-3 text-sm">
              {t('sessions.partial')}
            </p>
          ) : null}
          <div className="grid min-w-0 gap-1 text-sm">
            <p>
              {t('sessions.summary', {
                sessions: format(data.totalSessions),
                requests: format(data.totalRequests),
                tokens: format(data.totalTokens),
              })}
            </p>
            <p className="text-muted-foreground break-all">
              {t('sessions.rootSessionId')} · {data.rootSessionId ?? '—'}
            </p>
          </div>
          <div className="grid min-w-0 gap-4 lg:grid-cols-[18rem_minmax(0,1fr)]">
            <Nodes key={connectedAt} nodes={data.nodes} active={node} onSelect={setSelected} />
            <div className="grid min-w-0 content-start gap-2">
              <div className="flex min-w-0 items-center gap-2">
                <span className="min-w-0 font-mono text-sm break-all">{node.sessionId}</span>
                <CopyValueButton
                  value={node.sessionId}
                  copyLabel={t('requestEventsPage.detail.actions.copy')}
                  copiedLabel={t('requestEventsPage.detail.actions.copied')}
                />
              </div>
              <Timeline
                key={JSON.stringify([connectedAt, node.sessionId])}
                source={source}
                node={node}
              />
            </div>
          </div>
        </>
      ) : null}
    </main>
  )
}
