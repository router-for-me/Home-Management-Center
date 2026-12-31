import axios, { type InternalAxiosRequestConfig } from 'axios'
import { afterEach, describe, expect, test } from 'bun:test'

import { fetchUserApiKeys } from '@/lib/api/user/api-keys'
import { normalizeUserCapabilities } from '@/lib/api/user/capabilities'
import {
  cancelPrivateLogin,
  changePrivateCredential,
  getPrivateCredential,
  listPrivateCredentials,
  matchesPrivateCallback,
  readPrivateLogin,
  requestPrivateKey,
  startPrivateLogin,
  submitPrivateCallback,
} from '@/lib/api/user/credentials'
import { normalizeUserModelCatalog } from '@/lib/api/user/models'

const adapter = axios.defaults.adapter
const session = { baseUrl: 'http://workspace.test/user', token: 'test-session' }
afterEach(() => {
  axios.defaults.adapter = adapter
})

function userResponses(...responses: unknown[]) {
  const requests: { method?: string; url?: string; body: unknown; params: unknown }[] = []
  axios.defaults.adapter = async (config: InternalAxiosRequestConfig) => {
    expect(config.baseURL).toBe(session.baseUrl)
    expect(config.headers.Authorization).toBe('Bearer ' + session.token)
    requests.push({
      method: config.method,
      url: config.url,
      body: config.data ? JSON.parse(config.data) : undefined,
      params: config.params,
    })
    return { data: responses.shift(), config, status: 200, statusText: 'OK', headers: {} }
  }
  return requests
}

const item = {
  id: 'id-a',
  provider: 'codex',
  name: 'account',
  account_id: '',
  disabled: false,
  status: 'active',
  service_available: false,
  api_key_id: 23,
  key_type: 'dedicated',
  masked_key: '••••abcd',
  created_at: '2026-12-27T16:00:00Z',
  last_refreshed_at: null,
  quota: {
    status: 'low',
    freshness: 'stale',
    observed_at: null,
    reset_at: null,
    windows: [
      {
        id: 'primary',
        status: 'low',
        unit: 'percentage',
        is_unlimited: false,
        limit: null,
        used: 0,
        remaining: null,
        used_ratio: 0,
        remaining_ratio: 0.15,
        reset_at: null,
        window_seconds: 3600,
      },
    ],
  },
}

describe('user private credentials', () => {
  test('recognizes credential-scoped model access independently of model groups', () => {
    expect(
      normalizeUserModelCatalog(
        { access: { reason: 'credentials', restricted: true, api_key_count: 2 } },
        'accessible',
      ).access,
    ).toEqual({ reason: 'credentials', restricted: true, apiKeyCount: 2 })
  })
  test('the presence of an empty provider list differs from a legacy server', () => {
    expect(normalizeUserCapabilities({}).oauthProviders).toBeUndefined()
    expect(normalizeUserCapabilities({ oauth_providers: [] }).oauthProviders).toEqual([])
    expect(
      normalizeUserCapabilities({
        capabilities: {},
        oauth_providers: ['codex', 'codex', '  copilot ', null, 4, ''],
      }).oauthProviders,
    ).toEqual(['codex', 'copilot'])
  })
  test('projects only safe fields, keeps zero and null distinct and separates availability from enablement', async () => {
    const requests = userResponses(
      { items: [{ ...item, proxy_url: 'omit', api_key: 'omit', metadata: { token: 'omit' } }] },
      item,
    )
    const [first] = await listPrivateCredentials(session)
    expect(first).toEqual(await getPrivateCredential(session, item.id))
    expect(JSON.stringify(first)).not.toContain('omit')
    expect(first).toMatchObject({
      disabled: false,
      serviceAvailable: false,
      keyId: 23,
      accountId: '',
      quota: {
        status: 'low',
        freshness: 'stale',
        windows: [
          {
            used: 0,
            usedRatio: 0,
            remaining: null,
            remainingRatio: 0.15,
            limit: null,
            seconds: 3600,
          },
        ],
      },
    })
    expect(requests.map((r) => r.url)).toEqual(['/credentials', '/credentials/id-a'])
  })
  test('ordinary keys never include private keys, regardless of their prefix', async () => {
    userResponses({
      items: [
        { id: 5, key_type: 'dedicated', api_key: 'custom' },
        { id: 7, api_key: 'sk_private_legacy' },
        { id: 9, key_type: 'private_pool', api_key: 'alternate' },
        { id: 10, key_type: 'public', api_key: 'old' },
      ],
    })
    expect((await fetchUserApiKeys(session)).map((k) => k.id)).toEqual([7, 10])
  })
  test('uses scoped routes and boolean disabled, distinguishing zero newly queued jobs', async () => {
    const ok = { status: 'ok' }
    const requests = userResponses(ok, ok, { accepted: 0 }, { accepted: 1 }, ok)
    await changePrivateCredential(session, item.id, 'disable')
    await changePrivateCredential(session, item.id, 'enable')
    expect(await changePrivateCredential(session, item.id, 'quota')).toBe(0)
    expect(await changePrivateCredential(session, item.id, 'quota')).toBe(1)
    await changePrivateCredential(session, item.id, 'delete')
    expect(requests.map((r) => [r.method, r.url, r.body])).toEqual([
      ['patch', '/credentials/id-a', { disabled: true }],
      ['patch', '/credentials/id-a', { disabled: false }],
      ['post', '/credentials/id-a/quota', undefined],
      ['post', '/credentials/id-a/quota', undefined],
      ['delete', '/credentials/id-a', undefined],
    ])
  })
  test('pool lifecycle and dedicated reads and rotation send no body or secret', async () => {
    const pool = { id: 2, key_type: 'private_pool', api_key: 'pool-test' }
    const dedicated = { id: 3, key_type: 'dedicated', api_key: 'dedicated-test' }
    const requests = userResponses(pool, pool, pool, { status: 'ok' }, dedicated, dedicated, pool)
    for (const op of ['create', 'read', 'rotate'] as const)
      expect(await requestPrivateKey(session, null, op)).toEqual({ id: 2, secret: 'pool-test' })
    expect(await requestPrivateKey(session, null, 'revoke')).toBeNull()
    for (const op of ['read', 'rotate'] as const)
      expect(await requestPrivateKey(session, 'a', op)).toEqual({ id: 3, secret: 'dedicated-test' })
    await expect(requestPrivateKey(session, 'a', 'revoke')).rejects.toThrow('dedicated_api_key')
    await expect(requestPrivateKey(session, 'a', 'create')).rejects.toThrow('dedicated_api_key')
    expect(requests.map((r) => [r.method, r.url])).toEqual([
      ['post', '/private-pool/key'],
      ['get', '/private-pool/key'],
      ['post', '/private-pool/key/rotate'],
      ['delete', '/private-pool/key'],
      ['get', '/credentials/a/key'],
      ['post', '/credentials/a/key/rotate'],
    ])
    expect(requests.every((r) => r.body === undefined && r.params === undefined)).toBe(true)
    await expect(requestPrivateKey(session, 'a', 'read')).rejects.toThrow()
  })
})

describe('user OAuth', () => {
  const start = {
    status: 'pending',
    flow: 'browser',
    provider: 'codex',
    url: 'https://provider.test/auth?state=abc',
    state: 'abc',
    expires_at: '2026-12-30T11:15:00.123456789+08:00',
  }
  const callback = 'http://localhost:1455/auth/callback?state=abc&code=example'
  test('a renewal has an ID while pending and a repeated callback can return exchanging', async () => {
    const status = { provider: start.provider, credential_id: 'id-a' }
    const requests = userResponses(
      start,
      { ...status, status: 'pending' },
      { ...status, status: 'exchanging' },
      { ...status, status: 'complete' },
    )
    const login = await startPrivateLogin(session, { credentialId: 'id-a' })
    expect(login.flow).toBe('browser')
    expect(await readPrivateLogin(session, login.state)).toMatchObject({
      credentialId: 'id-a',
      status: 'pending',
    })
    expect((await submitPrivateCallback(session, login.state, callback)).status).toBe('exchanging')
    expect((await readPrivateLogin(session, login.state)).status).toBe('complete')
    expect(requests[0]).toMatchObject({ url: '/credentials/id-a/reauthorize', body: {} })
    expect(requests[1]).toMatchObject({ url: '/oauth/status', params: { state: 'abc' } })
    expect(requests[2]).toEqual({
      method: 'post',
      url: '/oauth/callback',
      body: { state: 'abc', redirect_url: callback },
      params: undefined,
    })
  })
  test('a device grant may omit user_code; preserve the full verification link and allow cancellation', async () => {
    const url = 'https://provider.test/device?code=a%2Bb&lang=en'
    const requests = userResponses(
      { ...start, provider: 'kimi', flow: 'device', url },
      { status: 'ok' },
    )
    const login = await startPrivateLogin(session, { provider: 'kimi' })
    expect(login.url).toBe(url)
    expect(login.flow).toBe('device')
    expect(login.userCode).toBeUndefined()
    await cancelPrivateLogin(session, login.state)
    expect(requests[0]).toMatchObject({ url: '/oauth/start', body: { provider: 'kimi' } })
    expect(requests[1]).toMatchObject({
      method: 'delete',
      url: '/oauth/session',
      params: { state: 'abc' },
    })
  })
  test('a redirect must have one matching state and exactly one code or error', () => {
    expect(matchesPrivateCallback('abc', callback)).toBe(true)
    expect(matchesPrivateCallback('abc', callback.replace('code=example', 'error=denied'))).toBe(
      true,
    )
    for (const value of [
      callback + '&state=abc',
      callback + '&code=b',
      callback + '&error=x',
      callback + '#extra',
      callback.replace('abc', 'xyz'),
      callback.replace('example', ''),
      'not a URL',
    ]) {
      expect(matchesPrivateCallback('abc', value)).toBe(false)
    }
  })
  test('rejects a malformed completion, unsafe link and unrecognized flow', async () => {
    userResponses(
      { status: 'complete', provider: 'copilot', credential_id: '' },
      { ...start, url: 'javascript:example' },
      { ...start, flow: 'unknown' },
    )
    await expect(readPrivateLogin(session, 'abc')).rejects.toThrow()
    await expect(startPrivateLogin(session, { provider: 'codex' })).rejects.toThrow()
    await expect(startPrivateLogin(session, { provider: 'codex' })).rejects.toThrow()
  })
  test('failed callbacks retain only the API error, without an Axios request or callback', async () => {
    axios.defaults.adapter = async (config) => {
      throw new axios.AxiosError(
        'failed',
        'ERR_BAD_REQUEST',
        config,
        {},
        {
          data: { error: 'invalid_callback' },
          config,
          headers: {},
          status: 400,
          statusText: 'Bad request',
        },
      )
    }
    const error = await submitPrivateCallback(session, 'abc', callback).catch((err) => err)
    expect(error).toMatchObject({ code: 'invalid_callback', status: 400 })
    expect(JSON.stringify(error)).not.toContain('example')
    expect(error.config).toBeUndefined()
  })
})
