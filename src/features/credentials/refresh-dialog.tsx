import { useTranslation } from 'react-i18next'

import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { toManagementApiError } from '@/lib/api/management/client'
import type { RefreshTarget } from '@/lib/api/management/credential-actions'
import type { CredentialFilters } from '@/lib/api/management/credentials'
import { operationErrorKey } from '@/lib/api/management/operation'

import type { useCredentialWorkbench } from './use-credential-workbench'

export function RefreshDialog({
  refresh,
  filters,
  targets,
  filtered,
  count,
  open,
  close,
}: {
  refresh: ReturnType<typeof useCredentialWorkbench>['refreshTokens']
  filters?: CredentialFilters
  targets?: RefreshTarget[]
  filtered: boolean
  count: number
  open: boolean
  close: () => void
}) {
  const { t } = useTranslation()
  const rows = refresh.data
  const success = rows?.filter((row) => row.success).length ?? 0
  const error = refresh.error ? toManagementApiError(refresh.error) : null
  return (
    <Dialog
      open={open}
      onOpenChange={(v) => {
        if (!v && !refresh.isPending) close()
      }}
    >
      <DialogContent
        closeLabel={t('close')}
        showCloseButton={!refresh.isPending}
        className="max-h-[90dvh] overflow-auto"
      >
        <DialogHeader>
          <DialogTitle>
            {t(filtered ? 'ownership.refresh' : 'credentialActions.refreshAll')}
          </DialogTitle>
          <DialogDescription>
            {filtered ? t('ownership.scope', { count }) : t('credentialActions.scope')}
          </DialogDescription>
        </DialogHeader>
        {refresh.isPending ? (
          <p role="status">{t('credentialActions.refreshing')}</p>
        ) : error ? (
          <p role="alert">
            {t(
              error.status === 503
                ? 'operationState.unavailable'
                : operationErrorKey(refresh.error, true),
            )}
          </p>
        ) : rows ? (
          <>
            <p>
              {rows.length
                ? t('credentialActions.count', {
                    total: rows.length,
                    success,
                    failed: rows.length - success,
                  })
                : t('credentialActions.none')}
            </p>
            <ul className="grid max-h-[48dvh] gap-1 overflow-auto">
              {rows.map((row, i) => (
                <li key={i} className="flex gap-3 border-b py-2 text-sm">
                  <span className="min-w-0 flex-1 wrap-anywhere">{row.id}</span>
                  <span className={row.success ? 'text-success-foreground' : 'text-destructive'}>
                    {t(row.success ? 'credentialActions.done' : 'credentialActions.failed')}
                  </span>
                </li>
              ))}
            </ul>
          </>
        ) : null}
        <DialogFooter>
          <Button variant="outline" disabled={refresh.isPending} onClick={close}>
            {t(refresh.isIdle ? 'common.cancel' : 'close')}
          </Button>
          {refresh.isIdle ? (
            <Button
              disabled={!count || targets?.length === 0}
              onClick={() => refresh.mutate(targets ?? { all: true, filters })}
            >
              {t('operationState.confirm')}
            </Button>
          ) : null}
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
