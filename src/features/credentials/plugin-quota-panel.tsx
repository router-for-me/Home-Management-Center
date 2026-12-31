import { useState } from 'react'

import { useTranslation } from 'react-i18next'

import { filterActionsClassName } from '@/components/shared/form-layout'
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
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { toManagementApiError } from '@/lib/api/management/client'
import type { CredentialResource } from '@/lib/api/management/credentials'
import { operationErrorKey } from '@/lib/api/management/operation'

import type { usePluginQuota } from './use-plugin-quota'

export function PluginQuotaPanel({
  actions,
  resource,
  disabled,
}: {
  resource: CredentialResource
  disabled: boolean
  actions: ReturnType<typeof usePluginQuota>
}) {
  const { t, i18n } = useTranslation()
  const { supported, resettable, providers, plugins, plugin, select, chosen, fetch, reset } =
    actions
  const [confirm, setConfirm] = useState<string | null>(null)
  const busy = disabled || actions.busy || fetch.isPending || reset.isPending
  const result = fetch.data
  const error = reset.error ?? fetch.error
  const failure = error ? toManagementApiError(error) : null
  const status = failure?.status
  const target = resource.name ?? resource.identifier
  return (
    <>
      <section className="mb-4 grid min-w-0 gap-3 rounded-md border p-3 text-sm">
        <h3 className="font-semibold">
          {t(resource.ownership === 'private' ? 'ownership.builtinQuota' : 'pluginQuota.title')}
        </h3>
        {resource.ownership === 'private' ? null : providers.isLoading ? (
          <p>{t('operationState.loading')}</p>
        ) : providers.error ? (
          <div className={filterActionsClassName}>
            <span>{t(operationErrorKey(providers.error))}</span>
            <Button variant="outline" disabled={busy} onClick={() => void providers.refetch()}>
              {t('operationState.retry')}
            </Button>
          </div>
        ) : !supported ? (
          <p>{t('operationState.unsupported')}</p>
        ) : null}
        {plugins.length && providers.data ? (
          <Select
            value={chosen ? 'id:' + chosen : 'auto'}
            disabled={busy}
            onValueChange={(v) => select(v === 'auto' ? null : v.slice(3))}
          >
            <SelectTrigger aria-label={t('pluginQuota.title')}>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="auto">{t('pluginQuota.auto')}</SelectItem>
              {plugins.map((id) => (
                <SelectItem value={'id:' + id} key={id}>
                  {t('pluginQuota.only', { id })}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        ) : null}
        {supported ? (
          <div className={filterActionsClassName}>
            <Button
              variant="outline"
              disabled={busy || resource.disabled}
              onClick={() => {
                reset.reset()
                fetch.mutate()
              }}
            >
              {t(fetch.isPending ? 'operationState.loading' : 'pluginQuota.fetch')}
            </Button>
            {resettable ? (
              <Button
                variant="destructiveText"
                disabled={busy || resource.disabled}
                onClick={() => setConfirm(plugin)}
              >
                {t('pluginQuota.reset')}
              </Button>
            ) : null}
          </div>
        ) : null}
        {actions.checkPlugin ? (
          <p role="alert">{t('pluginQuota.checkBeforeReset', { plugin: actions.checkPlugin })}</p>
        ) : null}
        {error ? (
          <p className="text-destructive" role="alert">
            {t(
              status === 501
                ? 'operationState.unsupported'
                : status === 502
                  ? 'pluginQuota.failed'
                  : status === 404
                    ? failure?.message === 'quota provider not found for plugin'
                      ? 'safetyMessages.pluginMissing'
                      : failure?.message === 'auth not found'
                        ? 'modelStates.missing'
                        : operationErrorKey(error, !!reset.error)
                    : operationErrorKey(error, !!reset.error),
            )}
          </p>
        ) : null}
        {reset.isSuccess ? <p role="status">{t('pluginQuota.done')}</p> : null}
        {result?.kind === 'async' ? (
          <p role="status">
            {t(
              'pluginQuota.' +
                (result.completion === 'settled'
                  ? result.status === 'success'
                    ? 'success'
                    : result.status === 'partial'
                      ? 'partial'
                      : 'failed'
                  : result.completion),
            )}
          </p>
        ) : null}
        {result?.kind === 'instant' ? (
          <div className="grid gap-1.5 wrap-anywhere">
            <p className="font-medium">
              {result.plan ||
                (!result.windows.length && !result.summary.length
                  ? t('operationState.empty')
                  : null)}
            </p>
            {result.summary.map((m, i) => (
              <p key={i}>
                {m.label} · {m.value?.toLocaleString(i18n.language) ?? '—'} {m.unit}
              </p>
            ))}
            {result.windows.map((w, i) => (
              <p key={i}>
                {w.label} ·{' '}
                {t('pluginQuota.remaining', {
                  value:
                    w.remaining?.toLocaleString(i18n.language, {
                      style: 'percent',
                      maximumFractionDigits: 2,
                    }) ?? '—',
                })}{' '}
                {w.reset && Number.isFinite(Date.parse(w.reset))
                  ? t('pluginQuota.until', {
                      value: new Date(w.reset).toLocaleString(i18n.language),
                    })
                  : null}
              </p>
            ))}
          </div>
        ) : null}
        <AlertDialog
          open={confirm !== null}
          onOpenChange={(v) => {
            if (!v) setConfirm(null)
          }}
        >
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>{t('pluginQuota.reset')}</AlertDialogTitle>
              <AlertDialogDescription>
                {t('pluginQuota.warn', { plugin: confirm, target })}
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel>{t('common.cancel')}</AlertDialogCancel>
              <AlertDialogAction
                disabled={busy || resource.disabled || !resettable || confirm !== plugin}
                onClick={() => reset.mutate()}
              >
                {t('operationState.confirm')}
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      </section>
      <h3 className="mb-2 text-sm font-semibold">{t('pluginQuota.snapshot')}</h3>
    </>
  )
}
