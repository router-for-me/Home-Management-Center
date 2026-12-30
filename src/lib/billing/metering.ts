import type { TFunction } from 'i18next'

import type { BillingOverview, ChargeRecord } from '@/lib/api/management/billing-types'

// Home settles each request to eight decimal places, including debits below one microcredit.
const settlementAmount = new Intl.NumberFormat(undefined, {
  minimumFractionDigits: 2,
  maximumFractionDigits: 8,
})

export function usageMetrics(
  overview: Pick<
    BillingOverview,
    'totalUsageAmount' | 'publicUsageAmount' | 'privateUsageAmount' | 'debitedAmount'
  >,
) {
  const metrics = [
    ['total', overview.totalUsageAmount],
    ['public', overview.publicUsageAmount],
    ['private', overview.privateUsageAmount],
    ['debited', overview.debitedAmount],
  ] as const
  return metrics.some(([, value]) => value != null) ? metrics : null
}

export function formatCharge(
  record: Pick<ChargeRecord, 'keyType' | 'billingScope' | 'amount' | 'debitedAmount'>,
  t: TFunction,
) {
  // A private key can settle in either scope. Only the stored record describes that request.
  const { keyType, billingScope, amount, debitedAmount } = record
  const key =
    keyType === 'public' || keyType === 'dedicated' || keyType === 'private_pool'
      ? t(`keyScope.${keyType}`)
      : null
  const scope =
    billingScope === 'private'
      ? t('billingPage.metering.independent')
      : billingScope === 'standard'
        ? t('billingPage.metering.standard')
        : null
  const missing = t('emptyValue.notRecorded')
  return {
    key,
    scope,
    value: amount == null ? missing : settlementAmount.format(amount),
    debit:
      debitedAmount == null
        ? missing
        : settlementAmount.format(debitedAmount === 0 ? 0 : -Math.abs(debitedAmount)),
  }
}
