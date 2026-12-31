import type { ComponentProps, ReactNode } from 'react'

import { Window } from 'happy-dom'
import assert from 'node:assert/strict'

import type { ModelPriceImportPreviewInput } from '@/lib/billing/model-price-import-types'

// Load Radix after the DOM is available in this process.
const browser = new Window({ url: 'http://billing.test' })
for (const key of [
  'window',
  'document',
  'navigator',
  'Node',
  'Element',
  'HTMLElement',
  'HTMLInputElement',
  'HTMLTextAreaElement',
  'HTMLButtonElement',
  'DocumentFragment',
  'MutationObserver',
  'ResizeObserver',
  'IntersectionObserver',
  'Event',
  'CustomEvent',
  'MouseEvent',
  'KeyboardEvent',
  'NodeFilter',
]) {
  Object.defineProperty(globalThis, key, {
    configurable: true,
    writable: true,
    value: Reflect.get(browser, key),
  })
}
Object.assign(globalThis, {
  IS_REACT_ACT_ENVIRONMENT: true,
  getComputedStyle: browser.getComputedStyle.bind(browser),
  requestAnimationFrame: browser.requestAnimationFrame.bind(browser),
  cancelAnimationFrame: browser.cancelAnimationFrame.bind(browser),
})
const { act } = await import('react')
const { createRoot } = await import('react-dom/client')
const { createInstance } = await import('i18next')
const { I18nextProvider, initReactI18next } = await import('react-i18next')
const { TooltipProvider } = await import('@/components/ui/tooltip')
const { ModelPriceImportSheet } = await import('@/features/billing/model-price-import-sheet')
const { ChargeDetailSheet } = await import('@/features/billing/billing-workbench-page')
const { normalizeChargeRecord } = await import('@/lib/api/management/billing')
const { formatModelPrice } = await import('@/lib/billing/amount-format')
const { ModelPriceImportError } = await import('@/lib/api/management/billing-model-price-import')
const { createCompatibilityModelPriceImportPreview } =
  await import('@/lib/billing/model-price-import-preview')
const { parseModelsDevCatalog } = await import('@/lib/billing/models-dev-catalog')
const { readModelPriceImportPreferences, writeModelPriceImportPreferences } =
  await import('@/lib/billing/model-price-import-preferences')
const { en } = await import('@/lib/i18n/locales/en')
const i18n = createInstance()
await i18n.use(initReactI18next).init({ resources: { en }, lng: 'en', defaultNS: 'common' })
const container = document.createElement('div')
document.body.append(container)
const root = createRoot(container)
const render = (node: ReactNode) =>
  act(async () =>
    root.render(
      <I18nextProvider i18n={i18n}>
        <TooltipProvider>{node}</TooltipProvider>
      </I18nextProvider>,
    ),
  )
const scope = 'http://billing.test'
const copy = en.common.billingPage.prices.import
const catalog = parseModelsDevCatalog({
  openai: { models: { example: { id: 'example', cost: { input: 2, output: 8, cache_read: 1 } } } },
})
const previews: ModelPriceImportPreviewInput[] = []
const submissions: string[] = []
let expiresAt: string | null = null
let response: number | null = null
const noop = () => undefined
const props: ComponentProps<typeof ModelPriceImportSheet> = {
  candidates: [
    {
      id: 'example',
      provider: 'openai',
      model: 'example',
      label: 'Example',
      description: '',
      type: null,
      ownedBy: null,
      scopes: ['available'],
    },
  ],
  candidatesLoading: false,
  candidatesFetching: false,
  candidatesError: null,
  candidatesIssue: null,
  existingPrices: [],
  schemaVersion: 2,
  tierSource: 'request',
  entryIntent: 'import',
  serverEnabled: true,
  supportsInline: true,
  supportsCachePolicy: true,
  preferenceScope: scope,
  mutating: false,
  onApplyingChange: noop,
  onCancel: noop,
  onRetryCandidates: noop,
  onPreview: async (input) => {
    previews.push(input)
    return {
      ...createCompatibilityModelPriceImportPreview({ ...input, catalog, existingPrices: [] }),
      mode: 'server',
      atomic: true,
      expiresAt,
    }
  },
  onApplyServer: async (input) => {
    submissions.push(input.idempotencyKey)
    throw new ModelPriceImportError('fixture', response ? 'server' : 'network', response)
  },
  onApplyCompatibility: async () => assert.fail('Unexpected compatibility apply'),
}
function button(label: string) {
  const node = [...container.querySelectorAll('button')].find(
    (el) => el.textContent?.trim() === label,
  )
  assert.ok(node, label)
  return node
}
function checkbox(label: string) {
  const node = [...container.querySelectorAll('label')]
    .find((el) => el.textContent?.trim() === label)
    ?.querySelector<HTMLButtonElement>('[role="checkbox"]')
  assert.ok(node, label)
  return node
}
async function edit(input: HTMLInputElement | HTMLTextAreaElement, text: string) {
  await act(async () => {
    input.focus()
    Object.getOwnPropertyDescriptor(Object.getPrototypeOf(input), 'value')!.set!.call(input, text)
    input.dispatchEvent(new Event('input', { bubbles: true }))
  })
  await act(async () => input.blur())
}
const click = (node: HTMLElement) => act(async () => node.click())
const scenario = process.argv[2]
if (scenario === 'cache-preference') {
  const saved = readModelPriceImportPreferences(scope)
  saved.policy.includeCachePrices = false
  writeModelPriceImportPreferences(scope, saved)
  for (const support of [undefined, false]) {
    await render(<ModelPriceImportSheet {...props} supportsCachePolicy={support} />)
    assert.ok(
      container.textContent?.includes(
        support === false
          ? en.common.localCatalog.cacheUnsupported
          : en.common.localCatalog.cacheUnconfirmed,
      ),
    )
    assert.ok(button(copy.refreshServerPreview).disabled)
    assert.ok(button(copy.exportPreview).disabled)
    assert.equal(previews.length, 0)
  }
  await click(checkbox(en.common.localCatalog.includeCacheOnce))
  assert.equal(previews[0].policy.includeCachePrices, true)
  assert.equal(readModelPriceImportPreferences(scope).policy.includeCachePrices, false)
  await render(null)
  await render(<ModelPriceImportSheet {...props} supportsCachePolicy={undefined} />)
  assert.equal(previews.length, 1)
  await render(<ModelPriceImportSheet {...props} />)
  assert.equal(previews[1].policy.includeCachePrices, false)
} else if (scenario === 'stale-preview') {
  await render(<ModelPriceImportSheet {...props} />)
  await click(checkbox(en.common.localCatalog.title))
  await edit(container.querySelector('textarea')!, '{"example":{}}')
  await click(button(copy.refreshServerPreview))
  assert.equal(button(copy.exportPreview).disabled, false)
  await edit(container.querySelector<HTMLInputElement>('input[inputmode="decimal"]')!, '2.5')
  assert.ok(button(copy.exportPreview).disabled)
  assert.ok(button(copy.confirmApplyLabel).disabled)
  await click(button(copy.refreshServerPreview))
  assert.equal(previews.at(-1)?.policy.defaultMultiplier, 2.5)
  assert.equal(button(copy.exportPreview).disabled, false)
  expiresAt = '2000-01-01T00:00:00Z'
  await click(button(copy.refreshServerPreview))
  assert.ok(button(copy.exportPreview).disabled)
} else if (scenario === 'apply-recovery') {
  response = 403
  await render(<ModelPriceImportSheet {...props} />)
  const confirm = i18n.t('billingPage.prices.import.confirmApply', { count: 1 })
  await click(button(confirm))
  assert.equal(
    container.querySelector('[role="alert"]')?.textContent,
    en.common.operationState.forbidden,
  )
  assert.equal(window.sessionStorage.length, 0)
  response = null
  await click(button(confirm))
  assert.equal(window.sessionStorage.length, 1)
  response = 403
  await click(button(copy.recovery.retry))
  assert.equal(window.sessionStorage.length, 1)
  assert.equal(submissions[1], submissions[2])
} else if (scenario === 'charge-metering') {
  const {
    keyScope,
    billingPage: { metering },
    emptyValue,
  } = en.common
  const missing = emptyValue.notRecorded
  const amount = new Intl.NumberFormat(undefined, {
    minimumFractionDigits: 2,
    maximumFractionDigits: 8,
  })
  for (const [fields, key, scope, debit] of [
    [
      { key_type: 'dedicated', billing_scope: 'private', debited_amount: 0 },
      keyScope.dedicated,
      metering.independent,
      0,
    ],
    [
      { key_type: 'private_pool', billing_scope: 'standard', debited_amount: 1.25 },
      keyScope.private_pool,
      metering.standard,
      -1.25,
    ],
    [
      { key_type: 'private_pool', billing_scope: 'standard', debited_amount: 0 },
      keyScope.private_pool,
      metering.standard,
      0,
    ],
    [
      { key_type: '', billing_scope: 'standard', debited_amount: 1.25 },
      missing,
      metering.standard,
      -1.25,
    ],
    [
      {
        key_type: 'public',
        billing_scope: 'standard',
        amount: 0.00000001,
        debited_amount: 0.00000001,
      },
      keyScope.public,
      metering.standard,
      -0.00000001,
    ],
    [{ key_type: 'unknown', billing_scope: 'future' }, missing, missing, null],
    [{}, missing, missing, null],
  ] as const) {
    const record = normalizeChargeRecord({ amount: 1.25, ...fields })
    await render(<ChargeDetailSheet record={record} users={[]} />)
    const values = new Map(
      [...container.querySelectorAll('dt')].map((dt) => [
        dt.textContent,
        dt.nextElementSibling?.textContent,
      ]),
    )
    assert.equal(values.get(keyScope.type), key)
    assert.equal(values.get(metering.scope), scope)
    assert.equal(values.get(metering.value), amount.format(record.amount!))
    assert.equal(values.get(metering.debited), debit == null ? missing : amount.format(debit))
  }
} else if (scenario === 'charge-snapshot') {
  for (const [price, expected] of [
    [undefined, en.common.emptyValue.notRecorded],
    [0, en.common.billingPage.prices.cacheWritePricing.noSeparateRate],
    [2.5, formatModelPrice(2.5)],
  ] as const) {
    const record = normalizeChargeRecord({
      price_snapshot: {
        input_price_per_million: 2,
        cache_write_price_per_million: price,
        cache_read_price_per_million: 0,
      },
    })
    await render(<ChargeDetailSheet record={record} users={[]} />)
    const values = new Map(
      [...container.querySelectorAll('dt')].map((dt) => [
        dt.textContent,
        dt.nextElementSibling?.textContent,
      ]),
    )
    const columns = en.common.billingPage.prices.columns
    assert.equal(values.get(columns.cacheRead), formatModelPrice(0))
    assert.equal(values.get(columns.cacheWrite), expected)
  }
} else assert.fail(scenario)
await act(async () => root.unmount())
await browser.happyDOM.close()
