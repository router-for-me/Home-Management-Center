import { StrictMode, act } from 'react'

import {
  QueryClient,
  QueryClientProvider,
  defaultScheduler,
  notifyManager,
} from '@tanstack/react-query'

import axios from 'axios'
import { afterEach, beforeEach, expect, test } from 'bun:test'
import { Window } from 'happy-dom'
import { createInstance } from 'i18next'
import { type Root, createRoot } from 'react-dom/client'
import { I18nextProvider } from 'react-i18next'

import { usePrivateKey } from '@/features/access/use-private-credentials'
import { usePrivateLogin } from '@/features/access/use-private-login'
import { en } from '@/lib/i18n/locales/en'

const originalAdapter = axios.defaults.adapter
const session = { baseUrl: 'http://local.test/user', token: 'test-session-value' }
const start = {
  status: 'pending',
  flow: 'browser',
  provider: 'codex',
  url: 'https://example.test/login?state=test-login-state',
  state: 'test-login-state',
  expires_at: new Date(Date.now() + 600_000).toISOString(),
}
const i18n = createInstance()
const previous = new Map<string, PropertyDescriptor | undefined>()
let browser: Window
let root: Root
let client: QueryClient
let login: ReturnType<typeof usePrivateLogin>
let keys: ReturnType<typeof usePrivateKey>
let completed: string[]
let requests: string[]
let phase: string

function Harness() {
  login = usePrivateLogin({
    session,
    onClose: () => {},
    onComplete: (id) => completed.push(id),
    refresh: () => {},
  })
  keys = usePrivateKey(session, 'cred-one', () => {})
  return <input ref={login.redirect} />
}

beforeEach(async () => {
  browser = new Window()
  for (const [key, value] of Object.entries({
    window: browser,
    document: browser.document,
    IS_REACT_ACT_ENVIRONMENT: true,
  })) {
    previous.set(key, Object.getOwnPropertyDescriptor(globalThis, key))
    Object.defineProperty(globalThis, key, { configurable: true, writable: true, value })
  }
  await i18n.init({ lng: 'en', defaultNS: 'common', resources: { en } })
  notifyManager.setScheduler(queueMicrotask)
  client = new QueryClient()
  root = createRoot(browser.document.createElement('div') as unknown as HTMLElement)
  completed = []
  requests = []
  phase = 'pending'
  axios.defaults.adapter = async (config) => {
    requests.push(config.method + ' ' + config.url)
    let data: unknown
    switch (config.url) {
      case '/credentials/cred-one/reauthorize':
        data = start
        break
      case '/oauth/status':
        data = { status: phase, provider: start.provider, credential_id: 'cred-one' }
        break
      case '/oauth/callback':
        data = { status: 'exchanging', provider: start.provider, credential_id: 'cred-one' }
        break
      case '/oauth/session':
        data = { status: 'ok' }
        break
      case '/credentials/cred-one/key':
        data = { id: 9, key_type: 'dedicated', api_key: 'test-dedicated-secret' }
        break
      default:
        throw new Error('Unexpected request')
    }
    return { data, config, status: 200, statusText: 'OK', headers: {} }
  }
  await act(async () => {
    root.render(
      <StrictMode>
        <I18nextProvider i18n={i18n}>
          <QueryClientProvider client={client}>
            <Harness />
          </QueryClientProvider>
        </I18nextProvider>
      </StrictMode>,
    )
  })
})
afterEach(async () => {
  await act(async () => root.unmount())
  client.clear()
  notifyManager.setScheduler(defaultScheduler)
  axios.defaults.adapter = originalAdapter
  for (const [key, descriptor] of previous) {
    if (descriptor) Object.defineProperty(globalThis, key, descriptor)
    else Reflect.deleteProperty(globalThis, key)
  }
  await browser.happyDOM.close()
})

test('a stale pending poll cannot reopen the callback form or complete a renewal', async () => {
  await act(async () => login.start.mutateAsync({ credentialId: 'cred-one' }))
  expect(requests).toContain('get /oauth/status')
  expect(completed).toEqual([])
  login.redirect.current!.value =
    'http://localhost:1455/auth/callback?state=test-login-state&code=test-callback-code'
  await act(async () => login.submit.mutateAsync())
  await act(async () => client.refetchQueries({ queryKey: ['user-oauth-status'] }))
  expect(login.phase).toBe('exchanging')
  expect(completed).toEqual([])
  expect(login.redirect.current!.value).toBe('')
  phase = 'complete'
  await act(async () => client.refetchQueries({ queryKey: ['user-oauth-status'] }))
  expect(completed).toEqual(['cred-one'])
  expect(login.login).toBeNull()
  expect(requests).not.toContain('get /credentials/cred-one/key')
  expect(requests).not.toContain('delete /oauth/session')
})

test('only an explicit read reveals the key, and caches contain no login or key secrets', async () => {
  expect(requests).toEqual([])
  await act(async () => keys.action.mutateAsync('read'))
  expect(keys.key?.secret).toBe('test-dedicated-secret')
  await act(async () => keys.hide())
  expect(keys.key).toBeNull()
  await act(async () => login.start.mutateAsync({ credentialId: 'cred-one' }))
  login.redirect.current!.value =
    'http://localhost:1455/auth/callback?state=test-login-state&code=test-callback-code'
  await act(async () => login.submit.mutateAsync())
  const cached = JSON.stringify([
    client
      .getQueryCache()
      .getAll()
      .map((q) => [q.queryKey, q.state]),
    client
      .getMutationCache()
      .getAll()
      .map((m) => [m.options.mutationKey, m.state]),
  ])
  for (const secret of [start.state, 'test-callback-code', session.token, 'test-dedicated-secret'])
    expect(cached).not.toContain(secret)
  await act(async () => root.render(null))
  expect(requests.filter((r) => r === 'delete /oauth/session')).toHaveLength(1)
})
