import { useTranslation } from 'react-i18next'

import type { ChargeRecord } from '@/lib/api/management/billing-types'
import { COST_ITEM_KEY_TO_I18N } from '@/lib/billing/cost-items'
import { formatCharge } from '@/lib/billing/metering'

export function ChargeBreakdown({ record }: { record: ChargeRecord }) {
  const { t, i18n } = useTranslation()
  const bd = record.costBreakdown
  const charge = formatCharge(record, t)
  const fmt = (value: number | null) =>
    value == null
      ? t('emptyValue.notRecorded')
      : value.toLocaleString(i18n.language, { maximumFractionDigits: 8 })
  const rows: Array<[string, string]> = [
    [t('keyScope.type'), charge.key ?? t('emptyValue.notRecorded')],
    [t('billingPage.metering.scope'), charge.scope ?? t('emptyValue.notRecorded')],
    [t('chargeAudit.base'), fmt(record.baseAmount)],
    [
      t('billingPage.metering.multiplier'),
      record.billingMultiplier == null
        ? t('emptyValue.notRecorded')
        : record.billingMultiplier === 0
          ? t('chargeAudit.freeMultiplier')
          : '×' + record.billingMultiplier,
    ],
    [t('billingPage.metering.value'), charge.value],
    [t('billingPage.metering.debited'), charge.debit],
    [t('chargeAudit.read'), fmt(record.billedCacheReadTokens)],
    [t('chargeAudit.write'), fmt(record.billedCacheWriteTokens)],
    [t('chargeAudit.reasoning'), fmt(record.billedReasoningTokens)],
  ]
  if (bd) {
    if (bd.request !== null)
      rows.push([t('requestEventsPage.detail.costBreakdown.requestFee'), fmt(bd.request)])
    for (const [key, item] of Object.entries(bd.items)) {
      const field = COST_ITEM_KEY_TO_I18N[key]
      const name = field?.i18nKey
        ? t('requestEventsPage.detail.costBreakdown.' + field.i18nKey)
        : key
      const count = fmt(item.tokens)
      const unit = field?.isUnit ? '' : ' / 1M'
      rows.push([
        name,
        key === 'expression'
          ? fmt(item.cost)
          : key.startsWith('expr:')
            ? count
            : count + ' × ' + fmt(item.pricePerMillion) + unit + ' = ' + fmt(item.cost),
      ])
    }
    if (bd.reasoningEffortMultiplier !== null)
      rows.push([
        t('requestEventsPage.detail.costBreakdown.effortMultiplier') +
          ' ' +
          (bd.reasoningEffort ?? ''),
        '×' + bd.reasoningEffortMultiplier,
      ])
    if (bd.surcharges !== null) rows.push([t('chargeAudit.extra'), fmt(bd.surcharges)])
    if (bd.pricingExpr) rows.push([t('chargeAudit.expression'), bd.pricingExpr])
    if (bd.matchedTier) rows.push([t('billingPage.chargeDetail.selectedTier'), bd.matchedTier])
  }
  return (
    <section className="grid min-w-0 gap-2 rounded-md border p-3 text-sm">
      <h3 className="font-semibold">{t('chargeAudit.breakdown')}</h3>
      <dl className="grid gap-1.5">
        {rows.map(([label, value], i) => (
          <div className="flex flex-wrap justify-between gap-x-3" key={i}>
            <dt className="text-muted-foreground wrap-anywhere">{label}</dt>
            <dd className="wrap-anywhere tabular-nums">{value}</dd>
          </div>
        ))}
      </dl>
      {bd?.total != null && record.amount != null && bd.total !== record.amount ? (
        <p className="text-warning-foreground">
          {t('chargeAudit.mismatch', { value: fmt(bd.total) })}
        </p>
      ) : null}
    </section>
  )
}
