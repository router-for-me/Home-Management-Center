import { useState } from 'react'

import { Copy, Eye, EyeOff, Loader2, Plus, RotateCw, Trash2 } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { toast } from 'sonner'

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
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { isUserApiError } from '@/lib/api/user/client'
import type { PrivateCredential, PrivateSession } from '@/lib/api/user/credentials'

import { privateError, usePrivateKey } from './use-private-credentials'

export function PrivateKeyDialog({
  session,
  item,
  refresh,
  onClose,
}: {
  session: PrivateSession
  item: PrivateCredential | null
  refresh: () => void
  onClose: () => void
}) {
  const { t } = useTranslation()
  const [confirm, setConfirm] = useState<'revoke' | 'rotate' | null>(null)
  const { action, key, exists, hide } = usePrivateKey(session, item?.id ?? null, refresh)
  const busy = action.isPending
  const missing = !item && exists === false
  const missingError = missing && isUserApiError(action.error) && action.error.code === 'not_found'
  const operation = action.variables

  async function copy() {
    if (!key) return
    try {
      await navigator.clipboard.writeText(key.secret)
      toast.success(t('userWorkspace.toast.copied'))
    } catch {
      toast.error(t('pool.copyFailed'))
    }
  }

  return (
    <Dialog
      open
      onOpenChange={(open) => {
        if (!open && !busy) onClose()
      }}
    >
      <DialogContent
        closeLabel={t('privateCredentials.close')}
        showCloseButton={!busy}
        className="max-h-[90dvh] overflow-y-auto"
      >
        <DialogHeader className="pr-5">
          <DialogTitle>{t(item ? 'keyScope.dedicated' : 'keyScope.private_pool')}</DialogTitle>
          <DialogDescription className="wrap-anywhere">
            {item ? t('privateKeys.dedicated', { name: item.name }) : t('privateKeys.pool')}
          </DialogDescription>
        </DialogHeader>
        <div className="grid min-w-0 gap-3">
          {item?.maskedKey && !key && <p className="font-mono text-sm">{item.maskedKey}</p>}
          {missing && (
            <p role="status" className="text-muted-foreground text-sm">
              {t(
                action.isSuccess && operation === 'revoke'
                  ? 'privateKeys.revoked'
                  : 'privateKeys.missing',
              )}
            </p>
          )}
          {key && (
            <div className="bg-muted grid min-w-0 gap-2 rounded-md p-3">
              <span className="text-label" role="status">
                {t(
                  operation === 'rotate'
                    ? 'privateKeys.rotated'
                    : operation === 'create'
                      ? 'privateKeys.created'
                      : 'privateKeys.revealed',
                  { id: key.id },
                )}
              </span>
              <code className="text-sm break-all select-all" dir="ltr">
                {key.secret}
              </code>
              <p className="text-muted-foreground text-meta">{t('privateKeys.caution')}</p>
            </div>
          )}
          {action.error && !missingError && (
            <p className="text-destructive text-sm" role="alert">
              {privateError(t, action.error)}
            </p>
          )}
          {busy && <Loader2 aria-hidden className="size-4 animate-spin" />}
          <div className="flex flex-col gap-2 sm:flex-row">
            {key ? (
              <>
                <Button onClick={() => void copy()}>
                  <Copy aria-hidden />
                  {t('userWorkspace.keys.actions.copy')}
                </Button>
                <Button variant="outline" onClick={hide}>
                  <EyeOff aria-hidden />
                  {t('privateKeys.hide')}
                </Button>
              </>
            ) : (
              <Button
                variant={missing ? 'outline' : 'default'}
                onClick={() => action.mutate('read')}
                disabled={busy}
              >
                <Eye aria-hidden />
                {t('privateKeys.reveal')}
              </Button>
            )}
            {!item && !exists && (
              <Button
                variant={missing ? 'default' : 'outline'}
                onClick={() => action.mutate('create')}
                disabled={busy}
              >
                <Plus aria-hidden />
                {t('privateKeys.create')}
              </Button>
            )}
          </div>
        </div>
        {!missing && (
          <div className="flex flex-col gap-2 border-t pt-4 sm:flex-row sm:justify-end">
            <Button variant="outline" onClick={() => setConfirm('rotate')} disabled={busy}>
              <RotateCw aria-hidden />
              {t('privateKeys.rotate')}
            </Button>
            {!item && (
              <Button
                variant="destructiveText"
                disabled={busy}
                onClick={() => setConfirm('revoke')}
              >
                <Trash2 aria-hidden />
                {t('privateKeys.revoke')}
              </Button>
            )}
          </div>
        )}
        <AlertDialog
          open={!!confirm}
          onOpenChange={(open) => {
            if (!open) setConfirm(null)
          }}
        >
          <AlertDialogContent className="max-h-[90dvh] overflow-y-auto">
            <AlertDialogHeader>
              <AlertDialogTitle>
                {t(confirm === 'rotate' ? 'privateKeys.rotate' : 'privateKeys.revoke')}
              </AlertDialogTitle>
              <AlertDialogDescription>
                {t(confirm === 'rotate' ? 'privateKeys.rotateHint' : 'privateKeys.revokeHint')}
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel>{t('common.cancel')}</AlertDialogCancel>
              <Button
                variant="destructive"
                onClick={() => {
                  if (confirm) action.mutate(confirm)
                  setConfirm(null)
                }}
              >
                {t(confirm === 'rotate' ? 'privateKeys.rotate' : 'privateKeys.revoke')}
              </Button>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      </DialogContent>
    </Dialog>
  )
}
