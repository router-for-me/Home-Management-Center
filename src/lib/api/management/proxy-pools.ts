import { z } from 'zod'

import { createManagementClient, toManagementApiError } from '@/lib/api/management/client'
import type { ManagementSessionInput } from '@/lib/api/management/types'

type UnknownRecord = Record<string, unknown>

export type ProxyPoolTestResult = 'passed' | 'failed' | 'untested'

const testResult = z.enum(['passed', 'failed'])
const count = z.number().int().nonnegative()

type ProxyCapacity = {
  capacity: number
  credentials: number
  publicCredentials: number
  privateCredentials: number
  reserved: number
  remaining: number
  loadRatio: number
}

export type ProxyPoolSettings = {
  enabled?: boolean
  priority?: number
  maxUsers?: number
  failureThreshold?: number
  checkIntervalSeconds?: number
}

export type ProxyPoolItem = {
  id: string
  name: string
  proxyUrl: string
  enabled: boolean
  scope: 'global'
  priority: number
  slots: ProxyCapacity | null
  health: ProxyPoolTestResult
  consecutiveFailures: number | null
  failureThreshold: number | null
  checkIntervalSeconds: number | null
  lastTestedAt: string | null
  lastTestResult: ProxyPoolTestResult
  note: string | null
  updatedAt: string
  raw: unknown
}

export type ProxyPoolInput = ProxyPoolSettings & {
  name: string
  proxyUrl: string
  enabled: boolean
  priority: number
  note?: string
}

function isRecord(value: unknown): value is UnknownRecord {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

function toRecord(value: unknown): UnknownRecord {
  return isRecord(value) ? value : {}
}

function readString(record: UnknownRecord, keys: string[]) {
  for (const key of keys) {
    const value = record[key]
    if (typeof value === 'string' && value.trim()) return value
  }
  return null
}

function readNumber(record: UnknownRecord, keys: string[]) {
  for (const key of keys) {
    const value = record[key]
    if (typeof value === 'number' && Number.isFinite(value)) return value
    if (typeof value === 'string' && value.trim()) {
      const parsed = Number(value)
      if (Number.isFinite(parsed)) return parsed
    }
  }
  return null
}

function readBoolean(record: UnknownRecord, keys: string[], fallback = false) {
  for (const key of keys) {
    const value = record[key]
    if (typeof value === 'boolean') return value
  }
  return fallback
}

function readArrayRecords(value: unknown, keys: string[]) {
  if (Array.isArray(value)) return value.filter(isRecord)

  const record = toRecord(value)
  for (const key of keys) {
    const nextValue = record[key]
    if (Array.isArray(nextValue)) return nextValue.filter(isRecord)
  }

  return []
}

function normalizeProxyPoolTestResult(value: string | null): ProxyPoolTestResult {
  if (value === 'passed' || value === 'failed') return value
  return 'untested'
}

function readCapacity(record: UnknownRecord): ProxyCapacity | null {
  const capacity = readNumber(record, ['max_users'])
  const credentials = readNumber(record, ['credential_count', 'bound_users'])
  const publicCredentials = readNumber(record, ['public_credential_count'])
  const privateCredentials = readNumber(record, ['private_credential_count'])
  const reserved = readNumber(record, ['reserved_users'])
  const remaining = readNumber(record, ['remaining_users'])
  const loadRatio = readNumber(record, ['load_ratio'])
  if (
    capacity === null ||
    credentials === null ||
    publicCredentials === null ||
    privateCredentials === null ||
    reserved === null ||
    remaining === null ||
    loadRatio === null
  )
    return null
  return {
    capacity,
    credentials,
    publicCredentials,
    privateCredentials,
    reserved,
    remaining,
    loadRatio,
  }
}

function normalizeProxyPoolItem(value: unknown, index: number): ProxyPoolItem {
  const record = toRecord(value)

  return {
    id: readString(record, ['id']) ?? `proxy-${index + 1}`,
    name: readString(record, ['name']) ?? '',
    proxyUrl: readString(record, ['proxy_url', 'proxyUrl', 'proxy-url', 'url']) ?? '',
    enabled: readBoolean(record, ['enabled'], true),
    scope: 'global',
    priority: readNumber(record, ['priority']) ?? 0,
    slots: readCapacity(record),
    health: normalizeProxyPoolTestResult(
      readString(record, ['health_status', 'last_test_result', 'lastTestResult', 'test_result']),
    ),
    consecutiveFailures: readNumber(record, ['consecutive_failures']),
    failureThreshold: readNumber(record, ['failure_threshold']),
    checkIntervalSeconds: readNumber(record, ['check_interval_seconds']),
    lastTestedAt: readString(record, ['last_tested_at', 'lastTestedAt']),
    lastTestResult: normalizeProxyPoolTestResult(
      readString(record, ['last_test_result', 'lastTestResult', 'test_result']),
    ),
    note: readString(record, ['note']),
    updatedAt: readString(record, ['updated_at', 'updatedAt']) ?? '',
    raw: value,
  }
}

function settingsPayload(input: ProxyPoolSettings) {
  return {
    enabled: input.enabled,
    priority: input.priority,
    max_users: input.maxUsers,
    failure_threshold: input.failureThreshold,
    check_interval_seconds: input.checkIntervalSeconds,
  }
}

function toProxyPoolPayload(input: Partial<ProxyPoolInput>) {
  return {
    ...settingsPayload(input),
    name: input.name?.trim(),
    proxy_url: input.proxyUrl?.trim(),
    scope: 'global',
    note: input.note?.trim(),
  }
}

export async function fetchProxyPools(session: ManagementSessionInput) {
  const client = createManagementClient(session)
  const response = await client.get<unknown>('/proxy/proxy-pools')
  const stats = toRecord(toRecord(response.data).stats)
  const capacity = readCapacity(stats)

  return {
    fetchedAt: new Date().toISOString(),
    stats: capacity && {
      ...capacity,
      total: readNumber(stats, ['total']),
      healthy: readNumber(stats, ['healthy']),
      failed: readNumber(stats, ['failed']),
    },
    items: readArrayRecords(response.data, ['items', 'records', 'data', 'proxy_pools']).map(
      normalizeProxyPoolItem,
    ),
  }
}

export function proxyPoolSaveError(cause: unknown) {
  const { backendCode, code, status, message } = toManagementApiError(cause)
  if (backendCode === 'proxy_unavailable') return { reason: 'unavailable' }
  if (backendCode === 'invalid_body') {
    if (message === 'duplicate proxy') return { reason: 'duplicate' }
    if (message === 'expected a SOCKS5 URL with a host and port') return { reason: 'socksRequired' }
  }
  if (code === 'not-found') return { reason: 'unsupported' }
  if (code === 'network') return { reason: 'network' }
  // Only show machine-readable codes. Free-form errors can contain proxy credentials.
  const safeCode = backendCode && /^[a-z][a-z0-9_]{0,63}$/.test(backendCode) ? backendCode : null
  return { reason: 'other', detail: [status, safeCode].filter(Boolean).join(' · ') }
}

export async function createProxyPool(session: ManagementSessionInput, input: ProxyPoolInput) {
  const client = createManagementClient(session)
  await client.post('/proxy/proxy-pools', toProxyPoolPayload(input))
}

export async function updateProxyPool(
  session: ManagementSessionInput,
  resource: ProxyPoolItem,
  input: Partial<ProxyPoolInput>,
) {
  const previous: UnknownRecord = toProxyPoolPayload({
    ...resource,
    maxUsers: resource.slots?.capacity,
    failureThreshold: resource.failureThreshold ?? undefined,
    checkIntervalSeconds: resource.checkIntervalSeconds ?? undefined,
    note: resource.note ?? '',
  })
  const patch = Object.fromEntries(
    Object.entries(toProxyPoolPayload(input)).filter(
      ([key, value]) => value !== undefined && value !== previous[key],
    ),
  )
  if (!Object.keys(patch).length) return
  const client = createManagementClient(session)
  await client.patch(`/proxy/proxy-pools/${encodeURIComponent(resource.id)}`, patch)
}

export async function deleteProxyPool(session: ManagementSessionInput, resource: ProxyPoolItem) {
  const client = createManagementClient(session)
  await client.delete(`/proxy/proxy-pools/${encodeURIComponent(resource.id)}`)
}

export async function testProxyPool(session: ManagementSessionInput, resource: ProxyPoolItem) {
  const client = createManagementClient(session)
  const { data } = await client.post<unknown>(
    `/proxy/proxy-pools/${encodeURIComponent(resource.id)}/test`,
  )
  return z.object({ result: testResult }).parse(data).result
}

export async function importProxies(
  session: ManagementSessionInput,
  lines: string[],
  settings: ProxyPoolSettings,
) {
  const { data } = await createManagementClient(session).post<unknown>(
    '/proxy/proxy-pools/import',
    {
      lines,
      ...settingsPayload(settings),
    },
  )
  return z
    .object({
      imported: count,
      failed: count,
      duplicates: count,
      errors: z.array(
        z.object({
          line: z.number().int().positive(),
          reason: z.enum(['duplicate', 'invalid_socks5_url']),
        }),
      ),
    })
    .parse(data)
}

export async function patchProxies(
  session: ManagementSessionInput,
  ids: string[],
  settings: ProxyPoolSettings,
) {
  const { data } = await createManagementClient(session).patch<unknown>(
    '/proxy/proxy-pools/batch',
    {
      ids,
      ...settingsPayload(settings),
    },
  )
  return z.object({ updated: count }).parse(data).updated
}

export async function testProxies(session: ManagementSessionInput, ids: string[]) {
  // Home tests eight exits at a time. A large selection can outlive the normal request timeout.
  const { data } = await createManagementClient(session).post<unknown>(
    '/proxy/proxy-pools/batch/test',
    { ids },
    { timeout: 12_000 * Math.ceil(ids.length / 8) },
  )
  return z
    .object({
      items: z.array(z.object({ id: z.string().min(1), result: testResult })).length(ids.length),
    })
    .parse(data).items
}

export type ProxyTarget = { kind: 'credential' | 'user'; id: string }

export function normalizeCredentialProxy(record: UnknownRecord) {
  return {
    proxyId: readString(record, ['proxy_id']),
    effectiveProxyId: readString(record, ['effective_proxy_id']),
    proxyName: readString(record, ['proxy_name']),
  }
}

export async function fetchCredentialProxy(session: ManagementSessionInput, id: string) {
  const { data } = await createManagementClient(session).get<unknown>(
    `/credentials/${encodeURIComponent(id)}/proxy`,
  )
  return normalizeCredentialProxy(
    z
      .object({
        proxy_id: z.string(),
        effective_proxy_id: z.string(),
        proxy_name: z.string(),
      })
      .parse(data),
  )
}

export async function setProxyAssignment(
  session: ManagementSessionInput,
  target: ProxyTarget,
  proxyId: string | null,
) {
  const client = createManagementClient(session)
  const path = `/${target.kind === 'user' ? 'users' : 'credentials'}/${encodeURIComponent(target.id)}/proxy`
  if (proxyId === null) await client.delete(path)
  else await client.put(path, { proxy_id: proxyId })
}
