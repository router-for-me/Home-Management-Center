import { Loader2, RefreshCw } from 'lucide-react'
import { useTranslation } from 'react-i18next'

import { Button } from '@/components/ui/button'
import type { PrivateCredential, PrivateSession } from '@/lib/api/user/credentials'

import { privateError, usePrivateQuota } from './use-private-credentials'

export function PrivateCredentialDetail({
  session,
  item,
  refetch,
}: {
  session: PrivateSession
  item: PrivateCredential
  refetch: (options?: { cancelRefetch: boolean }) => Promise<unknown>
}) {
  const { t, i18n } = useTranslation()
  const { collect, watching, updated } = usePrivateQuota(session, item, refetch)
  const quota = item.quota
  const missing = t('emptyValue.notRecorded')
  const time = (value: string | null) =>
    value && Number.isFinite(Date.parse(value))
      ? new Date(value).toLocaleString(i18n.language)
      : missing
  const number = new Intl.NumberFormat(i18n.language, { maximumFractionDigits: 6 })
  const percent = new Intl.NumberFormat(i18n.language, {
    style: 'percent',
    maximumFractionDigits: 2,
  })
  const amount = (value: number | null, ratio: number | null) =>
    [value !== null ? number.format(value) : null, ratio !== null ? percent.format(ratio) : null]
      .filter(Boolean)
      .join(' · ') || missing
  const fields = [
    [t('modelStates.credentialId'), item.id],
    [t('privateCredentials.accountId'), item.accountId || missing],
    [t('credentialsPage.filters.status'), t(`privateStatus.${item.status}`)],
    [t('privateCredentials.enabled'), t(item.disabled ? 'common.disabled' : 'common.enabled')],
    [
      t('privateCredentials.service'),
      t(item.serviceAvailable ? 'privateCredentials.available' : 'privateCredentials.unavailable'),
    ],
    [
      t('keyScope.dedicated'),
      [item.maskedKey, item.keyId ? '#' + item.keyId : ''].filter(Boolean).join(' · ') || missing,
    ],
    [t('privateCredentials.created'), time(item.createdAt)],
    [t('credentialsPage.detail.fields.lastRefresh'), time(item.lastRefreshedAt)],
  ]
  return (
    <div className="grid gap-5">
      <dl className="grid grid-cols-[auto_1fr] gap-x-3 gap-y-2 text-sm">
        {fields.map(([label, value]) => (
          <div key={label} className="contents">
            <dt className="text-muted-foreground">{label}</dt>
            <dd className="min-w-0 text-right [overflow-wrap:anywhere]">{value}</dd>
          </div>
        ))}
      </dl>
      <div className="grid gap-3 border-t pt-4">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
          <h3 className="text-label">{t('upstreamPage.drawer.tabs.quota')}</h3>
          <Button
            size="md"
            variant="outline"
            disabled={
              collect.isPending || watching || quota?.status === 'unsupported' || item.disabled
            }
            onClick={() => collect.mutate()}
          >
            {collect.isPending || watching ? (
              <Loader2 aria-hidden className="animate-spin" />
            ) : (
              <RefreshCw aria-hidden />
            )}
            {t('credentialsPage.actions.collectQuota')}
          </Button>
        </div>
        {collect.error && (
          <p role="alert" className="text-destructive text-sm">
            {privateError(t, collect.error)}
          </p>
        )}
        {collect.isSuccess && (
          <p role="status" className="text-meta text-muted-foreground">
            {t(
              !collect.data
                ? 'pluginQuota.not-started'
                : watching
                  ? 'privateCredentials.queued'
                  : updated
                    ? 'privateCredentials.observed'
                    : 'pluginQuota.pending',
            )}
          </p>
        )}
        {!quota ? (
          <p className="text-meta text-muted-foreground">
            {t('upstreamPage.quota.status.unknown')}
          </p>
        ) : (
          <>
            <p className="text-label">
              {t(`upstreamPage.quota.status.${quota.status}`)} ·{' '}
              {t(`upstreamPage.quota.freshness.${quota.freshness}`)}
            </p>
            <p className="text-meta text-muted-foreground">
              {t('upstreamPage.quota.detail.observedAt')} · {time(quota.observedAt)}
            </p>
            <p className="text-meta text-muted-foreground">
              {t('upstreamPage.quota.window.resetAt')} · {time(quota.resetAt)}
            </p>
            {!quota.windows.length && (
              <p className="text-meta text-muted-foreground">{t('upstreamPage.quota.noWindows')}</p>
            )}
            {quota.windows.map((window, index) => (
              <section
                key={window.id + '-' + index}
                className="grid gap-2 rounded-md border p-3 text-sm"
              >
                <div className="flex items-baseline justify-between gap-2">
                  <h4 className="text-label min-w-0 break-all">
                    {window.id || t('upstreamPage.quota.window.labels.usage')}
                  </h4>
                  <span className="text-meta shrink-0">
                    {t(`upstreamPage.quota.status.${window.status}`)}
                  </span>
                </div>
                <dl className="grid grid-cols-[auto_1fr] gap-x-3 gap-y-1.5 tabular-nums">
                  <dt className="text-muted-foreground">{t('privateCredentials.unit')}</dt>
                  <dd className="text-right">{window.unit || missing}</dd>
                  <dt className="text-muted-foreground">{t('privateCredentials.limit')}</dt>
                  <dd className="text-right">
                    {window.unlimited
                      ? t('privateCredentials.unlimited')
                      : amount(window.limit, null)}
                  </dd>
                  <dt className="text-muted-foreground">{t('privateCredentials.used')}</dt>
                  <dd className="text-right">{amount(window.used, window.usedRatio)}</dd>
                  <dt className="text-muted-foreground">{t('privateCredentials.remaining')}</dt>
                  <dd className="text-right">
                    {window.unlimited
                      ? t('privateCredentials.unlimited')
                      : amount(window.remaining, window.remainingRatio)}
                  </dd>
                  <dt className="text-muted-foreground">{t('privateCredentials.duration')}</dt>
                  <dd className="text-right">
                    {window.seconds === null
                      ? missing
                      : t('privateCredentials.seconds', { value: number.format(window.seconds) })}
                  </dd>
                  <dt className="text-muted-foreground">
                    {t('upstreamPage.quota.window.resetAt')}
                  </dt>
                  <dd className="text-right">{time(window.resetAt)}</dd>
                </dl>
              </section>
            ))}
          </>
        )}
      </div>
    </div>
  )
}
