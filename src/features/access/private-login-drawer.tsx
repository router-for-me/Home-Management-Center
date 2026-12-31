import { useState } from 'react'

import { ExternalLink, Loader2, LogIn } from 'lucide-react'
import { useTranslation } from 'react-i18next'

import {
  DrawerScaffoldBody,
  DrawerScaffoldContent,
  DrawerScaffoldFooter,
  DrawerScaffoldForm,
  DrawerScaffoldHeader,
} from '@/components/shared/drawer-scaffold'
import { fieldClassName } from '@/components/shared/form-layout'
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
import type { PrivateCredential, PrivateSession } from '@/lib/api/user/credentials'

import { usePrivateLogin } from './use-private-login'

export function PrivateLoginDrawer({
  session,
  providers,
  renewal,
  initialProvider,
  onClose,
  onComplete,
  refresh,
}: {
  session: PrivateSession
  providers: string[]
  renewal: PrivateCredential | null
  initialProvider?: string
  onClose: () => void
  onComplete: (id: string) => void
  refresh: () => void
}) {
  const { t, i18n } = useTranslation()
  const [selected, setSelected] = useState(initialProvider ?? '')
  const provider = renewal?.provider ?? (providers.includes(selected) ? selected : providers[0])
  const { login, phase, redirect, close, busy, start, submit, cancel, message } = usePrivateLogin({
    session,
    onComplete,
    onClose,
    refresh,
  })
  const canSubmit = login?.flow === 'browser' && phase === 'pending'
  return (
    <Sheet
      open
      onOpenChange={(open) => {
        if (!open) close()
      }}
    >
      <DrawerScaffoldContent
        closeLabel={t('privateCredentials.close')}
        showCloseButton={!busy}
        className="sm:max-w-lg"
      >
        <DrawerScaffoldHeader>
          <SheetTitle>{t(renewal ? 'privateLogin.renew' : 'privateLogin.add')}</SheetTitle>
          <SheetDescription className="wrap-anywhere">
            {renewal
              ? t('privateLogin.renewHint', { name: renewal.name })
              : t(initialProvider ? 'privateLogin.addAgainHint' : 'privateLogin.addHint')}
          </SheetDescription>
        </DrawerScaffoldHeader>
        <DrawerScaffoldForm
          onSubmit={(event) => {
            event.preventDefault()
            if (busy) return
            if (canSubmit) submit.mutate()
            else if (!login && providers.includes(provider))
              start.mutate(renewal ? { credentialId: renewal.id } : { provider })
          }}
        >
          <DrawerScaffoldBody className="grid gap-5">
            {!login && !renewal ? (
              <div className={fieldClassName}>
                <span id="private-provider">{t('privateLogin.provider')}</span>
                <Select
                  value={provider}
                  onValueChange={setSelected}
                  disabled={busy || !providers.length}
                >
                  <SelectTrigger aria-labelledby="private-provider">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {providers.map((id) => (
                      <SelectItem key={id} value={id}>
                        {id}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            ) : (
              <p className="text-label">{login?.provider ?? provider}</p>
            )}
            {!login && !providers.includes(provider) && (
              <p className="text-meta text-muted-foreground">{t('privateLogin.noProviders')}</p>
            )}
            {login && (
              <>
                <div className="grid gap-2 rounded-md border p-3">
                  <p role="status" className="text-label flex items-center gap-2">
                    <Loader2 aria-hidden className="size-4 shrink-0 animate-spin" />
                    {t(`privateLogin.${submit.isPending ? 'exchanging' : phase}`)}
                  </p>
                  <p className="text-meta text-muted-foreground">
                    {t('privateLogin.until', {
                      time: new Date(login.expiresAt).toLocaleString(i18n.language),
                    })}
                  </p>
                </div>
                {phase === 'pending' && (
                  <>
                    <p className="text-sm leading-6">
                      {t(login.flow === 'browser' ? 'privateLogin.browser' : 'privateLogin.device')}
                    </p>
                    {login.flow === 'device' && login.userCode && (
                      <div className={fieldClassName}>
                        <span>{t('privateLogin.deviceCode')}</span>
                        <code className="bg-muted rounded-md p-3 text-center text-lg font-semibold tracking-wide break-all select-all">
                          {login.userCode}
                        </code>
                      </div>
                    )}
                    <Button asChild variant="outline">
                      <a
                        href={login.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        referrerPolicy="no-referrer"
                      >
                        <ExternalLink aria-hidden />
                        {t('privateLogin.open')}
                      </a>
                    </Button>
                    {canSubmit && (
                      <label className={fieldClassName}>
                        <span>{t('privateLogin.redirect')}</span>
                        <Input
                          ref={redirect}
                          autoComplete="off"
                          autoCorrect="off"
                          spellCheck={false}
                          disabled={busy}
                          dir="ltr"
                          type="url"
                        />
                      </label>
                    )}
                  </>
                )}
                <p className="text-meta text-muted-foreground">{t('privateLogin.cancelHint')}</p>
              </>
            )}
            {message && (
              <p role="alert" className="text-destructive text-sm">
                {message}
              </p>
            )}
          </DrawerScaffoldBody>
          <DrawerScaffoldFooter>
            <Button type="button" variant="outline" disabled={busy} onClick={close}>
              {cancel.isPending && <Loader2 aria-hidden className="animate-spin" />}
              {t(login ? 'privateLogin.cancel' : 'common.cancel')}
            </Button>
            {(!login || canSubmit) && (
              <Button type="submit" disabled={busy || (!login && !providers.includes(provider))}>
                {start.isPending || submit.isPending ? (
                  <Loader2 aria-hidden className="animate-spin" />
                ) : (
                  <LogIn aria-hidden />
                )}
                {t(canSubmit ? 'privateLogin.submit' : 'privateLogin.start')}
              </Button>
            )}
          </DrawerScaffoldFooter>
        </DrawerScaffoldForm>
      </DrawerScaffoldContent>
    </Sheet>
  )
}
