import { useState } from 'react'

import { Timer } from 'lucide-react'
import { useTranslation } from 'react-i18next'

import { fieldClassName } from '@/components/shared/form-layout'
import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { toManagementApiError } from '@/lib/api/management/client'
import { operationErrorKey } from '@/lib/api/management/operation'

import { useTransactionDetails } from './use-transaction-details'

export function TransactionControl() {
  const { t, i18n } = useTranslation()
  const [open, setOpen] = useState(false)
  const [duration, setDuration] = useState('600')
  const { query, update, remaining } = useTransactionDetails()
  const { data } = query
  const valid = /^\d+$/.test(duration) && Number(duration) > 0 && Number(duration) <= 86400
  const state = query.isError
    ? t(operationErrorKey(query.error))
    : query.isPending
      ? t('operationState.loading')
      : !data
        ? t('operationState.unsupported')
        : data.enabled && data.expiresAt === null
          ? t('operationState.invalid')
          : remaining === 0
            ? t(query.isFetching ? 'transactions.check' : 'transactions.expired')
            : !data.enabled
              ? t('transactions.off')
              : data.effective
                ? t('transactions.active')
                : t('transactions.inactive')
  const time =
    remaining === null
      ? null
      : remaining === 0
        ? null
        : [Math.floor(remaining / 3600), Math.floor(remaining / 60) % 60, remaining % 60]
            .map((part) => String(part).padStart(2, '0'))
            .join(':')
  return (
    <Dialog
      open={open}
      onOpenChange={(next) => {
        if (!update.isPending) {
          setOpen(next)
          if (next) {
            update.reset()
            setDuration('600')
            void query.refetch()
          }
        }
      }}
    >
      <div className="grid min-w-0 gap-1 sm:max-w-72">
        <Button
          variant="outline"
          onClick={() => {
            setOpen(true)
            update.reset()
            setDuration('600')
            void query.refetch()
          }}
        >
          <Timer aria-hidden="true" />
          <span className="truncate">{t('transactions.title')}</span>
          {!query.isError && data?.enabled && time ? ' · ' + time : null}
        </Button>
        <span role="status" className="text-muted-foreground text-center text-xs wrap-anywhere">
          {state}
        </span>
      </div>
      <DialogContent closeLabel={t('close')} className="max-h-[90dvh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>{t('transactions.title')}</DialogTitle>
          <DialogDescription>{t('transactions.help')}</DialogDescription>
        </DialogHeader>
        <div role="status">{state}</div>
        {query.isError && query.dataUpdatedAt > 0 ? (
          <p className="text-muted-foreground text-sm">
            {t('safetyMessages.last', {
              time: new Date(query.dataUpdatedAt).toLocaleString(i18n.language),
            })}
          </p>
        ) : null}
        {query.isError ? null : data?.enabled ? (
          <div className="grid gap-2 text-sm">
            {!data.effective ? (
              <p className="text-warning-foreground">{t('transactions.debug')}</p>
            ) : null}
            {data.expiresAt !== null ? (
              <p>
                {t('transactions.until', {
                  time: new Date(data.expiresAt).toLocaleString(i18n.language),
                })}
                {time ? ' · ' + time : null}
              </p>
            ) : (
              <p>{t('operationState.invalid')}</p>
            )}
          </div>
        ) : data ? (
          <label className={fieldClassName}>
            <span>{t('transactions.duration')}</span>
            <Input
              type="number"
              value={duration}
              min={1}
              max={86400}
              step={1}
              aria-invalid={!valid}
              onChange={(e) => setDuration(e.target.value)}
            />
          </label>
        ) : null}
        {update.isError ? (
          <p role="alert" className="text-destructive text-sm">
            {t(
              toManagementApiError(update.error).backendCode === 'invalid_duration'
                ? 'safetyMessages.invalidDuration'
                : operationErrorKey(update.error, true),
            )}
          </p>
        ) : null}
        <DialogFooter>
          <Button
            variant="outline"
            disabled={update.isPending || query.isFetching}
            onClick={() => {
              update.reset()
              void query.refetch()
            }}
          >
            {t('operationState.refresh')}
          </Button>
          {data ? (
            <Button
              disabled={
                query.isError || query.isFetching || update.isPending || (!data.enabled && !valid)
              }
              onClick={() =>
                update.mutate(data.enabled ? null : Number(duration), {
                  onSuccess: () => setOpen(false),
                })
              }
            >
              {t(data.enabled ? 'transactions.disable' : 'transactions.enable')}
            </Button>
          ) : null}
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
