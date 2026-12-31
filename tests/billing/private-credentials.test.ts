import axios from 'axios'
import { afterEach, expect, test } from 'bun:test'

import {
  BillingSettingsUnconfirmed,
  billingSettingsErrorKey,
  normalizeBillingOverview,
  normalizeBillingSettingsResponse,
  normalizeChargeRecord,
  updateBillingSettings,
} from '../../src/lib/api/management/billing'
import { fetchUserBillingCharges, fetchUserBillingOverview } from '../../src/lib/api/user/billing'
import { usageMetrics } from '../../src/lib/billing/metering'

const original = axios.defaults.adapter
const baseUrl = 'https://test.invalid'

afterEach(() => {
  axios.defaults.adapter = original
})

test('private billing is optional on older servers and verified after each change', async () => {
  const base = { report_timezone: 'UTC' }
  expect(normalizeBillingSettingsResponse(base).chargePrivateCredentials).toBeUndefined()
  expect(
    normalizeBillingSettingsResponse({ ...base, charge_private_credentials: 'false' })
      .chargePrivateCredentials,
  ).toBeUndefined()
  const changes: unknown[] = []
  let saved = false
  axios.defaults.adapter = async (config) => {
    if (config.method === 'patch') {
      const body = JSON.parse(config.data)
      changes.push(body)
      saved = body.charge_private_credentials
    }
    const data = { ...base, charge_private_credentials: saved }
    return { config, data, status: 200, statusText: 'OK', headers: {} }
  }
  for (const enabled of [true, false]) {
    const result = await updateBillingSettings(
      { baseUrl, managementKey: 'fixture' },
      { chargePrivateCredentials: enabled },
    )
    expect(result.chargePrivateCredentials).toBe(enabled)
  }
  expect(changes).toEqual([
    { charge_private_credentials: true },
    { charge_private_credentials: false },
  ])
})

test('both reports distinguish a rated private request from a credit debit', async () => {
  const overview = {
    range: { from: '', to: '', from_at: null, to_at_exclusive: null, timezone: 'UTC' },
    total_usage_amount: 4.5,
    public_usage_amount: 1,
    private_usage_amount: 3.5,
    debited_amount: 1,
    total_charge_amount: 1,
  }
  const charge = {
    billing_scope: 'private',
    key_type: 'dedicated',
    amount: 3.5,
    debited_amount: 0,
    balance_after: 0,
  }
  const totals = {
    totalUsageAmount: 4.5,
    publicUsageAmount: 1,
    privateUsageAmount: 3.5,
    debitedAmount: 1,
  }
  const detail = {
    keyType: 'dedicated',
    billingScope: 'private',
    amount: 3.5,
    debitedAmount: 0,
    balanceAfter: 0,
  }
  expect(normalizeBillingOverview({ overview })).toMatchObject(totals)
  expect(normalizeChargeRecord(charge)).toMatchObject(detail)
  expect(normalizeChargeRecord({ amount: 1 }).debitedAmount).toBeNull()
  axios.defaults.adapter = async (config) => {
    const data = config.url?.endsWith('/overview') ? { overview } : { items: [charge] }
    return { config, data, status: 200, statusText: 'OK', headers: {} }
  }
  const session = { baseUrl, token: 'fixture' }
  const filters = { from: '2026-12-01', to: '2026-12-31' }
  const report = await fetchUserBillingOverview(session, filters)
  expect(report.overview).toMatchObject(totals)
  const page = await fetchUserBillingCharges(session, filters, { limit: 20, offset: 0 })
  expect(page.items[0]).toMatchObject(detail)
})

test('the settled key type, billing mode and debit are independent in both ledgers', async () => {
  const cases = [
    ['private_pool', 'standard', 2, 2],
    ['dedicated', 'standard', 3, 0],
    ['private_pool', 'private', 2, 0],
    ['dedicated', 'private', 0, 0],
    ['public', 'standard', 1, 1],
    ['', 'standard', 3.25, 3.25],
    [undefined, undefined, 3.5, undefined],
    ['private_pool', 'standard', undefined, 0],
  ] as const
  const items = cases.map(([key_type, billing_scope, amount, debited_amount], index) => ({
    id: String(index),
    key_type,
    billing_scope,
    amount,
    debited_amount,
  }))
  axios.defaults.adapter = async (config) => ({
    config,
    data: { items },
    status: 200,
    statusText: 'OK',
    headers: {},
  })
  const page = await fetchUserBillingCharges(
    { baseUrl, token: 'fixture' },
    { from: '2026-12-01', to: '2026-12-31' },
    { limit: 20, offset: 0 },
  )
  cases.forEach(([keyType, billingScope, amount, debitedAmount], index) => {
    const expected = {
      keyType: keyType || null,
      billingScope: billingScope ?? null,
      amount: amount ?? null,
      debitedAmount: debitedAmount ?? null,
      balanceAfter: null,
    }
    expect(normalizeChargeRecord(items[index])).toMatchObject(expected)
    expect(page.items[index]).toMatchObject(expected)
  })
})

test('partial usage summaries retain recorded zeros without making up the missing amounts', async () => {
  const range = { from: '', to: '', from_at: null, to_at_exclusive: null, timezone: 'UTC' }
  const partial = { range, private_usage_amount: 2, debited_amount: 0 }
  const admin = normalizeBillingOverview({ overview: partial })
  expect(admin.totalChargeAmount).toBeNull()
  expect(usageMetrics(admin)).toEqual([
    ['total', null],
    ['public', null],
    ['private', 2],
    ['debited', 0],
  ])
  expect(
    usageMetrics(normalizeBillingOverview({ overview: { range, total_charge_amount: 1 } })),
  ).toBeNull()
  axios.defaults.adapter = async (config) => ({
    config,
    data: { overview: partial },
    status: 200,
    statusText: 'OK',
    headers: {},
  })
  const { overview } = await fetchUserBillingOverview(
    { baseUrl, token: 'fixture' },
    { from: '2026-12-01', to: '2026-12-31' },
  )
  expect(overview).toMatchObject({ todaySpend: null, monthSpend: null, currentBalance: null })
  expect(usageMetrics(overview)).toEqual(usageMetrics(admin))
})

test('private billing is confirmed against the persisted value, even when PATCH echoes the draft', async () => {
  const calls: string[] = []
  axios.defaults.adapter = async (config) => {
    calls.push(config.method!)
    const data = {
      report_timezone: 'UTC',
      public_model_pricing: true,
      charge_private_credentials: config.method === 'patch',
    }
    return { config, data, status: 200, statusText: 'OK', headers: {} }
  }
  const result = await updateBillingSettings(
    { baseUrl, managementKey: 'fixture' },
    { publicModelPricing: true, chargePrivateCredentials: true },
  ).catch((error: unknown) => error)
  expect(result).toBeInstanceOf(BillingSettingsUnconfirmed)
  expect(result).toMatchObject({
    current: { chargePrivateCredentials: false, publicModelPricing: true },
    fields: ['chargePrivateCredentials'],
  })
  expect(calls).toEqual(['patch', 'get'])
})

test('only a billing settings conflict reports a rejected concurrent edit', () => {
  for (const error of ['billing_settings_conflict', { code: 'billing_settings_conflict' }]) {
    expect(
      billingSettingsErrorKey(
        {
          isAxiosError: true,
          response: { status: 409, data: { error } },
        },
        true,
      ),
    ).toBe('billingPage.settings.conflict')
  }
  expect(
    billingSettingsErrorKey(
      {
        isAxiosError: true,
        response: { status: 409, data: { error: 'another_conflict' } },
      },
      true,
    ),
  ).toBe('operationState.unconfirmed')
})
