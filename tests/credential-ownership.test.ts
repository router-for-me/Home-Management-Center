import axios from 'axios'
import { afterEach, describe, expect, test } from 'bun:test'

import { filterCredentialResources } from '@/features/credentials/credential-filters'
import {
  deleteAccessKey,
  fetchAccessKeysSnapshot,
  generateAccessKey,
  hasInvalidKeyPrefix,
  normalizeAccessKey,
  replaceAccessKeys,
  updateAccessKey,
  updateAccessKeyBindings,
} from '@/lib/api/management/access-keys'
import { refreshCredentialTokens, refreshSelector } from '@/lib/api/management/credential-actions'
import {
  deleteCredentialResource,
  fetchCredentialRawMetadata,
  fetchCredentialSnapshot,
  normalizeCredentialResource,
  updateCredentialMetadata,
  updateCredentialStatus,
} from '@/lib/api/management/credentials'
import {
  fetchCredentialProxy,
  fetchProxyPools,
  importProxies,
  patchProxies,
  proxyPoolSaveError,
  setProxyAssignment,
  testProxies,
  updateProxyPool,
} from '@/lib/api/management/proxy-pools'
import { fetchUsersSnapshot, userPatch } from '@/lib/api/management/users'

const session = { baseUrl: 'http://management.test', managementKey: 'test-management' }
const adapter = axios.defaults.adapter
afterEach(() => {
  axios.defaults.adapter = adapter
})

function responses(...values: unknown[]) {
  const requests: { method?: string; path?: string; body: unknown; params: unknown }[] = []
  axios.defaults.adapter = async (config) => {
    requests.push({
      method: config.method,
      path: config.url,
      body: config.data ? JSON.parse(config.data) : undefined,
      params: config.params,
    })
    return {
      data: values.shift() ?? { status: 'ok' },
      status: 200,
      statusText: 'OK',
      headers: {},
      config,
    }
  }
  return requests
}
const scope = {
  ownership: 'private' as const,
  userId: 7,
  provider: 'codex',
  proxyId: 'west',
  status: 'active',
}
const params = {
  ownership: 'private',
  user_id: 7,
  provider: 'codex',
  proxy_id: 'west',
  status: 'active',
}
const entry = {
  id: 'credential-a',
  name: 'duplicate.json',
  ownership: 'private',
  user_id: 7,
  username: 'alice',
  api_key_id: 11,
  provider: 'codex',
  type: 'oauth',
  status: 'active',
  proxy_id: 'west',
  effective_proxy_id: 'west',
  proxy_name: 'West',
}
const credential = normalizeCredentialResource(entry, 0, scope)

describe('Home management ownership', () => {
  test('the same filters and stable id follow a row through status, fields, refresh, and deletion', async () => {
    const requests = responses(
      { files: [entry] },
      {},
      {},
      { ok: true, auth: entry },
      { ok: true, results: [{ id: entry.id, success: false }] },
    )
    const [item] = (await fetchCredentialSnapshot(session, scope)).resources
    expect(item).toMatchObject({
      userId: 7,
      username: 'alice',
      apiKeyId: 11,
      ownership: 'private',
      effectiveProxyId: 'west',
      proxyName: 'West',
    })
    await updateCredentialStatus(session, item, true)
    await updateCredentialMetadata(session, item, { maxInFlight: 0, concurrencyVersion: 3 })
    const target = refreshSelector(item)
    expect(target).toEqual({ id: entry.id, filters: scope })
    await refreshCredentialTokens(session, target!)
    expect(await refreshCredentialTokens(session, { all: true, filters: scope })).toEqual([
      { id: entry.id, success: false },
    ])
    await deleteCredentialResource(session, item)
    expect(requests).toEqual([
      { method: 'get', path: '/credentials', body: undefined, params },
      {
        method: 'patch',
        path: '/credentials/status',
        body: { name: entry.id, disabled: true },
        params,
      },
      {
        method: 'patch',
        path: '/credentials/fields',
        body: { id: entry.id, max_in_flight: 0, version: 3 },
        params,
      },
      { method: 'post', path: '/credentials/refresh', body: { id: entry.id }, params },
      { method: 'post', path: '/credentials/refresh', body: { all: true }, params },
      {
        method: 'delete',
        path: '/credentials',
        body: undefined,
        params: { ...params, id: entry.id },
      },
    ])
  })
  test('does not read or change private raw metadata or change a fixed public exit through fields', async () => {
    const requests = responses()
    await expect(fetchCredentialRawMetadata(session, credential)).rejects.toThrow(
      'private_credential',
    )
    await expect(updateCredentialMetadata(session, credential, { note: 'new' })).rejects.toThrow(
      'private_credential',
    )
    const assigned = normalizeCredentialResource({ ...entry, ownership: 'public' }, 0)
    await expect(updateCredentialMetadata(session, assigned, { proxyUrl: '' })).rejects.toThrow(
      'credential_proxy_assigned',
    )
    expect(requests).toHaveLength(0)
  })
  test('matches configured exits by effective id and narrows the result by owner even with duplicate filenames', () => {
    const other = normalizeCredentialResource(
      { ...entry, id: 'other', user_id: 8, username: 'different' },
      1,
    )
    const inherited = normalizeCredentialResource(
      { ...entry, id: 'public', ownership: 'public', proxy_id: '', user_id: undefined },
      2,
    )
    const rows = [credential, other, inherited]
    const filters = {
      scope,
      search: 'alice',
      providerFilter: 'all',
      quotaAvailable: false,
      attentionOnly: false,
      websocketOnly: false,
      statusFilter: 'active' as const,
    }
    expect(filterCredentialResources(rows, new Map(), filters)).toEqual([credential])
    expect(
      filterCredentialResources(rows, new Map(), {
        ...filters,
        search: '',
        scope: { proxyId: 'west' },
      }),
    ).toEqual(rows)
    expect(
      refreshSelector(normalizeCredentialResource({ ...entry, auth_kind: 'api_key' }, 0)),
    ).toBeNull()
  })
})

describe('key scope boundaries', () => {
  const dedicated = {
    id: 1,
    key_type: 'dedicated',
    api_key: 'custom',
    user_id: 7,
    auth_id: 'a',
    channels_removed: true,
    model_groups_removed: true,
  }
  const pool = { id: 2, key_type: 'private_pool', api_key: 'older-pool', user_id: 7 }
  test('key_type has precedence over spelling and generated prefixes match each scope', () => {
    expect(normalizeAccessKey(dedicated, 0)).toMatchObject({
      privateKey: true,
      authId: 'a',
      channelsRemoved: true,
      modelGroupsRemoved: true,
    })
    expect(normalizeAccessKey('sk_pool_legacy', 1).privateKey).toBe(false)
    for (const [type, prefix] of [
      ['public', 'sk_public_'],
      ['dedicated', 'sk_private_'],
      ['private_pool', 'sk_pool_'],
    ] as const) {
      const value = generateAccessKey(type)
      expect(value.startsWith(prefix)).toBe(true)
      expect(hasInvalidKeyPrefix(value, type)).toBe(false)
      expect(hasInvalidKeyPrefix(value, type === 'public' ? 'dedicated' : 'public')).toBe(true)
      expect(hasInvalidKeyPrefix('custom', type)).toBe(false)
    }
  })
  for (const key of [dedicated, pool]) {
    test(
      key.key_type + ' forbids reassignment or deletion and rotates without widening groups',
      async () => {
        const resource = normalizeAccessKey(key, 0)
        const requests = responses()
        await expect(deleteAccessKey(session, resource)).rejects.toThrow()
        await expect(updateAccessKeyBindings(session, resource, { userId: null })).rejects.toThrow()
        await updateAccessKey(session, resource, { value: 'next' })
        await updateAccessKeyBindings(session, resource, {
          userId: 7,
          channelGroupIds: [2],
          modelGroupIds: [5],
        })
        expect(requests.map((r) => r.body)).toEqual([
          { id: key.id, value: { api_key: 'next' } },
          { id: key.id, channels: [2], model_groups: [5] },
        ])
      },
    )
  }
  test('replacement never resubmits private entries', async () => {
    const requests = responses({
      api_key_entries: [
        dedicated,
        pool,
        { id: 4, api_key: 'public', key_type: 'public', user_id: 7 },
      ],
    })
    const snapshot = await fetchAccessKeysSnapshot(session)
    expect(snapshot.resources).toHaveLength(3)
    await replaceAccessKeys(session, ['custom', 'older-pool', 'public'], snapshot)
    expect(requests[1].body).toEqual({
      api_key_entries: [{ api_key: 'public', user_id: 7, channels: [], model_groups: [] }],
    })
  })
})

describe('fixed exits', () => {
  const slots = {
    max_users: 3,
    credential_count: 3,
    public_credential_count: 2,
    private_credential_count: 1,
    reserved_users: 1,
    remaining_users: 0,
    load_ratio: 4 / 3,
  }
  test('handles over-capacity, failure thresholds, and backends without stats', async () => {
    responses(
      {
        items: [
          {
            id: 'west',
            ...slots,
            health_status: 'failed',
            consecutive_failures: 1,
            failure_threshold: 3,
            check_interval_seconds: 0,
          },
        ],
        stats: { ...slots, total: 1, healthy: 0, failed: 1 },
      },
      { items: [] },
    )
    const pools = await fetchProxyPools(session)
    expect(pools.stats).toMatchObject({
      capacity: 3,
      credentials: 3,
      remaining: 0,
      reserved: 1,
      publicCredentials: 2,
      privateCredentials: 1,
      loadRatio: 4 / 3,
    })
    expect(pools.items[0]).toMatchObject({
      health: 'failed',
      consecutiveFailures: 1,
      failureThreshold: 3,
      checkIntervalSeconds: 0,
    })
    expect((await fetchProxyPools(session)).stats).toBeNull()
  })
  test('edits only the capacity of an existing proxy and preserves explicit zero', async () => {
    const proxyUrl = 'socks5://192.0.2.1:1080'
    const requests = responses({
      items: [
        {
          ...slots,
          id: 'west',
          name: 'West',
          proxy_url: proxyUrl,
          enabled: true,
          priority: 0,
          max_users: 0,
          failure_threshold: 1,
          check_interval_seconds: 0,
        },
      ],
    })
    const [proxy] = (await fetchProxyPools(session)).items
    const input = {
      name: 'West',
      proxyUrl,
      enabled: true,
      priority: 0,
      maxUsers: 4,
      failureThreshold: 1,
      checkIntervalSeconds: 0,
      note: '',
    }
    await updateProxyPool(session, proxy, input)
    if (!proxy.slots) throw new Error('Missing proxy capacity')
    await updateProxyPool(
      session,
      { ...proxy, slots: { ...proxy.slots, capacity: 4 } },
      { maxUsers: 0 },
    )
    expect(requests.slice(1).map((r) => [r.method, r.path, r.body])).toEqual([
      ['patch', '/proxy/proxy-pools/west', { max_users: 4 }],
      ['patch', '/proxy/proxy-pools/west', { max_users: 0 }],
    ])
  })
  test('explains capacity errors without displaying raw proxy URLs', () => {
    const base = { status: 400, backendCode: 'invalid_body' }
    expect(proxyPoolSaveError({ ...base, message: 'duplicate proxy' }).reason).toBe('duplicate')
    expect(
      proxyPoolSaveError({ ...base, message: 'expected a SOCKS5 URL with a host and port' }).reason,
    ).toBe('socksRequired')
    expect(proxyPoolSaveError({ ...base, message: 'socks5://user:secret@host:1080' })).toEqual({
      reason: 'other',
      detail: '400 · invalid_body',
    })
  })
  test('line-level import results and per-exit tests preserve partial failures and explicit zero settings', async () => {
    const report = {
      imported: 1,
      failed: 1,
      duplicates: 1,
      errors: [
        { line: 2, reason: 'duplicate' },
        { line: 3, reason: 'invalid_socks5_url' },
      ],
    }
    const lines = ['socks5://192.0.2.1:1080', 'socks5://192.0.2.1:1080', 'bad']
    const ids = ['west', 'east']
    const items = [
      { id: 'west', result: 'passed' },
      { id: 'east', result: 'failed' },
    ]
    const requests = responses(report, { updated: 2 }, { items }, { items: [items[0]] })
    expect(await importProxies(session, lines, { maxUsers: 0, enabled: false })).toEqual(report)
    expect(await patchProxies(session, ids, { failureThreshold: 2, checkIntervalSeconds: 0 })).toBe(
      2,
    )
    expect(await testProxies(session, ids)).toEqual(items)
    expect(requests.map((r) => [r.method, r.path, r.body])).toEqual([
      ['post', '/proxy/proxy-pools/import', { lines, max_users: 0, enabled: false }],
      [
        'patch',
        '/proxy/proxy-pools/batch',
        { ids, failure_threshold: 2, check_interval_seconds: 0 },
      ],
      ['post', '/proxy/proxy-pools/batch/test', { ids }],
    ])
    await expect(testProxies(session, ids)).rejects.toThrow()
  })
  test('normalizes mixed bindings and reservations and updates assignments independently from enablement', async () => {
    const requests = responses(
      {
        users: [
          {
            id: 7,
            username: 'alice',
            disabled: true,
            proxy_binding: {
              status: 'mixed',
              credential_count: 1,
              assignments: [
                { credential_id: 'a', status: 'bound', proxy_id: 'west' },
                { status: 'reserved', proxy_id: 'east', reserved_until: '2026-12-30T01:20:00Z' },
              ],
            },
          },
        ],
      },
      {
        credential_id: 'a',
        ownership: 'public',
        proxy_id: '',
        effective_proxy_id: 'west',
        proxy_name: 'West',
      },
    )
    const [user] = (await fetchUsersSnapshot(session, 'west')).resources
    expect(requests[0].params).toEqual({ proxy_id: 'west' })
    expect(user.proxyBinding).toMatchObject({
      status: 'mixed',
      credentialCount: 1,
      assignments: [
        { credentialId: 'a', status: 'bound' },
        { status: 'reserved', credentialId: null, proxyId: 'east' },
      ],
    })
    expect(userPatch(user, { username: 'alice', disabled: false })).toEqual({ disabled: false })
    expect(await fetchCredentialProxy(session, 'a')).toEqual({
      proxyId: null,
      effectiveProxyId: 'west',
      proxyName: 'West',
    })
    await setProxyAssignment(session, { kind: 'credential', id: 'a' }, 'west')
    await setProxyAssignment(session, { kind: 'user', id: '7' }, null)
    expect(requests.slice(2).map((r) => [r.method, r.path, r.body])).toEqual([
      ['put', '/credentials/a/proxy', { proxy_id: 'west' }],
      ['delete', '/users/7/proxy', undefined],
    ])
  })
})
