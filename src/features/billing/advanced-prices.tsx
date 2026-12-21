import { Plus, Trash2 } from 'lucide-react'
import { useTranslation } from 'react-i18next'

import { fieldClassName, formGridClassName } from '@/components/shared/form-layout'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { type AdvancedPrices, dimensionKeys } from '@/lib/api/management/advanced-prices'

export function priceDraft(original?: AdvancedPrices) {
  return {
    dimensions: Object.fromEntries(dimensionKeys.map((k) => [k, original?.[k]?.toString() ?? ''])),
    efforts: Object.entries(original?.efforts ?? {}).map(([name, value]) => ({
      name,
      value: String(value),
    })),
    expression: original?.pricingExpr ?? '',
  }
}
type Draft = ReturnType<typeof priceDraft>
export function parseAdvancedPrices(
  draft: Draft,
  original?: AdvancedPrices,
): AdvancedPrices | null {
  const result: AdvancedPrices = {}
  for (const key of dimensionKeys) {
    const raw = draft.dimensions[key].trim()
    if (!raw && original?.[key] == null) continue
    if (!Number.isFinite(+raw) || +raw < 0) return null
    result[key] = raw ? Number(raw) : null
  }
  const efforts = new Map<string, number>()
  for (const entry of draft.efforts) {
    const key = entry.name.trim().toLowerCase()
    if (
      !key ||
      efforts.has(key) ||
      !entry.value.trim() ||
      !Number.isFinite(+entry.value) ||
      +entry.value < 0
    )
      return null
    efforts.set(key, +entry.value)
  }
  if (efforts.size || original?.efforts) result.efforts = Object.fromEntries(efforts)
  if (draft.expression.trim() || original?.pricingExpr) result.pricingExpr = draft.expression.trim()
  return result
}

export function AdvancedPriceEditor({
  draft,
  onChange,
  original,
  disabled,
}: {
  draft: Draft
  onChange: (v: Draft) => void
  original?: AdvancedPrices
  disabled: boolean
}) {
  const { t } = useTranslation()
  const populated =
    draft.efforts.length || draft.expression || Object.values(draft.dimensions).some(Boolean)
  const edit = (index: number, field: 'name' | 'value', v: string) =>
    onChange({
      ...draft,
      efforts: draft.efforts.map((item, i) => (i === index ? { ...item, [field]: v } : item)),
    })
  if (original && Object.keys(original).length === 0)
    return (
      <p className="text-muted-foreground text-xs">
        {t('advancedPrice.title')} · {t('operationState.unsupported')}
      </p>
    )
  return (
    <details className="rounded-md border p-3">
      <summary className="cursor-pointer text-sm font-semibold">
        {t('advancedPrice.title')}
        {populated ? ' · ' + t('advancedPrice.configured') : null}
      </summary>
      <fieldset disabled={disabled} className="mt-3 grid min-w-0 gap-3">
        <p className="text-muted-foreground text-xs">{t('advancedPrice.hint')}</p>
        <div className={formGridClassName}>
          {dimensionKeys
            .filter((k) => !original || k in original)
            .map((key) => (
              <label className={fieldClassName} key={key}>
                <span>
                  {key === 'image'
                    ? t('advancedPrice.perImage')
                    : key === 'webSearch'
                      ? t('advancedPrice.perSearch')
                      : t('requestEventsPage.detail.costBreakdown.' + key) + ' / 1M'}
                </span>
                <Input
                  type="number"
                  step="any"
                  min={0}
                  value={draft.dimensions[key]}
                  onChange={(e) =>
                    onChange({
                      ...draft,
                      dimensions: { ...draft.dimensions, [key]: e.target.value },
                    })
                  }
                />
              </label>
            ))}
        </div>
        {!original || original.efforts ? (
          <>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-sm font-medium">
                {t('requestEventsPage.detail.costBreakdown.effortMultiplier')}
              </span>
              <Button
                type="button"
                size="sm"
                variant="outline"
                onClick={() =>
                  onChange({ ...draft, efforts: [...draft.efforts, { name: '', value: '' }] })
                }
              >
                <Plus />
                {t('advancedPrice.add')}
              </Button>
            </div>
            {draft.efforts.map((entry, i) => (
              <div key={i} className="flex items-center gap-2">
                <Input
                  value={entry.name}
                  aria-label={t('advancedPrice.effort')}
                  placeholder={t('advancedPrice.effort')}
                  onChange={(e) => edit(i, 'name', e.target.value)}
                />
                <Input
                  type="number"
                  min={0}
                  step="any"
                  aria-label={t('requestEventsPage.detail.costBreakdown.effortMultiplier')}
                  value={entry.value}
                  onChange={(e) => edit(i, 'value', e.target.value)}
                />
                <Button
                  type="button"
                  size="icon-md"
                  variant="destructiveText"
                  aria-label={t('billingPage.common.delete')}
                  onClick={() =>
                    onChange({ ...draft, efforts: draft.efforts.filter((_, j) => j !== i) })
                  }
                >
                  <Trash2 />
                </Button>
              </div>
            ))}
          </>
        ) : null}
        {!original || 'pricingExpr' in original ? (
          <label className={fieldClassName}>
            <span>{t('chargeAudit.expression')}</span>
            <Textarea
              value={draft.expression}
              onChange={(e) => onChange({ ...draft, expression: e.target.value })}
            />
            <span className="text-muted-foreground text-xs">{t('advancedPrice.override')}</span>
          </label>
        ) : null}
      </fieldset>
    </details>
  )
}
