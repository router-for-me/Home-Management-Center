import { useState } from 'react'

import { useTranslation } from 'react-i18next'
import { toast } from 'sonner'

import { filterActionsClassName } from '@/components/shared/form-layout'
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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Skeleton } from '@/components/ui/skeleton'
import { useProxyAssignment } from '@/features/config/use-proxy-pools-workbench'
import { toManagementApiError } from '@/lib/api/management/client'
import { operationErrorKey } from '@/lib/api/management/operation'
import type { ProxyTarget } from '@/lib/api/management/proxy-pools'
import type { UserResource } from '@/lib/api/management/users'

export function ProxyAssignment({
  target,
  userBinding,
  privateCredential,
}: {
  target: ProxyTarget
  userBinding?: UserResource['proxyBinding']
  privateCredential?: boolean
}) {
  const { t } = useTranslation()
  const { pools, binding, mutation, standalone } = useProxyAssignment(target)
  const [selected, setSelected] = useState('')
  const [confirm, setConfirm] = useState<'assign' | 'release' | null>(null)
  const isUser = target.kind === 'user'
  const busy = mutation.isPending
  const proxy = isUser ? userBinding : binding.data
  const assigned = proxy?.proxyId
  const effective = isUser ? assigned : binding.data?.effectiveProxyId
  const items = pools.data?.items ?? []
  const failure = pools.error ?? (isUser ? null : binding.error)
  if (standalone) return null
  if (failure)
    return (
      <div className={filterActionsClassName} role="alert">
        <p className="text-destructive text-body">
          {t('assignment.proxy')} · {t(operationErrorKey(failure))}
        </p>
        <Button
          type="button"
          variant="outline"
          size="md"
          onClick={() => void (pools.error ? pools.refetch() : binding.refetch())}
        >
          {t('operationState.retry')}
        </Button>
      </div>
    )
  if (pools.isLoading || binding.isLoading) return <Skeleton className="h-16 w-full" />
  if (!pools.data?.stats)
    return <p className="text-muted-foreground text-meta">{t('assignment.unsupported')}</p>
  const summary = isUser
    ? (userBinding?.status ?? 'none')
    : assigned
      ? 'bound'
      : effective
        ? 'inherited'
        : privateCredential
          ? 'unbound'
          : 'configured'
  const releasing = confirm === 'release'
  // A user move keeps existing slots on the destination and cancels pending grants.
  const held = new Map<string, number>()
  for (const entry of userBinding?.assignments ?? []) {
    if (entry.proxyId && (entry.status === 'bound' || entry.status === 'reserved'))
      held.set(entry.proxyId, (held.get(entry.proxyId) ?? 0) + 1)
  }
  const needed = Math.max(1, userBinding?.credentialCount ?? 1)
  const options = items.map((item) => {
    const available = item.enabled && item.health !== 'failed'
    const slots = item.slots
    const free = slots
      ? Math.min(slots.remaining, slots.capacity - slots.credentials - slots.reserved) +
        (held.get(item.id) ?? 0)
      : 0
    // Pinning an already counted public exit consumes no additional capacity.
    const counted = !isUser && item.id === effective
    const assignable =
      available &&
      (counted || (!!item.slots?.capacity && item.lastTestResult !== 'failed' && free >= needed))
    return { item, assignable }
  })
  const chosen = options.find(({ item, assignable }) => item.id === selected && assignable)?.item
  const unchanged = selected === assigned && summary !== 'reserved'

  async function apply() {
    if (!releasing && !chosen) return
    try {
      await mutation.mutateAsync(releasing ? null : selected)
      toast.success(t('assignment.updated'))
      setSelected('')
    } catch (cause) {
      const error = toManagementApiError(cause)
      toast.error(
        t(
          error.backendCode === 'reload_failed'
            ? 'assignment.reload'
            : error.backendCode === 'proxy_unavailable'
              ? 'pool.unavailable'
              : operationErrorKey(cause, true),
        ),
      )
    } finally {
      setConfirm(null)
    }
  }

  return (
    <section className="text-body grid min-w-0 gap-3 border-y py-3">
      <div className="grid gap-1 wrap-anywhere">
        <h3 className="text-label">{t('assignment.proxy')}</h3>
        <p>
          {t(`assignment.${summary}`)}
          {effective && (
            <>
              {' '}
              · {proxy?.proxyName} <span className="text-code">{effective}</span>
            </>
          )}
        </p>
        {userBinding && (
          <>
            <p className="text-muted-foreground text-meta">
              {t('assignment.accounts', { count: userBinding.credentialCount ?? 0 })}
            </p>
            {userBinding.assignments.map((item, index) => (
              <div key={item.credentialId ?? index} className="grid gap-1 border-t py-2">
                <p>
                  {item.credentialId ? (
                    <span className="text-code select-all">{item.credentialId}</span>
                  ) : (
                    t('assignment.reserved')
                  )}
                </p>
                <p className="text-meta text-muted-foreground">
                  {t(`assignment.${item.status}`)} {item.proxyName || item.proxyId}
                  {item.proxyId && <> · {t(item.enabled ? 'common.enabled' : 'common.disabled')}</>}
                  {item.health && <> · {t(`configPage.proxyPools.testResults.${item.health}`)}</>}
                  {item.reservedUntil && (
                    <>
                      {' '}
                      ·{' '}
                      {t('assignment.until', {
                        time: new Date(item.reservedUntil).toLocaleString(),
                      })}
                    </>
                  )}
                </p>
              </div>
            ))}
          </>
        )}
      </div>
      {items.length ? (
        <Select value={selected} onValueChange={setSelected} disabled={busy}>
          <SelectTrigger aria-label={t('assignment.choose')}>
            <SelectValue placeholder={t('assignment.choose')} />
          </SelectTrigger>
          <SelectContent>
            {options.map(({ item, assignable }) => (
              <SelectItem key={item.id} value={item.id} disabled={!assignable}>
                {item.name} · {item.id} ·{' '}
                {t('assignment.remaining', { count: item.slots?.remaining ?? 0 })} ·{' '}
                {item.enabled
                  ? t(`configPage.proxyPools.testResults.${item.health}`)
                  : t('common.disabled')}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      ) : (
        <p className="text-muted-foreground text-meta">{t('configPage.proxyPools.empty')}</p>
      )}
      <div className={filterActionsClassName}>
        <Button
          type="button"
          size="md"
          variant="outline"
          disabled={busy || !chosen || unchanged}
          onClick={() => setConfirm('assign')}
        >
          {t(
            isUser && userBinding?.credentialCount === 0
              ? 'assignment.prefer'
              : 'assignment.assign',
          )}
        </Button>
        {(assigned || isUser) && (
          <Button
            type="button"
            size="md"
            variant="destructiveText"
            disabled={busy}
            onClick={() => setConfirm('release')}
          >
            {t(isUser ? 'assignment.hold' : 'assignment.release')}
          </Button>
        )}
      </div>
      <AlertDialog
        open={!!confirm}
        onOpenChange={(open) => {
          if (!open && !busy) setConfirm(null)
        }}
      >
        <AlertDialogContent className="max-h-[90dvh] overflow-auto">
          <AlertDialogHeader>
            <AlertDialogTitle>
              {t(releasing ? 'assignment.release' : 'assignment.assign')}
            </AlertDialogTitle>
            <AlertDialogDescription className="wrap-anywhere">
              {target.id}{' '}
              {releasing ? null : (
                <>
                  → {chosen?.name} ({selected})
                </>
              )}
              <br />
              {t(
                releasing
                  ? isUser
                    ? 'assignment.releaseUser'
                    : privateCredential
                      ? 'assignment.releasePrivate'
                      : 'assignment.releasePublic'
                  : isUser
                    ? userBinding?.credentialCount === 0
                      ? 'assignment.preferenceHint'
                      : 'assignment.moveUser'
                    : 'assignment.move',
              )}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={busy}>{t('common.cancel')}</AlertDialogCancel>
            <Button
              type="button"
              variant={releasing ? 'destructive' : 'default'}
              disabled={busy || (!releasing && !chosen)}
              onClick={() => void apply()}
            >
              {t('operationState.confirm')}
            </Button>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </section>
  )
}
