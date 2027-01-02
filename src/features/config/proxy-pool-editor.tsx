import { type FormEvent, useId, useState } from 'react'

import { useTranslation } from 'react-i18next'
import { toast } from 'sonner'

import {
  DrawerScaffoldBody,
  DrawerScaffoldContent,
  DrawerScaffoldFooter,
  DrawerScaffoldForm,
  DrawerScaffoldHeader,
} from '@/components/shared/drawer-scaffold'
import { fieldClassName, formGridClassName } from '@/components/shared/form-layout'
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
import { Input } from '@/components/ui/input'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Sheet, SheetDescription, SheetTitle } from '@/components/ui/sheet'
import { Textarea } from '@/components/ui/textarea'
import type { useProxyPoolsWorkbench } from '@/features/config/use-proxy-pools-workbench'
import {
  type ProxyPoolItem,
  type ProxyPoolSettings,
  proxyPoolSaveError,
} from '@/lib/api/management/proxy-pools'

export type ProxyEditorMode =
  | { type: 'create' }
  | { type: 'edit'; resource: ProxyPoolItem }
  | { type: 'import' }
  | { type: 'batch'; ids: string[] }

type Workbench = ReturnType<typeof useProxyPoolsWorkbench>

export function ProxyPoolEditor({
  mode,
  workbench,
  onClose,
}: {
  mode: ProxyEditorMode
  workbench: Workbench
  onClose: (saved: boolean) => void
}) {
  const { t } = useTranslation()
  const formId = useId()
  const [confirm, setConfirm] = useState(false)
  const resource = mode.type === 'edit' ? mode.resource : null
  const batch = mode.type === 'batch'
  const single = mode.type === 'create' || mode.type === 'edit'
  const [enabled, setEnabled] = useState(
    batch ? 'keep' : resource?.enabled === false ? 'disabled' : 'enabled',
  )
  const [error, setError] = useState('')
  const [report, setReport] = useState<Awaited<
    ReturnType<Workbench['upload']['mutateAsync']>
  > | null>(null)
  const busy = workbench.mutating
  const title = single
    ? t(
        resource
          ? 'configPage.proxyPools.sheet.editTitle'
          : 'configPage.proxyPools.sheet.createTitle',
      )
    : batch
      ? t('pool.batchCount', { count: mode.ids.length })
      : t('pool.import')

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (busy) return
    const form = new FormData(event.currentTarget)
    const field = (name: string) => {
      const value = form.get(name)
      return typeof value === 'string' ? value.trim() : ''
    }
    const name = field('name')
    const proxyUrl = field('proxyUrl')
    const settings: ProxyPoolSettings = {}
    if (enabled !== 'keep') settings.enabled = enabled === 'enabled'
    for (const key of [
      'priority',
      'maxUsers',
      'failureThreshold',
      'checkIntervalSeconds',
    ] as const) {
      const value = field(key)
      if (!value) continue
      const number = Number(value)
      if (
        !Number.isSafeInteger(number) ||
        (key === 'maxUsers' && (number < 0 || number > 1_000_000)) ||
        (key === 'failureThreshold' && (number < 1 || number > 100)) ||
        (key === 'checkIntervalSeconds' && number !== 0 && (number < 10 || number > 86400))
      ) {
        return setError(t('pool.invalid'))
      }
      settings[key] = number
    }
    setError('')
    setConfirm(false)
    try {
      if (mode.type === 'import') {
        const raw = form.get('lines')
        const lines = (typeof raw === 'string' ? raw : '').replace(/\s+$/, '').split(/\r?\n/)
        if (!lines.some((line) => line.trim()) || lines.length > 1000)
          return setError(t('pool.lineLimit'))
        const report = await workbench.upload.mutateAsync({ lines, settings })
        setReport(report)
        workbench.upload.reset()
        return
      }
      if (mode.type === 'batch') {
        if (!Object.keys(settings).length) return setError(t('pool.noChange'))
        if (!confirm && settings.enabled === false) {
          const ids = new Set(mode.ids)
          if (
            workbench.items.some(
              (item) =>
                ids.has(item.id) &&
                item.enabled &&
                item.slots &&
                item.slots.credentials + item.slots.reserved > 0,
            )
          )
            return setConfirm(true)
        }
        const count = await workbench.batch.mutateAsync({ ids: mode.ids, settings })
        toast.success(t('pool.updated', { count }))
      } else {
        if (!name) return setError(t('configPage.proxyPools.validation.nameRequired'))
        if (!proxyUrl) return setError(t('configPage.proxyPools.validation.urlRequired'))
        if (proxyUrl !== resource?.proxyUrl) {
          try {
            if (!/^(?:https?|socks5h?):\/\//i.test(proxyUrl) || !new URL(proxyUrl).hostname) {
              return setError(t('configPage.proxyPools.validation.urlInvalid'))
            }
          } catch {
            return setError(t('configPage.proxyPools.validation.urlInvalid'))
          }
        }
        if (/^https?:/i.test(proxyUrl) && settings.maxUsers) return setError(t('pool.http'))
        if (settings.priority === undefined)
          return setError(t('configPage.proxyPools.validation.priorityInvalid'))
        if (
          !confirm &&
          resource?.slots &&
          resource.slots.credentials + resource.slots.reserved > 0 &&
          (resource.proxyUrl !== proxyUrl || (resource.enabled && settings.enabled === false))
        ) {
          return setConfirm(true)
        }
        await workbench.save.mutateAsync({
          resource,
          input: {
            ...settings,
            priority: settings.priority,
            enabled: enabled === 'enabled',
            name,
            proxyUrl,
            note: field('note'),
          },
        })
        toast.success(
          t(
            resource
              ? 'configPage.proxyPools.toast.updated'
              : 'configPage.proxyPools.toast.created',
          ),
        )
      }
      onClose(true)
    } catch (cause) {
      const { reason, detail } = proxyPoolSaveError(cause)
      if (reason === 'unavailable') return setError(t('pool.unavailable'))
      if (reason === 'duplicate') return setError(t('pool.duplicate'))
      if (reason === 'socksRequired') return setError(t('pool.socksRequired'))
      if (reason === 'unsupported') return setError(t('configPage.proxyPools.unsupported'))
      if (reason === 'network') return setError(t('privateErrors.network'))
      setError([t('pool.saveFailed'), detail].filter(Boolean).join(' '))
    }
  }

  return (
    <Sheet
      open
      onOpenChange={(open) => {
        if (!open && !busy) onClose(false)
      }}
    >
      <DrawerScaffoldContent
        closeLabel={t('close')}
        showCloseButton={!busy}
        className="sm:max-w-xl"
      >
        <DrawerScaffoldHeader>
          <SheetTitle>{title}</SheetTitle>
          <SheetDescription>
            {t(
              batch
                ? 'pool.batchHint'
                : mode.type === 'import'
                  ? 'pool.importHint'
                  : 'configPage.proxyPools.sheet.description',
            )}
          </SheetDescription>
        </DrawerScaffoldHeader>
        {report ? (
          <>
            <DrawerScaffoldBody>
              <p role="status" className="text-label">
                {t('pool.report', report)}
              </p>
              <ul className="text-body mt-3 grid gap-1">
                {report.errors.map((issue) => (
                  <li key={issue.line}>
                    {t('pool.line', { line: issue.line })} ·{' '}
                    {issue.reason === 'duplicate' ? t('pool.duplicate') : t('pool.badUrl')}
                  </li>
                ))}
              </ul>
            </DrawerScaffoldBody>
            <DrawerScaffoldFooter>
              <Button onClick={() => onClose(false)}>{t('close')}</Button>
            </DrawerScaffoldFooter>
          </>
        ) : (
          <DrawerScaffoldForm id={formId} onSubmit={(event) => void submit(event)}>
            <DrawerScaffoldBody className="grid gap-4">
              {single && (
                <>
                  <label className={fieldClassName}>
                    <span>{t('configPage.proxyPools.form.name')}</span>
                    <Input name="name" defaultValue={resource?.name} required disabled={busy} />
                  </label>
                  <label className={fieldClassName}>
                    <span>{t('configPage.proxyPools.form.url')}</span>
                    <Input
                      name="proxyUrl"
                      autoComplete="off"
                      spellCheck={false}
                      defaultValue={resource?.proxyUrl}
                      required
                      disabled={busy}
                    />
                    <span className="text-muted-foreground text-meta">
                      {t('configPage.proxyPools.form.urlHint')}
                    </span>
                  </label>
                  {resource?.slots && (
                    <p className="text-meta text-muted-foreground">
                      {t('pool.usage', resource.slots)} · {t('pool.breakdown', resource.slots)}
                      <br />
                      {t('pool.checks', {
                        failures: resource.consecutiveFailures,
                        threshold: resource.failureThreshold,
                      })}
                      {resource.lastTestedAt && (
                        <>
                          {' '}
                          · {t(
                            `configPage.proxyPools.testResults.${resource.lastTestResult}`,
                          )} · {new Date(resource.lastTestedAt).toLocaleString()}
                        </>
                      )}
                    </p>
                  )}
                </>
              )}
              {mode.type === 'import' && (
                <label className={fieldClassName}>
                  <span>{t('pool.lines')}</span>
                  <Textarea
                    name="lines"
                    rows={7}
                    autoComplete="off"
                    spellCheck={false}
                    disabled={busy}
                  />
                </label>
              )}
              <div className={formGridClassName}>
                <div className={fieldClassName}>
                  <span>{t('configPage.proxyPools.form.enabled')}</span>
                  <Select value={enabled} onValueChange={setEnabled} disabled={busy}>
                    <SelectTrigger aria-label={t('configPage.proxyPools.form.enabled')}>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {batch && <SelectItem value="keep">{t('pool.keep')}</SelectItem>}
                      <SelectItem value="enabled">
                        {t('configPage.proxyPools.common.enabled')}
                      </SelectItem>
                      <SelectItem value="disabled">
                        {t('configPage.proxyPools.common.disabled')}
                      </SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <label className={fieldClassName}>
                  <span>{t('configPage.proxyPools.form.priority')}</span>
                  <Input
                    name="priority"
                    type="number"
                    step="1"
                    defaultValue={batch ? undefined : (resource?.priority ?? 0)}
                    placeholder={batch ? t('pool.keep') : undefined}
                    disabled={busy}
                  />
                </label>
              </div>
              {workbench.stats && (
                <>
                  <div className={formGridClassName}>
                    <label className={fieldClassName}>
                      <span>{t('pool.capacity')}</span>
                      <Input
                        name="maxUsers"
                        type="number"
                        min={0}
                        max={1000000}
                        defaultValue={resource?.slots?.capacity}
                        placeholder={batch || resource ? t('pool.keep') : t('pool.defaultCapacity')}
                        disabled={busy}
                      />
                    </label>
                    <label className={fieldClassName}>
                      <span>{t('pool.threshold')}</span>
                      <Input
                        name="failureThreshold"
                        type="number"
                        min={1}
                        max={100}
                        defaultValue={resource?.failureThreshold ?? undefined}
                        placeholder={batch || resource ? t('pool.keep') : '1'}
                        disabled={busy}
                      />
                    </label>
                    <label className={fieldClassName}>
                      <span>{t('pool.interval')}</span>
                      <Input
                        name="checkIntervalSeconds"
                        type="number"
                        min={0}
                        max={86400}
                        defaultValue={resource?.checkIntervalSeconds ?? undefined}
                        placeholder={batch || resource ? t('pool.keep') : '0'}
                        disabled={busy}
                      />
                    </label>
                  </div>
                  <p className="text-muted-foreground text-meta">{t('pool.settingsHint')}</p>
                  {(resource || batch) && (
                    <p className="text-warning-foreground text-body dark:text-warning">
                      {t('pool.editWarning')}
                    </p>
                  )}
                </>
              )}
              {single && (
                <label className={fieldClassName}>
                  <span>{t('configPage.proxyPools.form.note')}</span>
                  <Textarea name="note" defaultValue={resource?.note ?? ''} disabled={busy} />
                </label>
              )}
              {error && (
                <p role="alert" className="text-body text-destructive">
                  {error}
                </p>
              )}
            </DrawerScaffoldBody>
            <DrawerScaffoldFooter>
              <Button
                type="button"
                variant="outline"
                disabled={busy}
                onClick={() => onClose(false)}
              >
                {t('common.cancel')}
              </Button>
              <Button type="submit" disabled={busy}>
                {t(
                  mode.type === 'import'
                    ? 'pool.import'
                    : mode.type === 'create'
                      ? 'configPage.proxyPools.actions.create'
                      : 'configPage.proxyPools.actions.save',
                )}
              </Button>
            </DrawerScaffoldFooter>
          </DrawerScaffoldForm>
        )}
      </DrawerScaffoldContent>
      <AlertDialog open={confirm} onOpenChange={setConfirm}>
        <AlertDialogContent className="max-h-[90dvh] overflow-y-auto">
          <AlertDialogHeader>
            <AlertDialogTitle>{t('pool.confirmChange')}</AlertDialogTitle>
            <AlertDialogDescription className="wrap-anywhere">
              {resource?.name ?? title} · {t('pool.editWarning')}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>{t('common.cancel')}</AlertDialogCancel>
            <Button type="submit" form={formId} variant="destructive" disabled={busy}>
              {t('operationState.confirm')}
            </Button>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </Sheet>
  )
}
