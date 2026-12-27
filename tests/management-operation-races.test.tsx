import { type ComponentType, act } from 'react'

import {
  QueryClient,
  QueryClientProvider,
  defaultScheduler,
  notifyManager,
} from '@tanstack/react-query'

import axios, { AxiosError, type InternalAxiosRequestConfig } from 'axios'
import { afterAll, afterEach, beforeAll, beforeEach, expect, test } from 'bun:test'
import { Window } from 'happy-dom'
import { createInstance } from 'i18next'
import { type Root, createRoot } from 'react-dom/client'
import { I18nextProvider, initReactI18next } from 'react-i18next'

import { useBillingWorkbench } from '@/features/billing/use-billing-workbench'
import { useCredentialOAuth } from '@/features/credentials/use-credential-oauth'
import { usePluginQuota } from '@/features/credentials/use-plugin-quota'
import { useRequestEventsWorkbench } from '@/features/request-events/use-request-events-workbench'
import { useUpstreamQuota } from '@/features/upstream/use-upstream-quota'
import { useUsageObservabilityWorkbench } from '@/features/usage-observability/use-usage-observability-workbench'
import { BillingSettingsUnconfirmed } from '@/lib/api/management/billing'
import {
  type CredentialOAuthStatus,
  normalizeCredentialResource,
} from '@/lib/api/management/credentials'
import type { SessionScope } from '@/lib/api/management/session-filters'
import { en } from '@/lib/i18n/locales/en'
import { useCapabilityStore } from '@/stores/capability-store'
import { useSessionStore } from '@/stores/session-store'

const browser = new Window({ url: 'http://fixture.invalid' })
const globals = {
  window: browser,
  document: browser.document,
  navigator: browser.navigator,
  IS_REACT_ACT_ENVIRONMENT: true,
}
const descriptors = new Map(
  Object.keys(globals).map((key) => [key, Object.getOwnPropertyDescriptor(globalThis, key)]),
)
const originalSession = useSessionStore.getState()
const originalCapabilities = useCapabilityStore.getState()
const originalAdapter = axios.defaults.adapter
const i18n = createInstance()
const connection = { baseUrl: 'http://fixture.invalid', connectedAt: 'connection-a' }
let root: Root
let client: QueryClient

beforeAll(async () => {
  await i18n
    .use(initReactI18next)
    .init({ resources: { en }, lng: 'en', defaultNS: 'common', react: { useSuspense: false } })
})
beforeEach(() => {
  for (const [key, value] of Object.entries(globals))
    Object.defineProperty(globalThis, key, { configurable: true, writable: true, value })
  browser.localStorage.clear()
  notifyManager.setScheduler(queueMicrotask)
  client = new QueryClient({
    defaultOptions: {
      queries: { gcTime: Infinity, retry: false, staleTime: 30000, refetchOnWindowFocus: false },
    },
  })
  useSessionStore.setState({ ...connection, managementKey: 'fixture', status: 'connected' })
  useCapabilityStore.setState({
    status: 'ready',
    runtimeMode: 'home-cluster',
    capabilities: {
      ...originalCapabilities.capabilities,
      requestEvents: true,
      requestEventDetails: true,
      requestEventFilters: true,
      usageRecords: true,
      quotaSnapshots: true,
      quotaSnapshotDetails: false,
      quotaRecollect: true,
    },
  })
  root = createRoot(document.createElement('div'))
})
afterEach(async () => {
  await act(async () => root.unmount())
  client.clear()
  useSessionStore.setState(originalSession, true)
  useCapabilityStore.setState(originalCapabilities, true)
  axios.defaults.adapter = originalAdapter
  notifyManager.setScheduler(defaultScheduler)
  for (const [key, descriptor] of descriptors) {
    if (descriptor) Object.defineProperty(globalThis, key, descriptor)
    else Reflect.deleteProperty(globalThis, key)
  }
})
afterAll(async () => browser.happyDOM.close())

async function show(Probe: ComponentType | null) {
  await act(async () =>
    root.render(
      <I18nextProvider i18n={i18n}>
        <QueryClientProvider client={client}>{Probe ? <Probe /> : null}</QueryClientProvider>
      </I18nextProvider>,
    ),
  )
}
function reply(config: InternalAxiosRequestConfig, data: unknown, status = 200) {
  return { config, data, status, statusText: 'fixture', headers: {} }
}
const providerList = {
  providers: [{ provider: 'codex', plugin_id: 'test-plugin', supports_reset: true }],
}
function credential(id: string) {
  return normalizeCredentialResource(
    {
      id: 'id-' + id,
      auth_index: id,
      provider: 'codex',
      quota_plugin_id: 'test-plugin',
      supports_quota: true,
    },
    0,
  )
}
let quota: ReturnType<typeof usePluginQuota>
let other: ReturnType<typeof usePluginQuota>
let upstream: ReturnType<typeof useUpstreamQuota>
function Quota() {
  quota = usePluginQuota(credential('one'))
  other = usePluginQuota(credential('two'))
  upstream = useUpstreamQuota()
  return null
}

test('reset survives drawer remount and excludes same-credential and batch operations only', async () => {
  const pending = Promise.withResolvers<void>()
  const calls: string[] = []
  axios.defaults.adapter = async (config) => {
    if (config.method === 'get')
      return reply(config, config.url?.endsWith('/providers') ? providerList : { items: [] })
    calls.push(config.url!)
    if (config.url === '/credentials/quota/reset') await pending.promise
    return reply(config, { status: 'ok' })
  }
  await show(Quota)
  expect(quota.resettable).toBe(true)
  await act(async () => {
    quota.reset.mutate()
    quota.reset.mutate()
    quota.fetch.mutate()
  })
  await show(null)
  await show(Quota)
  expect(quota.busy).toBe(true)
  expect(quota.resettable).toBe(false)
  expect(upstream.collectingIds.has('one')).toBe(true)
  await act(async () => {
    quota.reset.mutate()
    expect(await upstream.syncCredentialQuota('one')).toBeNull()
    expect(await upstream.syncQuota()).toBeNull()
    other.fetch.mutate()
  })
  expect(calls).toEqual(['/credentials/quota/reset', '/credentials/quota/fetch'])
  await act(async () => pending.resolve())
  expect(quota.resettable).toBe(true)
})

test('a late reset timeout does not lock the same credential on a new connection', async () => {
  const pending = Promise.withResolvers<void>()
  axios.defaults.adapter = async (config) => {
    if (config.method === 'get')
      return reply(config, config.url?.endsWith('/providers') ? providerList : { items: [] })
    await pending.promise
    throw new AxiosError('timeout', 'ECONNABORTED', config)
  }
  await show(Quota)
  await act(async () => quota.reset.mutate())
  expect(quota.busy).toBe(true)
  await act(async () => {
    useSessionStore.setState({ connectedAt: 'connection-b' })
  })
  expect(quota.busy).toBe(false)
  expect(quota.resettable).toBe(true)
  await act(async () => pending.resolve())
  expect(quota.checkPlugin).toBeUndefined()
  expect(quota.resettable).toBe(true)
  await act(async () => {
    useSessionStore.setState(connection)
  })
  expect(quota.checkPlugin).toBe('test-plugin')
  expect(quota.resettable).toBe(false)
})

test('batch and single collection prevent a reset until the collection settles', async () => {
  let pending = Promise.withResolvers<void>()
  const calls: string[] = []
  axios.defaults.adapter = async (config) => {
    if (config.method === 'get')
      return reply(config, config.url?.endsWith('/providers') ? providerList : { items: [] })
    calls.push(config.url!)
    await pending.promise
    return reply(config, { accepted: 0, running: false })
  }
  await show(Quota)
  for (const batch of [true, false]) {
    pending = Promise.withResolvers<void>()
    let collection: Promise<unknown>
    await act(async () => {
      collection = batch ? upstream.syncQuota() : upstream.syncCredentialQuota('one')
      quota.reset.mutate()
    })
    expect(quota.busy).toBe(true)
    expect(other.busy).toBe(batch)
    await act(async () => {
      pending.resolve()
      await collection
    })
    expect(quota.resettable).toBe(true)
  }
  expect(calls).toEqual(['/quota/collect', '/quota/collect'])
})

for (const failure of ['500', 'timeout']) {
  test(
    'an ambiguous quota reset (' + failure + ') requires a successful read from the same plugin',
    async () => {
      const pending = Promise.withResolvers<void>()
      const calls: string[] = []
      let failRead = true
      axios.defaults.adapter = async (config) => {
        if (config.method === 'get')
          return reply(config, config.url?.endsWith('/providers') ? providerList : { items: [] })
        calls.push(config.url!)
        if (config.url === '/credentials/quota/reset') {
          await pending.promise
          if (failure === 'timeout') throw new AxiosError('timeout', 'ECONNABORTED', config)
          throw new AxiosError(
            'cooldown failed',
            'ERR_BAD_RESPONSE',
            config,
            null,
            reply(config, {}, 500),
          )
        }
        if (failRead) throw new Error('unreachable')
        return reply(config, { subscription: { plan: 'pro' } })
      }
      await show(Quota)
      await act(async () => quota.reset.mutate())
      await show(null)
      await act(async () => pending.resolve())
      await show(Quota)
      expect(quota.checkPlugin).toBe('test-plugin')
      expect(quota.resettable).toBe(false)
      expect(other.resettable).toBe(true)
      await act(async () => {
        quota.reset.mutate()
        quota.fetch.mutate()
      })
      expect(quota.resettable).toBe(false)
      failRead = false
      await act(async () => quota.fetch.mutate())
      expect(quota.resettable).toBe(true)
      expect(calls).toEqual([
        '/credentials/quota/reset',
        '/plugins/test-plugin/quota',
        '/plugins/test-plugin/quota',
      ])
    },
  )
}

function eventPage(id: string, seq: number) {
  return {
    items: [
      {
        id: id + seq,
        session_id: id,
        request_id: id + seq,
        timestamp: '2026-12-21T00:00:00Z',
        model: 'test',
      },
    ],
    total: 1,
  }
}
test('staged live events cannot be accepted into another session while its live read is pending', async () => {
  browser.localStorage.setItem('hmc:request-events:live', 'true')
  let sessionId = 'A'
  let events: ReturnType<typeof useRequestEventsWorkbench>
  const pending = Promise.withResolvers<void>()
  const calls = new Map<string, number>()
  axios.defaults.adapter = async (config) => {
    if (config.url !== '/request-events') return reply(config, {})
    const id = config.params.session_id
    const count = (calls.get(id) ?? 0) + 1
    calls.set(id, count)
    if (id === 'B' && count > 1) await pending.promise
    return reply(config, eventPage(id, count))
  }
  function Events() {
    events = useRequestEventsWorkbench({ sessionId })
    return null
  }
  await show(Events)
  expect(events.pendingEventCount).toBe(1)
  sessionId = 'B'
  await show(Events)
  expect(calls.get('B')).toBe(2)
  expect(events.pendingEventCount).toBe(0)
  await act(async () => events.acceptPendingEvents())
  expect(events.events?.items[0].sessionId).toBe('B')
  await act(async () => pending.resolve())
  expect(events.pendingEventCount).toBe(1)
  await act(async () => events.acceptPendingEvents())
  expect(events.events?.items[0].id).toBe('B2')
})

test('URL scope and connection changes reset page and detail in both request and usage lists', async () => {
  let scope: SessionScope = { sessionId: 'a' }
  let events: ReturnType<typeof useRequestEventsWorkbench>
  let usage: ReturnType<typeof useUsageObservabilityWorkbench>
  axios.defaults.adapter = async (config) => reply(config, eventPage('a', 1))
  function Records() {
    events = useRequestEventsWorkbench(scope)
    usage = useUsageObservabilityWorkbench(scope)
    return null
  }
  await show(Records)
  for (const next of [{ parentSessionId: 'b' }, { rootSessionId: 'c' }, {}, null]) {
    await act(async () => {
      events.setOffset(25)
      usage.setRecordOffset(25)
      events.selectEvent(events.events!.items[0])
      usage.selectRecord('a1')
    })
    expect([events.filters.offset, usage.filters.offset]).toEqual([25, 25])
    expect(events.selectedEventId).toBe('a1')
    if (next) {
      scope = next
      await show(Records)
    } else {
      await act(async () => {
        useSessionStore.setState({ connectedAt: 'connection-b' })
      })
    }
    expect([events.filters.offset, usage.filters.offset]).toEqual([0, 0])
    expect([events.selectedEventId, usage.selectedRecordId]).toEqual([null, null])
  }
})

const page = { offset: 0, limit: 10 }
const filters = { from: '', to: '', timezone: 'UTC', model: '', user: '', provider: '' }
const settings = {
  report_timezone: 'UTC',
  model_source: 'request',
  allow_unpriced_models: true,
  public_model_pricing: false,
}
let billing: ReturnType<typeof useBillingWorkbench>
function Billing() {
  billing = useBillingWorkbench('overview', filters, page, page)
  return null
}

test('billing publishes a partial readback and invalidates reports only on the active connection', async () => {
  const saved = { ...settings }
  const methods: string[] = []
  axios.defaults.adapter = async (config) => {
    methods.push(config.method!)
    if (config.method === 'patch') saved.public_model_pricing = true
    return reply(config, { ...saved })
  }
  const report = ['billing', 'charges', connection.baseUrl, connection.connectedAt, filters]
  const inactive = ['billing', 'charges', connection.baseUrl, 'connection-b', filters]
  client.setQueryData(report, [])
  client.setQueryData(inactive, [])
  await show(Billing)
  let failure: unknown
  await act(async () => {
    try {
      await billing.updateBillingSettings({ allowUnpricedModels: false, publicModelPricing: true })
    } catch (error) {
      failure = error
    }
  })
  expect(failure).toBeInstanceOf(BillingSettingsUnconfirmed)
  expect((failure as BillingSettingsUnconfirmed).fields).toEqual(['allowUnpricedModels'])
  expect(billing.billingSettings).toMatchObject({
    allowUnpricedModels: true,
    publicModelPricing: true,
  })
  expect(methods).toEqual(['get', 'patch', 'get'])
  expect(client.getQueryState(report)?.isInvalidated).toBe(true)
  expect(client.getQueryState(inactive)?.isInvalidated).toBe(false)
})

test('settings GETs started before or during PATCH cannot overwrite the confirmed values', async () => {
  const reads = Promise.withResolvers<void>()
  const patch = Promise.withResolvers<void>()
  const signals: InternalAxiosRequestConfig['signal'][] = []
  let delay = false
  let saved = false
  axios.defaults.adapter = async (config) => {
    if (config.method === 'patch') {
      await patch.promise
      saved = true
      return reply(config, { ...settings, allow_unpriced_models: false })
    }
    // Only the verification GET starts after the write. Earlier reads stay stale.
    if (saved) return reply(config, { ...settings, allow_unpriced_models: false })
    if (delay) {
      signals.push(config.signal)
      await reads.promise
    }
    return reply(config, settings)
  }
  await show(Billing)
  delay = true
  const refreshes: Promise<unknown>[] = []
  let saving: Promise<unknown>
  await act(async () => {
    refreshes.push(billing.refreshBillingSettings())
  })
  await act(async () => {
    saving = billing.updateBillingSettings({ allowUnpricedModels: false })
  })
  expect(signals[0]?.aborted).toBe(true)
  await act(async () => {
    refreshes.push(billing.refreshBillingSettings())
  })
  await act(async () => {
    patch.resolve()
    await saving
  })
  expect(billing.billingSettings?.allowUnpricedModels).toBe(false)
  expect(signals.every((signal) => signal?.aborted)).toBe(true)
  await act(async () => {
    reads.resolve()
    await Promise.all(refreshes)
  })
  expect(billing.billingSettings?.allowUnpricedModels).toBe(false)
})

function oauthHarness() {
  let current: ReturnType<typeof useCredentialOAuth>
  let closed = 0
  let refreshed = 0
  let sequence = 0
  const polls: Array<{ state?: string; finish: () => void }> = []
  const workbench: Parameters<typeof useCredentialOAuth>[0] = {
    connection: 'a',
    startOAuth: async ({ provider }) => ({
      provider,
      url: 'https://example.invalid',
      state: provider + ++sequence,
      flow: 'device',
      userCode: null,
    }),
    checkOAuthStatus: async (state) => {
      const result = Promise.withResolvers<CredentialOAuthStatus>()
      polls.push({ state, finish: () => result.resolve({ status: 'ok', error: null }) })
      return result.promise
    },
    cancelOAuth: async () => true,
    submitOAuthCallback: async () => {},
    refreshCredentials: async () => {
      refreshed++
    },
  }
  function OAuth() {
    current = useCredentialOAuth(workbench, () => closed++)
    return null
  }
  return {
    OAuth,
    workbench,
    polls,
    get current() {
      return current
    },
    get closed() {
      return closed
    },
    get refreshed() {
      return refreshed
    },
  }
}

test('one OAuth success leaves another provider polling until both complete', async () => {
  const h = oauthHarness()
  await show(h.OAuth)
  await act(async () => h.current.onStartOAuth('codex'))
  await act(async () => h.current.onStartOAuth('meta'))
  expect(h.polls.map((p) => p.state)).toEqual(['codex1', 'meta2'])
  await act(async () => h.polls[0].finish())
  expect(Object.keys(h.current.oauthSessions)).toEqual(['meta'])
  expect(h.current.oauthStatuses.meta?.status).toBe('wait')
  expect(h.closed).toBe(0)
  await act(async () => h.polls[1].finish())
  expect(h.current.oauthSessions).toEqual({})
  expect(h.refreshed).toBe(2)
  expect(h.closed).toBe(1)
})

test('manual and automatic OAuth checks settle once and a restarted attempt survives an older refresh', async () => {
  const h = oauthHarness()
  const refresh = Promise.withResolvers<void>()
  let refreshes = 0
  h.workbench.refreshCredentials = async () => {
    refreshes++
    await refresh.promise
  }
  await show(h.OAuth)
  await act(async () => h.current.onStartOAuth('codex'))
  await act(async () => {
    void h.current.onCheckOAuthStatus('codex', 'codex1')
  })
  await act(async () => {
    h.polls[0].finish()
    h.polls[1].finish()
  })
  expect(refreshes).toBe(1)
  await act(async () => h.current.onStartOAuth('codex'))
  await act(async () => refresh.resolve())
  expect(h.current.oauthSessions.codex?.state).toBe('codex2')
  expect(h.closed).toBe(0)
  await act(async () => h.polls[2].finish())
  expect(h.closed).toBe(1)
})

test('cancelling one provider, closing the drawer and switching connections discard only stale OAuth results', async () => {
  const h = oauthHarness()
  await show(h.OAuth)
  await act(async () => h.current.onStartOAuth('codex'))
  await act(async () => h.current.onStartOAuth('meta'))
  await act(async () => h.current.onCancelOAuth('codex'))
  expect(Object.keys(h.current.oauthSessions)).toEqual(['meta'])
  await act(async () => h.current.reset())
  await act(async () => h.current.onStartOAuth('meta'))
  h.workbench.connection = 'b'
  await show(h.OAuth)
  await act(async () => h.polls.forEach((p) => p.finish()))
  expect(h.current.oauthSessions).toEqual({})
  expect(h.current.oauthStatuses).toEqual({})
  expect(h.refreshed).toBe(0)
  expect(h.closed).toBe(0)
})
