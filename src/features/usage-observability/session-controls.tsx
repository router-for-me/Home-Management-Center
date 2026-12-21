import { useRef, useState } from 'react'

import { Link, useNavigate } from '@tanstack/react-router'

import { GitFork, X } from 'lucide-react'
import { useTranslation } from 'react-i18next'

import { CopyValueButton, DiagnosticDetailField } from '@/components/shared/diagnostic-detail'
import { filterRowClassName } from '@/components/shared/form-layout'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { useDebouncedFilterValue } from '@/hooks/use-debounced-filter-value'
import {
  type SessionField,
  type SessionScope,
  sessionFields,
} from '@/lib/api/management/session-filters'
import { cn } from '@/lib/utils'
import { useCapabilityStore } from '@/stores/capability-store'

import { useSessionDeclarationRetry } from './use-session-tree'

type Identity = Record<SessionField, string | null> & { requestId: string | null }

export function shortSessionId(id: string) {
  return id.length > 19 ? id.slice(0, 9) + '…' + id.slice(-7) : id
}

export function SessionLink({ id }: { id: string | null }) {
  const { t } = useTranslation()
  const supported = useCapabilityStore((state) => state.capabilities.usageSessionTree)
  if (!id || !supported) return null
  return (
    <span className="flex min-w-0 items-center gap-1" onClick={(e) => e.stopPropagation()}>
      <Link
        to="/admin/sessions/$sessionId"
        params={{ sessionId: id }}
        search={{}}
        title={id}
        className="text-primary truncate font-mono text-xs underline"
      >
        {shortSessionId(id)}
      </Link>
      <CopyValueButton
        value={id}
        copyLabel={t('requestEventsPage.detail.actions.copy')}
        copiedLabel={t('requestEventsPage.detail.actions.copied')}
      />
    </span>
  )
}

export function SessionFields({ record }: { record: Identity }) {
  const { t } = useTranslation()
  const supported = useCapabilityStore((state) => state.capabilities.usageSessionTree)
  const present = sessionFields.some((field) => record[field])
  if (!present && !supported) return null
  return (
    <>
      {present ? (
        sessionFields.map((field) => {
          const id = record[field]
          return (
            <DiagnosticDetailField
              key={field}
              label={t('sessions.' + field)}
              copyValue={id}
              copyLabel={t('requestEventsPage.detail.actions.copy')}
              copiedLabel={t('requestEventsPage.detail.actions.copied')}
              mono
            >
              {id && supported ? (
                <Link
                  to="/admin/sessions/$sessionId"
                  className="text-primary underline"
                  params={{ sessionId: id }}
                  search={field === 'rootSessionId' ? { by: 'root' } : {}}
                >
                  {id}
                </Link>
              ) : (
                (id ?? '—')
              )}
            </DiagnosticDetailField>
          )
        })
      ) : (
        <p className="text-muted-foreground text-sm">{t('sessions.missing')}</p>
      )}
      {supported && record.requestId ? (
        <Button asChild variant="outline">
          <Link
            to="/admin/sessions/$sessionId"
            params={{ sessionId: record.requestId }}
            search={{ by: 'request' }}
          >
            <GitFork />
            {t('sessions.open')}
          </Link>
        </Button>
      ) : null}
    </>
  )
}

export function SessionLookupUnavailable({ quiet = false }: { quiet?: boolean }) {
  const { t } = useTranslation()
  const { declaration, retry, pending } = useSessionDeclarationRetry()
  const canRetry =
    declaration === 'unavailable' || declaration === 'invalid' || declaration === 'forbidden'
  if (quiet && !canRetry) return null
  const reason = {
    disabled: 'sessionSupport.disabled',
    absent: 'sessions.unavailable',
    invalid: 'operationState.invalid',
    unavailable: 'sessionSupport.failed',
    forbidden: 'operationState.forbidden',
    enabled: 'sessions.unavailable',
  }[declaration]
  return (
    <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
      <p role="status" className="text-muted-foreground text-sm">
        {t(reason)}
      </p>
      {canRetry ? (
        <Button variant="outline" disabled={pending} onClick={() => void retry()}>
          {t(pending ? 'operationState.loading' : 'operationState.retry')}
        </Button>
      ) : null}
    </div>
  )
}

export function SessionFilter({
  scope = {},
  onChange,
  disabled,
}: {
  scope?: SessionScope
  onChange: (scope: SessionScope) => void
  disabled: boolean
}) {
  const { t } = useTranslation()
  const navigate = useNavigate()
  const inputRef = useRef<HTMLInputElement>(null)
  const active = sessionFields.find((field) => scope[field])
  const [selection, setSelection] = useState<SessionField | 'request'>(active ?? 'sessionId')
  const field = active ?? selection
  const applied = active ? (scope[active] ?? '') : ''
  const draft = useDebouncedFilterValue({
    value: applied,
    onCommit: (value) => {
      const id = value.trim()
      if (field === 'request' || id === applied) return
      onChange(id ? { [field]: id } : {})
    },
  })
  const id = draft.value.trim()

  function clear() {
    draft.reset('')
    if (active) onChange({})
  }

  function selectField(next: typeof field) {
    if (next === field) return
    setSelection(next)
    // A full request ID identifies a tree only. Never carry it into a list filter.
    if (next === 'request' || field === 'request') {
      clear()
      return
    }
    draft.reset(id)
    if (id || active) onChange(id ? { [next]: id } : {})
  }

  function open() {
    if (!id || disabled) return
    draft.detach()
    void navigate({
      to: '/admin/sessions/$sessionId',
      params: { sessionId: id },
      search: {
        by: field === 'rootSessionId' ? 'root' : field === 'request' ? 'request' : undefined,
      },
    })
  }

  return (
    <div
      role="group"
      aria-label={t('sessions.lookup')}
      className={cn(filterRowClassName, 'max-w-full min-w-0')}
    >
      <div className="flex min-w-0 sm:w-72 @min-[63rem]/records:w-[22rem]">
        <Select
          value={field}
          onValueChange={(value) => selectField(value as typeof field)}
          disabled={disabled}
        >
          <SelectTrigger
            aria-label={t('sessions.field')}
            size="md"
            className="w-auto max-w-1/2 min-w-[7.5rem] shrink-0 rounded-r-none border-r-0 sm:max-w-3/5"
          >
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {[...sessionFields, 'request'].map((name) => (
              <SelectItem key={name} value={name}>
                {t('sessions.' + name)}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        <div className="relative min-w-0 flex-1">
          <Input
            ref={inputRef}
            className={cn('rounded-l-none', draft.value && 'pr-10')}
            size="md"
            aria-label={t('sessions.' + field)}
            placeholder={t(
              field === 'request' ? 'sessions.requestPlaceholder' : 'sessions.idPlaceholder',
            )}
            disabled={disabled}
            value={draft.value}
            onChange={(event) => draft.onChange(event.target.value)}
            onKeyDown={(event) => {
              if (event.key !== 'Enter' || event.nativeEvent.isComposing) return
              event.preventDefault()
              if (field === 'request') open()
              else draft.flush()
            }}
          />
          {draft.value ? (
            <Button
              className="absolute top-1/2 right-0 -translate-y-1/2"
              size="icon-md"
              type="button"
              variant="text"
              disabled={disabled}
              aria-label={t('sessions.clear')}
              title={t('sessions.clear')}
              onClick={() => {
                clear()
                inputRef.current?.focus()
              }}
            >
              <X />
            </Button>
          ) : null}
        </div>
      </div>
      <Button size="md" type="button" variant="outline" disabled={!id || disabled} onClick={open}>
        <GitFork />
        {t('sessions.open')}
      </Button>
    </div>
  )
}
