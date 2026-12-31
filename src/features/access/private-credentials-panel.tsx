import { useRef, useState } from 'react'

import { Eye, KeyRound, Loader2, LogIn, Plus, Power, RefreshCw, Trash2 } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { toast } from 'sonner'

import {
  DrawerScaffoldBody,
  DrawerScaffoldContent,
  DrawerScaffoldFooter,
  DrawerScaffoldHeader,
} from '@/components/shared/drawer-scaffold'
import { TableEmptyState } from '@/components/shared/empty-state'
import { RowActions } from '@/components/shared/row-actions'
import { useSecondaryColumns } from '@/components/shared/table-columns'
import {
  ContainedTable,
  TableSurface,
  TableSurfaceHeader,
  stickyTableHeaderClassName,
} from '@/components/shared/table-surface'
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
import { Sheet, SheetDescription, SheetTitle } from '@/components/ui/sheet'
import { Skeleton } from '@/components/ui/skeleton'
import { TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import type { PrivateCredential } from '@/lib/api/user/credentials'
import { cn } from '@/lib/utils'

import { PrivateCredentialDetail } from './private-credential-detail'
import { PrivateKeyDialog } from './private-key-dialog'
import { PrivateLoginDrawer } from './private-login-drawer'
import { privateError, usePrivateCredentials } from './use-private-credentials'

type Operation =
  | { kind: 'login' | 'key'; item: PrivateCredential | null }
  | { kind: 'enable' | 'disable' | 'delete'; item: PrivateCredential }

export function PrivateCredentialsPanel({ providers }: { providers: string[] }) {
  const { t } = useTranslation()
  const { list, detail, detailId, setDetailId, change, session, refresh } = usePrivateCredentials()
  const [operation, setOperation] = useState<Operation | null>(null)
  const items = list.data ?? []
  const showSecondary = useSecondaryColumns()
  const scrollRef = useRef<HTMLDivElement>(null)
  const rows = useVirtualTableRows({ rowCount: items.length, scrollRef, estimatedRowHeight: 68 })
  const colSpan = showSecondary ? 5 : 3
  const close = () => setOperation(null)
  const confirm =
    operation &&
    (operation.kind === 'disable' || operation.kind === 'enable' || operation.kind === 'delete')
      ? operation
      : null

  function requestLogin(item: PrivateCredential) {
    setOperation({ kind: 'login', item })
    setDetailId(null)
  }
  function keyDialog(item: PrivateCredential | null) {
    setOperation({ kind: 'key', item })
    setDetailId(null)
  }
  function renewAction(item: PrivateCredential) {
    const kimi = item.provider === 'kimi' || item.provider === 'kimi-ai'
    return {
      id: 'renew',
      label: t(kimi ? 'privateLogin.addAgain' : 'privateLogin.renew'),
      icon: LogIn,
      disabled: !providers.includes(item.provider),
      onSelect: () => requestLogin(item),
    }
  }
  const selected = detail.data
  const renewal = selected && renewAction(selected)
  const target = operation?.item
  const addAgain = target?.provider === 'kimi' || target?.provider === 'kimi-ai'

  return (
    <TableSurface className="min-w-0">
      <TableSurfaceHeader
        title={t('privateCredentials.title')}
        titleClassName="md:max-w-prose"
        description={t('privateCredentials.description')}
        className="md:flex-col lg:flex-row"
        actionsClassName="flex-col flex-nowrap sm:flex-row"
        actions={
          <>
            <Button
              size="md"
              variant="outline"
              disabled={list.isFetching}
              onClick={() => void list.refetch()}
            >
              {list.isFetching ? (
                <Loader2 className="animate-spin" aria-hidden />
              ) : (
                <RefreshCw aria-hidden />
              )}
              {t('privateCredentials.refresh')}
            </Button>
            <Button size="md" variant="outline" onClick={() => keyDialog(null)}>
              <KeyRound aria-hidden />
              {t('keyScope.private_pool')}
            </Button>
            <Button
              size="md"
              disabled={!providers.length}
              onClick={() => setOperation({ kind: 'login', item: null })}
            >
              <Plus aria-hidden />
              {t('privateLogin.add')}
            </Button>
          </>
        }
      />
      {!providers.length && (
        <p className="text-muted-foreground text-meta px-4 pt-3">{t('privateLogin.noProviders')}</p>
      )}
      {list.isLoading ? (
        <Skeleton className="m-4 h-24" />
      ) : list.error ? (
        <TableEmptyState
          kind="error"
          title={t('privateCredentials.loadFailed')}
          description={privateError(t, list.error)}
          action={
            <Button variant="outline" size="md" onClick={() => void list.refetch()}>
              {t('credentialsPage.error.retry')}
            </Button>
          }
        />
      ) : items.length === 0 ? (
        <TableEmptyState
          title={t('privateCredentials.empty')}
          description={t('privateCredentials.emptyHint')}
        />
      ) : (
        <ContainedTable
          containerRef={scrollRef}
          containerClassName="max-h-[55dvh]"
          className={cn('table-fixed', showSecondary && 'min-w-[910px]')}
        >
          <colgroup>
            <col />
            <col className="w-30 sm:w-36" />
            {showSecondary && <col className="w-36" />}
            {showSecondary && <col className="w-40" />}
            <col className="table-action-column-3" />
          </colgroup>
          <TableHeader className={stickyTableHeaderClassName}>
            <TableRow>
              <TableHead>{t('credentialsPage.detail.fields.account')}</TableHead>
              <TableHead>{t('privateCredentials.service')}</TableHead>
              {showSecondary && <TableHead>{t('keyScope.dedicated')}</TableHead>}
              {showSecondary && <TableHead>{t('upstreamPage.drawer.tabs.quota')}</TableHead>}
              <TableHead className="table-sticky-action-head table-action-column-3 text-right">
                <span className={showSecondary ? undefined : 'sr-only'}>
                  {t('userWorkspace.keys.table.actions')}
                </span>
              </TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            <TableSpacerRow height={rows.paddingTop} colSpan={colSpan} />
            {rows.items.map((row) => {
              const item = items[row.index]
              if (!item) return null
              return (
                <TableRow
                  key={item.id}
                  data-index={row.index}
                  ref={rows.measureRow}
                  variant="resource"
                >
                  <TableCell>
                    <p className="text-label truncate" title={item.name}>
                      {item.name}
                    </p>
                    <p className="text-meta text-muted-foreground truncate">
                      {item.provider} · {t(`privateStatus.${item.status}`)}
                    </p>
                  </TableCell>
                  <TableCell>
                    <p
                      className={cn(
                        'text-meta',
                        item.serviceAvailable
                          ? 'text-success'
                          : 'text-warning-foreground dark:text-warning',
                      )}
                    >
                      {t(
                        item.serviceAvailable
                          ? 'privateCredentials.available'
                          : 'privateCredentials.unavailable',
                      )}
                    </p>
                    <p className="text-meta text-muted-foreground">
                      {t(item.disabled ? 'common.disabled' : 'common.enabled')}
                    </p>
                  </TableCell>
                  {showSecondary && (
                    <TableCell className="font-mono">
                      {item.maskedKey || t('emptyValue.notRecorded')}
                    </TableCell>
                  )}
                  {showSecondary && (
                    <TableCell>
                      <p className="text-meta">
                        {t(`upstreamPage.quota.status.${item.quota?.status ?? 'unknown'}`)}
                      </p>
                      {item.quota && (
                        <p className="text-meta text-muted-foreground">
                          {t(`upstreamPage.quota.freshness.${item.quota.freshness}`)}
                        </p>
                      )}
                    </TableCell>
                  )}
                  <TableCell className="table-sticky-action-cell table-action-column-3 text-right">
                    <RowActions
                      menuLabel={item.name}
                      actions={[
                        {
                          id: 'detail',
                          icon: Eye,
                          label: t('credentialsPage.actions.detail'),
                          onSelect: () => setDetailId(item.id),
                        },
                        {
                          id: 'key',
                          icon: KeyRound,
                          label: t('userWorkspace.keys.table.key'),
                          onSelect: () => keyDialog(item),
                        },
                        renewAction(item),
                        {
                          id: 'toggle',
                          icon: Power,
                          label: t(
                            item.disabled
                              ? 'privateCredentials.enable'
                              : 'privateCredentials.disable',
                          ),
                          onSelect: () =>
                            setOperation({ kind: item.disabled ? 'enable' : 'disable', item }),
                        },
                        {
                          id: 'delete',
                          icon: Trash2,
                          tone: 'destructive',
                          label: t('credentialsPage.actions.delete'),
                          onSelect: () => setOperation({ kind: 'delete', item }),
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
      )}
      {detailId && (
        <Sheet
          open
          onOpenChange={(open) => {
            if (!open) setDetailId(null)
          }}
        >
          <DrawerScaffoldContent closeLabel={t('privateCredentials.close')} className="sm:max-w-xl">
            <DrawerScaffoldHeader>
              <SheetTitle>{t('credentialsPage.detail.title')}</SheetTitle>
              <SheetDescription className="break-all">
                {selected ? selected.provider + ' · ' + selected.name : detailId}
              </SheetDescription>
            </DrawerScaffoldHeader>
            <DrawerScaffoldBody>
              {detail.isLoading ? (
                <Skeleton className="h-48" />
              ) : detail.error ? (
                <TableEmptyState
                  kind="error"
                  title={t('privateCredentials.loadFailed')}
                  description={privateError(t, detail.error)}
                  action={
                    <Button variant="outline" onClick={() => void detail.refetch()}>
                      {t('credentialsPage.error.retry')}
                    </Button>
                  }
                />
              ) : (
                selected && (
                  <PrivateCredentialDetail
                    key={selected.id}
                    item={selected}
                    session={session}
                    refetch={detail.refetch}
                  />
                )
              )}
            </DrawerScaffoldBody>
            {selected && renewal && !detail.error && (
              <DrawerScaffoldFooter>
                <Button variant="outline" disabled={renewal.disabled} onClick={renewal.onSelect}>
                  <LogIn aria-hidden />
                  {renewal.label}
                </Button>
                <Button onClick={() => keyDialog(selected)}>
                  <KeyRound aria-hidden />
                  {t('keyScope.dedicated')}
                </Button>
              </DrawerScaffoldFooter>
            )}
          </DrawerScaffoldContent>
        </Sheet>
      )}
      {operation?.kind === 'key' && (
        <PrivateKeyDialog
          session={session}
          item={items.find((item) => item.id === operation.item?.id) ?? operation.item}
          refresh={refresh}
          onClose={close}
        />
      )}
      {operation?.kind === 'login' && (
        <PrivateLoginDrawer
          session={session}
          providers={providers}
          renewal={addAgain ? null : operation.item}
          initialProvider={target?.provider}
          refresh={refresh}
          onClose={close}
          onComplete={(id) => {
            close()
            setDetailId(id)
            toast.success(t('privateLogin.complete'))
          }}
        />
      )}
      {confirm && (
        <AlertDialog
          open
          onOpenChange={(open) => {
            if (!open && !change.isPending) close()
          }}
        >
          <AlertDialogContent className="max-h-[90dvh] overflow-y-auto">
            <AlertDialogHeader>
              <AlertDialogTitle>{t(`privateCredentials.${confirm.kind}`)}</AlertDialogTitle>
              <AlertDialogDescription className="wrap-anywhere">
                {t(`privateCredentials.${confirm.kind}Hint`, { name: confirm.item.name })}
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel disabled={change.isPending}>
                {t('common.cancel')}
              </AlertDialogCancel>
              <Button
                variant={confirm.kind === 'delete' ? 'destructive' : 'default'}
                disabled={change.isPending}
                onClick={() =>
                  change.mutate(
                    { id: confirm.item.id, action: confirm.kind },
                    {
                      onSuccess: () => {
                        close()
                        toast.success(t('privateCredentials.changed'))
                      },
                      onError: (error) => {
                        close()
                        toast.error(privateError(t, error))
                      },
                    },
                  )
                }
              >
                {change.isPending && <Loader2 aria-hidden className="animate-spin" />}
                {t(`privateCredentials.${confirm.kind}`)}
              </Button>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      )}
    </TableSurface>
  )
}
