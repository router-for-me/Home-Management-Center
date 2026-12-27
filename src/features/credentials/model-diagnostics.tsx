import { useState } from 'react'

import { useQuery } from '@tanstack/react-query'

import { ScanSearch } from 'lucide-react'
import { useTranslation } from 'react-i18next'

import { fieldClassName, formGridClassName } from '@/components/shared/form-layout'
import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { useManagementSession } from '@/features/observability/use-management-session'
import { toManagementApiError } from '@/lib/api/management/client'
import { type StateFilters, fetchModelStates } from '@/lib/api/management/credential-model-states'
import { type CredentialResource, getCredentialCooldownId } from '@/lib/api/management/credentials'
import { operationErrorKey } from '@/lib/api/management/operation'

function useModelStates(id: string | undefined, filters: StateFilters | null) {
  const { connected, session, connectedAt } = useManagementSession()
  return useQuery({
    queryKey: ['credential-model-states', session.baseUrl, connectedAt, id, filters],
    enabled: connected && filters !== null,
    retry: false,
    refetchOnWindowFocus: false,
    queryFn: ({ signal }) => fetchModelStates(session, id, filters ?? {}, signal),
  })
}

export function ModelDiagnostics({ resource }: { resource?: CredentialResource }) {
  const { t, i18n } = useTranslation()
  const id = resource ? (getCredentialCooldownId(resource) ?? undefined) : undefined
  const [draft, setDraft] = useState<StateFilters>({})
  const [filters, setFilters] = useState<StateFilters | null>(null)
  const query = useModelStates(id, filters)
  const [page, setPage] = useState(0)
  const { data } = query
  const results =
    data?.credentials.flatMap((credential) =>
      credential.models.map((model) => ({ credential, model })),
    ) ?? []
  const start = page * 30
  const error = query.error ? toManagementApiError(query.error) : null
  const date = (time: string) =>
    Number.isFinite(Date.parse(time)) ? new Date(time).toLocaleString(i18n.language) : time
  const [previous, setPrevious] = useState('')
  const node = data ? (data.ip ?? '—') + ':' + (data.port ?? '—') : ''
  return (
    <section className="mb-3 grid min-w-0 gap-3 rounded-lg border p-3 text-sm">
      {resource ? <h3 className="font-medium">{t('modelStates.title')}</h3> : null}
      {resource && !id ? (
        <span>{t('operationState.unsupported')}</span>
      ) : (
        <form
          className="grid gap-2"
          onSubmit={(e) => {
            e.preventDefault()
            setPage(0)
            setPrevious(node)
            if (filters === draft) void query.refetch()
            else setFilters(draft)
          }}
        >
          <div className={formGridClassName}>
            {(resource
              ? (['model'] as const)
              : (['model', 'provider', 'credentialId'] as const)
            ).map((key) => (
              <label key={key} className={fieldClassName}>
                <span>{t('modelStates.' + key)}</span>
                <Input
                  value={draft[key] ?? ''}
                  onChange={(e) => setDraft({ ...draft, [key]: e.target.value })}
                />
              </label>
            ))}
          </div>
          <Button
            type="submit"
            variant="outline"
            disabled={
              query.isFetching || (!resource && !Object.values(draft).some((s) => s.trim()))
            }
          >
            {t(query.isFetching ? 'operationState.loading' : 'modelStates.query')}
          </Button>
        </form>
      )}
      {error ? (
        <p role="alert" className="text-destructive">
          {t(
            error.backendCode === 'credential_not_found'
              ? 'modelStates.missing'
              : error.status === 503
                ? 'modelStates.notReady'
                : operationErrorKey(query.error),
          )}
        </p>
      ) : null}
      {data ? (
        <>
          <p className="text-muted-foreground text-xs">
            {t('modelStates.snapshot', { node, time: date(data.observedAt) })}
            {previous && previous !== node ? ' · ' + t('modelStates.switched') : null}
          </p>
          {results.length === 0 ? <span>{t('operationState.empty')}</span> : null}
          {results.slice(start, start + 30).map(({ credential: c, model: m }, i) => {
            const reason = ['none', 'disabled', 'cooldown', 'other'].includes(m.reason)
              ? t('modelStates.' + m.reason)
              : m.reason
            return (
              <div key={i} className="grid gap-1 border-t pt-2 wrap-anywhere">
                {!resource ? (
                  <p className="text-muted-foreground text-xs">
                    {[c.provider, c.label, c.id].filter(Boolean).join(' · ')}
                  </p>
                ) : null}
                <strong>{m.model}</strong>
                <span className={m.blocked ? 'text-warning-foreground' : ''}>
                  {!m.registered
                    ? t('modelStates.history')
                    : m.blocked
                      ? t('modelStates.blocked') + ' · ' + reason
                      : t('modelStates.none')}
                  {c.refreshBlocked ? ' · ' + t('modelStates.refresh') : null}
                </span>
                {m.blocked ? (
                  <span>
                    {m.retryAt
                      ? t('modelStates.retry', { time: date(m.retryAt) })
                      : t('modelStates.noTime')}{' '}
                    {m.remaining}
                  </span>
                ) : null}
                <p className="text-muted-foreground text-xs">
                  {t('modelStates.detail', {
                    upstream: m.upstream ?? '—',
                    key: m.key ?? '—',
                    status:
                      [m.history, m.httpStatus != null ? 'HTTP ' + m.httpStatus : null, m.errorCode]
                        .filter(Boolean)
                        .join(' · ') || '—',
                  })}
                </p>
              </div>
            )
          })}
          {results.length > 30 || page > 0 ? (
            <div className="flex flex-col gap-2 sm:flex-row">
              <Button variant="outline" disabled={!page} onClick={() => setPage(page - 1)}>
                {t('modelStates.back')}
              </Button>
              <Button
                variant="outline"
                disabled={start + 30 >= results.length}
                onClick={() => setPage(page + 1)}
              >
                {t('modelStates.more')}
              </Button>
            </div>
          ) : null}
        </>
      ) : null}
    </section>
  )
}

export function ModelDiagnosticsDialog() {
  const { t } = useTranslation()
  const [open, setOpen] = useState(false)
  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <Button variant="outline" onClick={() => setOpen(true)}>
        <ScanSearch />
        {t('modelStates.title')}
      </Button>
      <DialogContent closeLabel={t('close')} className="max-h-[90dvh] overflow-y-auto sm:max-w-2xl">
        <DialogHeader>
          <DialogTitle>{t('modelStates.title')}</DialogTitle>
          <DialogDescription>{t('modelStates.help')}</DialogDescription>
        </DialogHeader>
        <ModelDiagnostics />
      </DialogContent>
    </Dialog>
  )
}
