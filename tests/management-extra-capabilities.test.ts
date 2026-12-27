import { defaultStringifySearch } from '@tanstack/react-router'

import axios, { type InternalAxiosRequestConfig } from 'axios'
import { afterEach, expect, test } from 'bun:test'

import { parseRouterSearch } from '@/app/router/parse-search'
import { parseAdvancedPrices, priceDraft } from '@/features/billing/advanced-prices'
import { matchesOAuthSession } from '@/features/credentials/credential-oauth-flow'
import { normalizeUsageRouteSearch } from '@/features/usage-observability/usage-route'
import { updateAccessGroupDetail } from '@/lib/api/management/access-groups'
import {
  checkAdvancedResult,
  dimensionKeys,
  priceDimensions,
} from '@/lib/api/management/advanced-prices'
import {
  billingSettingsErrorKey,
  fetchChargeRecords,
  normalizeBillingSettingsResponse,
  normalizeChargeRecord,
  normalizeModelPriceListResponse,
  toModelPricePatch,
  unpricedDispatchSupport,
  updateBillingSettings,
} from '@/lib/api/management/billing'
import {
  cancelOAuthSession,
  readRefreshResults,
  refreshCredentialTokens,
} from '@/lib/api/management/credential-actions'
import { fetchModelStates, parseModelStates } from '@/lib/api/management/credential-model-states'
import {
  parseQuotaResult,
  queryPluginQuota,
  resetPluginQuota,
} from '@/lib/api/management/plugin-quota'
import { fetchSessionTreeDeclaration, probeManagementRuntime } from '@/lib/api/management/probe'
import {
  defaultRequestEventFilters,
  exportRequestEvents,
  fetchRequestEventFilterOptions,
  fetchRequestEvents,
  getRequestEventOptionFilters,
} from '@/lib/api/management/request-events'
import {
  parseTransactionDetails,
  transactionDetailsBody,
} from '@/lib/api/management/transaction-details'
import {
  defaultUsageFilters,
  exportUsageRecords,
  fetchUsageRecords,
  getUsageOptionFilters,
} from '@/lib/api/management/usage-logs'
import {
  fetchSessionTree,
  findTurnRecords,
  normalizeSessionTree,
} from '@/lib/api/management/usage-session-tree'
import { fetchUserDetail, userPatch } from '@/lib/api/management/users'
import { unlinkUserEmail } from '@/lib/api/user/email'

const session = { baseUrl: 'https://test.invalid', managementKey: 'fixture' }
const original = axios.defaults.adapter
const signal = new AbortController().signal
afterEach(() => {
  axios.defaults.adapter = original
})
function capture(reply: (request: InternalAxiosRequestConfig) => unknown, status = 200) {
  const calls: InternalAxiosRequestConfig[] = []
  axios.defaults.adapter = async (config) => {
    calls.push(config)
    return { config, status, statusText: 'OK', headers: {}, data: reply(config) }
  }
  return calls
}
function body(request: InternalAxiosRequestConfig): unknown {
  return typeof request.data === 'string' ? JSON.parse(request.data) : request.data
}

test('settings distinguish unavailable, invalid and explicit false, and patch only edited keys', async () => {
  const base = { report_timezone: 'UTC' }
  expect(normalizeBillingSettingsResponse(base).allowUnpricedModels).toBeUndefined()
  expect(
    normalizeBillingSettingsResponse({ ...base, allow_unpriced_models: 0 }).allowUnpricedModels,
  ).toBeNull()
  expect(unpricedDispatchSupport({ homeVersion: 'v1.3.3' })).toBe('storageOnly')
  expect(unpricedDispatchSupport({ homeCommit: '63e583b8' })).toBe('verified')
  expect(unpricedDispatchSupport({})).toBe('unknown')
  expect(unpricedDispatchSupport({ homeCommit: 'future-build' }, true)).toBe('verified')
  expect(unpricedDispatchSupport({ homeCommit: '63e583b' }, false)).toBe('unsupported')
  expect(unpricedDispatchSupport({}, true, 'home-cluster')).toBe('nodeOnly')
  expect(unpricedDispatchSupport({ homeCommit: '63e583b' }, undefined, 'home-cluster')).toBe(
    'nodeOnly',
  )
  expect(unpricedDispatchSupport({}, true, 'home-standalone')).toBe('verified')
  expect(unpricedDispatchSupport({}, false, 'home-cluster')).toBe('unsupported')
  expect(unpricedDispatchSupport({ homeVersion: 'v1.3.3' }, undefined, 'home-cluster')).toBe(
    'storageOnly',
  )
  const calls = capture(() => ({ ...base, allow_unpriced_models: false }))
  expect(
    (await updateBillingSettings(session, { allowUnpricedModels: false })).allowUnpricedModels,
  ).toBe(false)
  await updateBillingSettings(session, { reportTimezone: 'UTC' })
  expect(calls.filter((c) => c.method === 'patch').map(body)).toEqual([
    { allow_unpriced_models: false },
    { report_timezone: 'UTC' },
  ])
  await expect(updateBillingSettings(session, { allowUnpricedModels: true })).rejects.toThrow()
  expect(calls.map((c) => c.method)).toEqual(['patch', 'get', 'patch', 'patch', 'get'])
})

test('the dispatch switch verifies the persisted value even after an empty PATCH response', async () => {
  const calls = capture((request) =>
    request.method === 'patch'
      ? null
      : {
          report_timezone: 'UTC',
          allow_unpriced_models: true,
          public_model_pricing: true,
        },
  )
  expect(await updateBillingSettings(session, { allowUnpricedModels: true })).toMatchObject({
    allowUnpricedModels: true,
    publicModelPricing: true,
  })
  expect(calls.map((request) => request.method)).toEqual(['patch', 'get'])
  expect(body(calls[0])).toEqual({ allow_unpriced_models: true })
  const error = (status: number) => ({
    isAxiosError: true,
    response: { status, data: { error: 'not available' } },
  })
  expect(billingSettingsErrorKey(error(404))).toBe('operationState.unsupported')
  expect(billingSettingsErrorKey(error(403))).toBe('operationState.forbidden')
  expect(billingSettingsErrorKey(error(500))).toBe('operationState.unavailable')
  expect(billingSettingsErrorKey(error(500), true)).toBe('operationState.unconfirmed')
})

test('transaction TTL is integral, explicit off omits duration, debug-off is not effective', () => {
  for (const duration of [1, 600, 86400])
    expect(transactionDetailsBody(duration)).toEqual({ enabled: true, duration })
  for (const duration of [0, -1, 0.5, 86401, NaN, Infinity])
    expect(() => transactionDetailsBody(duration)).toThrow()
  expect(transactionDetailsBody(null)).toEqual({ enabled: false })
  expect(
    parseTransactionDetails({
      enabled: true,
      effective: false,
      expires_at: '2026-12-21T00:00:00Z',
    }),
  ).toEqual({ enabled: true, effective: false, expiresAt: Date.UTC(2026, 11, 21) })
  expect(() =>
    parseTransactionDetails({ enabled: false, effective: true, expires_at: null }),
  ).toThrow()
})

test('charge diagnostics stay scoped to the paged list, zero is retained and history stays nullable', async () => {
  const calls = capture(() => ({ items: [], total: 0 }))
  for (const diagnostic of ['unpriced_model', 'zero_price', 'any', 'all'] as const) {
    await fetchChargeRecords(
      session,
      { from: '2026-01-01', to: '2026-01-31', timezone: 'UTC', model: '', provider: '', user: '' },
      { limit: 25, offset: 25 },
      diagnostic,
    )
  }
  expect(calls.map((c) => c.params.cost_diagnostic)).toEqual([
    'unpriced_model',
    'zero_price',
    'any',
    undefined,
  ])
  expect(calls.every((c) => c.params.offset === 25)).toBe(true)
  const old = normalizeChargeRecord({})
  expect(old.billingMultiplier).toBeNull()
  expect(old.hasDiagnostic).toBe(false)
  expect(old.inputTokens).toBeNull()
  expect(old.priceSnapshot).toMatchObject({
    recorded: false,
    requestPrice: null,
    cacheReadPricePerMillion: null,
  })
  const historical = { matched_price_rule: 'default:zero', amount: 0, cost_diagnostic: '' }
  expect(normalizeChargeRecord(historical)).toMatchObject({
    costDiagnostic: 'unpriced_model',
    diagnosticInferred: true,
    hasDiagnostic: true,
  })
  expect(normalizeChargeRecord({ ...historical, amount: 1 }).costDiagnostic).toBe('')
  expect(
    normalizeChargeRecord({ ...historical, cost_diagnostic: 'zero_price' }).costDiagnostic,
  ).toBe('zero_price')
  expect(
    normalizeChargeRecord({
      ...historical,
      cost_diagnostic: 'unpriced_model',
      cost_diagnostic_inferred: true,
    }).diagnosticInferred,
  ).toBe(true)
  expect(normalizeChargeRecord({ matched_price_rule: 'default:zero' })).toMatchObject({
    costDiagnostic: 'unpriced_model',
    hasDiagnostic: false,
  })
  expect(
    normalizeChargeRecord({
      input_tokens: 0,
      price_snapshot: { input_price_per_million: 0, token_buckets: { output: 0 } },
    }),
  ).toMatchObject({
    inputTokens: 0,
    outputTokens: null,
    priceSnapshot: {
      recorded: true,
      inputPricePerMillion: 0,
      outputPricePerMillion: null,
      tokenBuckets: { cacheRead: null, output: 0 },
    },
  })
  const item = normalizeChargeRecord({
    amount: 1.5,
    base_amount: 0,
    billing_multiplier: 0,
    cost_diagnostic: '',
    cost_breakdown: { expression_error: 'invalid expression', items: { image: { cost: 0 } } },
  })
  expect(item.costBreakdown?.expressionError).toBe(true)
  expect(item.amount).toBe(1.5)
  expect(item.billingMultiplier).toBe(0)
  expect(item.costBreakdown?.items.image).toEqual({ cost: 0, tokens: null, pricePerMillion: null })
})

test('advanced pricing preserves every zero and patches only cleared or changed fields', () => {
  const prices = Object.fromEntries(Object.values(priceDimensions).map((field) => [field, 0]))
  const model = normalizeModelPriceListResponse({
    items: [
      {
        provider: 'example',
        model: 'test',
        enabled: true,
        pricing_expr: '1',
        reasoning_effort_multipliers: { low: 0, high: 1 },
        ...prices,
      },
    ],
  }).items[0]
  const input = { ...model, note: '' }
  expect(toModelPricePatch(model, { ...input, enabled: false })).toEqual({ enabled: false })
  for (const key of dimensionKeys) {
    const draft = priceDraft(model.advanced)
    expect(draft.dimensions[key]).toBe('0')
    draft.dimensions[key] = ''
    const advanced = parseAdvancedPrices(draft, model.advanced)
    expect(toModelPricePatch(model, { ...input, advanced: advanced ?? {} })).toEqual({
      [priceDimensions[key]]: null,
    })
  }
  expect(
    toModelPricePatch(model, { ...input, advanced: { efforts: {}, pricingExpr: '' } }),
  ).toEqual({ reasoning_effort_multipliers: {}, pricing_expr: '' })
  expect(() => checkAdvancedResult({}, prices)).toThrow('price_fields_unconfirmed')
  const draft = priceDraft(model.advanced)
  draft.efforts.push({ name: ' LOW ', value: '1' })
  expect(parseAdvancedPrices(draft)).toBeNull()
})

test('user rate supports free billing, inheritance and edits unrelated to price', async () => {
  capture(() => ({ user: { username: 'admin', id: 3, billing_multiplier: 0.8 } }))
  const user = await fetchUserDetail(session, '3')
  const input = { username: user.username }
  expect(userPatch(user, { ...input, billingMultiplier: 0 })).toEqual({ billing_multiplier: 0 })
  expect(
    userPatch({ ...user, billingMultiplier: 0 }, { ...input, billingMultiplier: null }),
  ).toEqual({ billing_multiplier: null })
  expect(userPatch(user, { username: 'updated', billingMultiplier: 0.8 })).toEqual({
    username: 'updated',
  })
  expect(() => userPatch(user, { ...input, billingMultiplier: -1 })).toThrow()
})

test('cancel uses the original OAuth state and refresh-all exposes individual failures only', async () => {
  const calls = capture((c) =>
    c.method === 'delete'
      ? { cancelled: false }
      : {
          ok: true,
          results: [
            { id: 'a', success: false },
            { id: 'b', success: true, auth: { ignored: true } },
          ],
        },
  )
  expect(await cancelOAuthSession(session, 'a%/b+c')).toBe(false)
  expect(calls[0].params).toEqual({ state: 'a%/b+c' })
  await expect(cancelOAuthSession(session, ' ')).rejects.toThrow()
  expect(await refreshCredentialTokens(session, { all: true })).toEqual([
    { id: 'a', success: false },
    { id: 'b', success: true },
  ])
  expect(body(calls[1])).toEqual({ all: true })
  expect(calls[1].timeout).toBe(300000)
  expect(readRefreshResults({ ok: true, results: [] }, true)).toEqual([])
  expect(readRefreshResults({ ok: true, auth: { secret: 'fixture' } }, false)).toBeNull()
  expect(() => readRefreshResults({ ok: true, results: [{ id: 'a' }] }, true)).toThrow()
})

test('model diagnostics separate registration and history from current blocking', async () => {
  const credential = {
    credential_id: 'a/b',
    refresh_blocked: false,
    models: [
      {
        model: 'test',
        registered: false,
        blocked: false,
        block_reason: 'none',
        status: 'error',
        unavailable: true,
        last_error: { http_status: 499, code: 'connection_lifecycle' },
      },
    ],
  }
  const root = {
    node: { ip: '127.0.0.1', port: 1 },
    source: 'runtime',
    observed_at: '2026-01-01T00:00:00Z',
  }
  expect(
    parseModelStates({ ...root, credentials: [credential] }).credentials[0].models[0],
  ).toMatchObject({
    blocked: false,
    registered: false,
    history: 'error',
    httpStatus: 499,
    errorCode: 'connection_lifecycle',
  })
  const legacy = {
    ...credential,
    models: [{ ...credential.models[0], last_error: { status_code: 429 } }],
  }
  expect(
    parseModelStates({ ...root, credentials: [legacy] }).credentials[0].models[0],
  ).toMatchObject({ httpStatus: 429, errorCode: null })
  const calls = capture(() => ({ ...root, credential }))
  await fetchModelStates(session, 'a/b', { model: ' test ' }, signal)
  expect(calls[0].url).toBe('/credentials/a%2Fb/model-states')
  expect(calls[0].params.model).toBe('test')
  expect(() => parseModelStates({ ...root, credential }, 'different')).toThrow()
})

test('plugin quota never makes a second upstream call on 202, direct reset uses one DELETE', async () => {
  const target = { index: 'a', plugin: 'p/q', provider: 'test', direct: false }
  const queued = capture(() => ({ accepted: 0, credential_id: 'a', running: false }), 202)
  expect(await queryPluginQuota(session, target, signal)).toEqual({
    kind: 'queued',
    accepted: 0,
    id: 'a',
    running: false,
  })
  expect(queued.map((c) => c.url)).toEqual(['/credentials/quota/fetch'])
  const calls = capture(() => ({ status: 'ok' }))
  await resetPluginQuota(session, { ...target, direct: true })
  expect(calls.map((c) => [c.method, c.url, c.params])).toEqual([
    ['delete', '/plugins/p%2Fq/quota', { auth_index: 'a' }],
  ])
  expect(parseQuotaResult({}, 200)).toMatchObject({ kind: 'instant', summary: [], windows: [] })
  expect(
    parseQuotaResult({ groups: [{ buckets: [{ remainingFraction: 0 }, {}] }] }, 200),
  ).toMatchObject({ windows: [{ remaining: 0 }, { remaining: null }] })
})

test('binding edit keeps detail identity, sends an explicit empty list, and never recreates it', async () => {
  const detail = {
    kind: 'model' as const,
    id: '5',
    numericId: 5,
    groupId: 2,
    targetId: 'm',
    channels: [1],
    createdAt: null,
    updatedAt: null,
    deletedAt: null,
    raw: {},
  }
  const calls = capture(() => ({
    model_group_detail: { id: 5, model_group_id: 2, model_id: 'm', channels: [] },
  }))
  await updateAccessGroupDetail(session, { detail, targetId: 'm', channels: [] })
  expect(calls.map((c) => [c.method, c.url, body(c)])).toEqual([
    ['patch', '/model-group-details/5', { channels: [] }],
  ])
  await expect(
    updateAccessGroupDetail(session, {
      detail: { ...detail, numericId: null },
      targetId: 'm',
      channels: [],
    }),
  ).rejects.toThrow()
  expect(calls).toHaveLength(1)
})

test('unlink uses the user identity and a bodyless request', async () => {
  const calls = capture(() => ({
    user: { id: 3, username: 'test', email_status: { configured: false, verified: false } },
  }))
  const account = await unlinkUserEmail({ baseUrl: session.baseUrl, token: 'user-token' })
  expect(account.emailStatus.configured).toBe(false)
  expect(
    calls.map((c) => [
      c.method,
      c.url,
      c.data,
      c.headers.Authorization,
      c.headers['X-Management-Key'],
    ]),
  ).toEqual([['delete', '/email', undefined, 'Bearer user-token', undefined]])
})

test('billing and transaction declarations distinguish absent capabilities from disabled ones', async () => {
  for (const flag of [true, false, undefined]) {
    capture((c) =>
      c.url === '/config'
        ? { 'config-version': 8 }
        : c.url === '/capabilities'
          ? {
              capabilities: {
                billing_unpriced_dispatch: flag,
                billing_catalog_json: flag,
                billing_import_cache_prices: flag,
                billing_cost_diagnostics: flag,
                billing_advanced_prices: flag,
                transaction_details: flag,
              },
            }
          : {},
    )
    const { capabilities } = await probeManagementRuntime(session)
    expect(capabilities.billingUnpricedDispatch).toBe(flag)
    expect(capabilities.billingCatalogJson).toBe(flag)
    expect(capabilities.billingImportCachePrices).toBe(flag)
    expect(capabilities.billingCostDiagnostics).toBe(flag)
    expect(capabilities.billingAdvancedPrices).toBe(flag)
    expect(capabilities.transactionDetails).toBe(flag)
  }
})

test('a failed capability read leaves cache price exclusion unconfirmed', async () => {
  capture((request) => {
    if (request.url === '/capabilities') throw new Error('timeout')
    return request.url === '/config' ? { 'config-version': 8 } : {}
  })
  const { capabilities } = await probeManagementRuntime(session)
  expect(capabilities.billingImportCachePrices).toBeUndefined()
})

test('session support requires an explicit capability and never probes a tree or the queue', async () => {
  for (const value of [true, false, 'true', undefined]) {
    const calls = capture((c) =>
      c.url === '/config'
        ? { 'config-version': 8 }
        : c.url === '/capabilities'
          ? { capabilities: { usage_session_tree: value } }
          : {},
    )
    expect((await probeManagementRuntime(session)).capabilities.usageSessionTree).toBe(
      value === true,
    )
    expect(calls.some((c) => c.url?.includes('session-tree') || c.url?.includes('/queue'))).toBe(
      false,
    )
  }
})

test('retrying a session declaration reads only the declaration, including on a failed probe', async () => {
  const calls = capture((c) => {
    if (c.url === '/capabilities') throw new Error('offline')
    if (c.url === '/config') return { 'config-version': 8 }
    return {}
  })
  const result = await probeManagementRuntime(session)
  expect(result.sessionTreeDeclaration).toBe('unavailable')
  expect(result.capabilities.usageSessionTree).toBe(false)
  expect(calls.filter((call) => call.url === '/capabilities')).toHaveLength(1)
  for (const [status, value, expected] of [
    [503, true, 'unavailable'],
    [401, true, 'forbidden'],
    [403, true, 'forbidden'],
    [405, true, 'absent'],
    [404, true, 'absent'],
    [200, false, 'disabled'],
    [200, 'true', 'invalid'],
    [200, true, 'enabled'],
  ] as const) {
    const retry = capture(() => ({ capabilities: { usage_session_tree: value } }), status)
    expect(await fetchSessionTreeDeclaration(session)).toBe(expected)
    expect(retry.map((r) => [r.method, r.url])).toEqual([['get', '/capabilities']])
  }
})

test('external session links and links generated by the router preserve exact opaque IDs', () => {
  for (const id of [
    '1234',
    '9223372036854775807',
    '1e20',
    'false',
    'null',
    '[1,2]',
    '前缀:Ab/C%2F中文',
  ]) {
    const external = parseRouterSearch('?sessionId=' + encodeURIComponent(id) + '&page=7')
    expect(external.sessionId).toBe(id)
    expect(external.page).toBe(7)
    const internal = parseRouterSearch(defaultStringifySearch({ rootSessionId: id }))
    expect(normalizeUsageRouteSearch(internal).rootSessionId).toBe(id)
  }
  expect(parseRouterSearch('?parentSessionId=A&parentSessionId=B').parentSessionId).toBe('A')
})

test('session filters preserve raw names for events, records, options and exports', async () => {
  const id = '前缀:Ab/C%2F中文'
  const route = normalizeUsageRouteSearch({
    view: 'requests',
    parentSessionId: ' ' + id + ' ',
    rootSessionId: 'ignored',
  })
  expect(route).toEqual({ view: 'requests', parentSessionId: id })
  const calls = capture(() => ({
    items: [{ session_id: 'child', root_session_id: 'root', parent_session_id: id }],
  }))
  const events = { ...defaultRequestEventFilters, ...route }
  const records = { ...defaultUsageFilters, ...route }
  expect((await fetchRequestEvents(session, events)).items[0].parentSessionId).toBe(id)
  await fetchRequestEventFilterOptions(session, getRequestEventOptionFilters(events), {
    serverSide: true,
  })
  await exportRequestEvents(session, events, 'csv')
  expect(
    (await fetchUsageRecords(session, getUsageOptionFilters(records))).items[0].rootSessionId,
  ).toBe('root')
  await exportUsageRecords(session, records, 'csv')
  expect(calls.length).toBeGreaterThanOrEqual(5)
  expect(
    calls.every(
      (c) => c.params.parent_session_id === id && !c.params.root_session_id && !c.params.session_id,
    ),
  ).toBe(true)
})

test('tree protects against cycles and preserves server totals, truncation, order and multi-root rows', async () => {
  const node = {
    session_id: 'main',
    timeline: [
      { turn: 2, failed: true },
      { turn: 1, failed: false },
    ],
  }
  const data = {
    total_requests: 20,
    tree: [
      { ...node, children: [{ session_id: 'child', is_fork: true, children: [node] }] },
      { session_id: 'orphan' },
    ],
  }
  const result = normalizeSessionTree(data)
  expect(result.nodes.map((n) => n.sessionId)).toEqual(['main', 'child', 'orphan'])
  expect(result.nodes[0].timeline.map((row) => row.turn)).toEqual([1, 2])
  expect(result.nodes[1].isFork).toBe(true)
  expect(result.totalRequests).toBe(20)
  expect(result.truncated).toBe(true)
  const calls = capture(() => ({ tree: null }))
  for (const by of ['root', 'request', 'session'] as const)
    await fetchSessionTree(session, by, 'a/b', signal)
  expect(calls.map((c) => c.params)).toEqual([
    { root_session_id: 'a/b' },
    { request_id: 'a/b' },
    { session_id: 'a/b' },
  ])
})

test('eight-character suffix collisions are candidates, missing usage IDs are never fabricated', async () => {
  const turn = { timestamp: '2026-11-01T00:00:00Z', sessionId: 'a', requestId: '12345678' }
  const calls = capture(() => ({
    items: [
      { request_id: 'first-12345678', session_id: 'a', id: 'evt_1', usage_id: 81 },
      { request_id: 'second-12345678', session_id: 'a', id: 'evt_2' },
      { request_id: 'other-12345678', session_id: 'other', id: 'evt_3' },
    ],
  }))
  expect((await findTurnRecords(session, 'event', turn, signal)).items.map((i) => i.id)).toEqual([
    'evt_1',
    'evt_2',
  ])
  const usage = await findTurnRecords(session, 'usage', turn, signal)
  expect(usage.partial).toBe(true)
  expect(usage.items.map((i) => i.id)).toEqual(['81'])
  expect(calls[0].params).toMatchObject({
    session_id: 'a',
    request_id: '12345678',
    from: '2026-10-31T23:59:00.000Z',
    to: '2026-11-01T00:01:00.000Z',
  })
})

test('callback state must match the active attempt even when a form state masks a different redirect state', () => {
  expect(
    matchesOAuthSession('session-1', { state: 'session-1', redirectUrl: '?state=session-2' }),
  ).toBe(false)
  expect(matchesOAuthSession('session-1', { state: 'session-2', redirectUrl: '' })).toBe(false)
  expect(matchesOAuthSession('test/id', { state: '', redirectUrl: '?state=test%2Fid' })).toBe(true)
})
