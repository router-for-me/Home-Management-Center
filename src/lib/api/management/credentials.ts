import type { AxiosProgressEvent, AxiosResponse } from 'axios'

import { createManagementClient, toManagementApiError } from '@/lib/api/management/client'
import { normalizeCredentialProxy } from '@/lib/api/management/proxy-pools'
import type { ManagementSessionInput } from '@/lib/api/management/types'

type UnknownRecord = Record<string, unknown>

export type CredentialStatusFilter =
  | 'all'
  | 'active'
  | 'disabled'
  | 'unavailable'
  | 'error'
  | 'pending'
  | 'refreshing'
  | 'unknown'
export type CredentialFilters = {
  ownership?: 'public' | 'private'
  userId?: number
  proxyId?: string
  provider?: string
  status?: string
}

export function credentialFilterParams(filters?: CredentialFilters) {
  if (!filters) return {}
  const { ownership, userId, proxyId, provider, status } = filters
  return {
    ...(ownership && { ownership }),
    ...(userId !== undefined && { user_id: userId }),
    ...(proxyId && { proxy_id: proxyId }),
    ...(provider && { provider }),
    ...(status && { status }),
  }
}

export const MAX_CREDENTIAL_WEIGHT = 1_000_000

const RESERVED_METADATA_FIELDS = new Set([
  'id',
  'uuid',
  'auth_index',
  'authindex',
  'index',
  'name',
  'file',
  'filename',
  'version',
  'max_in_flight',
  'max_in_flight_by_model',
  'ownership',
  'user_id',
  'api_key_id',
  'proxy_id',
  'effective_proxy_id',
])

export function isEditableCredentialMetadataPath(path: string) {
  const parts = path.split('.').map((part) => part.trim())
  return parts.every(Boolean) && !RESERVED_METADATA_FIELDS.has(parts[0].toLowerCase())
}

export type CredentialMetadataInput = {
  prefix: string
  proxyUrl: string
  // An empty string leaves priority unchanged; null clears it back to unset.
  priority: string | null
  // null clears weight back to default; integer sets explicit routing weight.
  weight?: number | null
  // An empty string leaves requestRetry unchanged; null clears it back to unset.
  requestRetry?: string | null
  note: string
  websockets?: boolean
  usingApi?: boolean
  // null clears the override and inherits the global setting.
  disableCooling?: boolean | null
  headers?: Record<string, string>
  excludedModels?: string[] | null
  customFields?: Record<string, unknown>
  maxInFlight?: number | null
  maxInFlightByModel?: Record<string, number>
  concurrencyVersion?: number
}

export type CredentialMetadataPatch = Partial<CredentialMetadataInput>

type CredentialCooldownResetResult = {
  status: string
  credentialId: string | null
  scope: string
  model: string | null
  cleared: boolean
  clearedModels: string[]
}

export type CredentialMetadataAvailability = {
  prefix: boolean
  proxyUrl: boolean
  websockets: boolean
}

type CredentialOAuthBuiltinProvider =
  | 'claude'
  | 'codex'
  | 'antigravity'
  | 'kimi'
  | 'kimi-ai'
  | 'meta'
  | 'xai'
  | 'devin'

// Plugin logins send the plugin's `oauth_provider`, so the key cannot be a closed union.
export type CredentialOAuthProvider = string

// Device logins finish in the backend's device-flow worker and take no callback.
export type CredentialOAuthFlow = 'browser' | 'device'

export type CredentialOAuthProviderOption = {
  id: CredentialOAuthProvider
  source: 'builtin' | 'plugin'
  flow: CredentialOAuthFlow
  // Built-in providers are labelled through i18n; plugins carry their own name.
  displayName: string | null
}

export type CredentialOAuthStartInput = {
  provider: CredentialOAuthProvider
}

export type CredentialOAuthStatus = {
  status: string
  error: string | null
}

export type CredentialOAuthCallbackInput = {
  provider: CredentialOAuthProvider
  redirectUrl: string
  code: string
  state: string
  error: string
}

export type VertexImportInput = {
  file: File
  location: string
}

export type VertexImportResult = {
  status: string
  authFile: string | null
  projectId: string | null
  email: string | null
  location: string | null
}

export type CredentialResource = {
  ownership?: 'private' | 'public'
  userId?: number | null
  username?: string | null
  apiKeyId?: number | null
  proxyId?: string | null
  proxyName?: string | null
  effectiveProxyId?: string | null
  filters?: CredentialFilters
  refreshUnsupported?: boolean
  supportsQuota?: boolean
  quotaProvider?: string | null
  quotaPluginId?: string | null
  id: string
  index: number
  identifier: string
  name: string | null
  authIndex: string | null
  provider: string
  type: string
  label: string | null
  status: string
  statusMessage: string | null
  disabled: boolean
  unavailable: boolean
  runtimeOnly: boolean
  source: string
  size: number | null
  email: string | null
  accountType: string | null
  account: string | null
  createdAt: string | null
  updatedAt: string | null
  modifiedAt: string | null
  lastRefresh: string | null
  nextRetryAfter: string | null
  success: number | null
  failed: number | null
  path: string | null
  priority: number | null
  weight?: number | null
  requestRetry: number | null
  note: string | null
  prefix: string | null
  proxyUrl: string | null
  websockets: boolean
  usingApi?: boolean
  disableCooling: boolean
  disableCoolingOverride?: boolean | null
  headers?: Record<string, string>
  excludedModels?: string[]
  metadataAvailability: CredentialMetadataAvailability
  maxInFlight: number | null
  maxInFlightByModel: Record<string, number>
  concurrencyFieldsValid: boolean
  selector: UnknownRecord
  raw: UnknownRecord
}

type CredentialsResponse = {
  files?: unknown[]
}

type OAuthUrlResponse = {
  status?: string
  url?: string
  state?: string
  user_code?: string
  flow?: string
}

type OAuthStatusResponse = {
  status?: string
  error?: string
}

type VertexImportResponse = {
  status?: string
  'auth-file'?: string
  auth_file?: string
  project_id?: string
  email?: string
  location?: string
}

type CredentialModelResponse = {
  models?: unknown[]
  exclusion_models?: unknown[] | null
}

type CredentialUploadResponse = {
  status?: string
  uploaded?: number
  files?: unknown[]
  name?: string
}

type CredentialUploadResult = {
  status: string
  uploaded: number
  files: string[]
}

type CredentialModel = {
  id: string
  displayName: string | null
  type: string | null
  ownedBy: string | null
}

type CredentialsSnapshot = {
  fetchedAt: string
  resources: CredentialResource[]
}

export type CredentialInFlightModelSummary = {
  model: string
  observedInFlight: number | null
  admittedInFlight: number | null
  maxInFlight: number | null
  remaining: number | null
  saturated: boolean
}

export type CredentialInFlightObservedState = {
  inFlight: number
  accounted: number
  unaccounted: number
  stale: boolean
  coverageComplete: boolean
  aggregatesComplete: boolean
  detailsTruncated: boolean
}

export type CredentialConcurrencyEnforcement = 'unknown' | 'false' | 'true'

export type CredentialInFlightSummary = {
  credentialId: string
  observedInFlight: number | null
  admittedInFlight: number | null
  maxInFlight: number | null
  remaining: number | null
  totalSaturated: boolean
  saturatedModelCount: number
  models: CredentialInFlightModelSummary[]
  policyVersion: number | null
  effectiveAt: string | null
  observationBarrierRevision: number | null
  fullyEnforced: CredentialConcurrencyEnforcement
  observed: CredentialInFlightObservedState | null
}

export type CredentialInFlightRequest = {
  requestId: string
  credentialId: string
  model: string
  requestKind: string
  startedAt: string
}

export type CredentialInFlightObservationMetadata = {
  observedAt: string | null
  stale: boolean
  coverageComplete: boolean
  aggregatesComplete: boolean
  protocolCoverageComplete: boolean
  minimumProcessedBarrierRevision: number | null
  detailsTruncated: boolean
}

type CredentialInFlightSnapshot = CredentialInFlightObservationMetadata & {
  items: CredentialInFlightSummary[]
}

export type CredentialInFlightDetail = CredentialInFlightObservationMetadata & {
  requests: CredentialInFlightRequest[]
  total: number | null
  nextOffset: number | null
  snapshotCursor: string | null
  snapshotCursorReadAt: string | null
  snapshotExpiresAt: string | null
  snapshotClientExpiresAtMs: number | null
  paginationLimited: boolean
}

type CredentialInFlightDetailPageRequest = {
  offset?: number
  stableSnapshot?: boolean
  snapshotCursor?: string | null
  expectedTotal?: number | null
  expectedSnapshotExpiresAt?: string | null
}

type CredentialConcurrencySnapshot = {
  items: CredentialInFlightSummary[]
}

export type CredentialConcurrencyPolicy = {
  credentialId: string
  maxInFlight: number | null
  maxInFlightByModel: Record<string, number>
  version: number
  effectiveAt: string | null
  observationBarrierRevision: number
}

type CredentialOAuthStartResult = {
  provider: CredentialOAuthProvider
  url: string
  state: string | null
  userCode: string | null
  flow: CredentialOAuthFlow
}

const credentialOAuthAuthUrlPath = '/oauth/auth-url'

function builtinOAuthProvider(
  id: CredentialOAuthBuiltinProvider,
  flow: CredentialOAuthFlow,
): CredentialOAuthProviderOption {
  return { id, source: 'builtin', flow, displayName: null }
}

// `flow` is the Home behaviour. CPA runs xAI as a device flow and says so in its
// auth-url response, which `resolveCredentialOAuthSessionFlow` gives precedence.
const builtinCredentialOAuthProviders: CredentialOAuthProviderOption[] = [
  builtinOAuthProvider('claude', 'browser'),
  builtinOAuthProvider('codex', 'browser'),
  builtinOAuthProvider('antigravity', 'browser'),
  builtinOAuthProvider('kimi', 'device'),
  builtinOAuthProvider('kimi-ai', 'device'),
  builtinOAuthProvider('meta', 'device'),
  builtinOAuthProvider('xai', 'browser'),
  builtinOAuthProvider('devin', 'browser'),
]

export function getCredentialOAuthProviders() {
  return builtinCredentialOAuthProviders
}

function findBuiltinCredentialOAuthProvider(provider: CredentialOAuthProvider) {
  return builtinCredentialOAuthProviders.find((option) => option.id === provider) ?? null
}

// CPA opens a loopback callback forwarder for WebUI browser logins, and copies every
// other query key into a plugin's login metadata, so only built-in browser logins
// carry `is_webui`.
function shouldMarkCredentialOAuthStartAsWebUi(provider: CredentialOAuthProvider) {
  return findBuiltinCredentialOAuthProvider(provider)?.flow === 'browser'
}

function resolveCredentialOAuthSessionFlow(
  provider: CredentialOAuthProvider,
  response: OAuthUrlResponse,
): CredentialOAuthFlow {
  if (response.flow === 'device' || response.user_code?.trim()) return 'device'
  return findBuiltinCredentialOAuthProvider(provider)?.flow ?? 'browser'
}

// Runtimes trim and lowercase plugin keys, then accept only letters, digits, or hyphens.
const pluginOAuthProviderPattern = /^[a-z0-9-]+$/

function normalizePluginOAuthProviderKey(value: unknown) {
  return typeof value === 'string' ? value.trim().toLowerCase() : ''
}

// `oauth_providers` lists every identifier a plugin registers; older runtimes send
// only the first one as `oauth_provider`.
function readPluginOAuthProviderKeys(plugin: UnknownRecord) {
  const keys = Array.isArray(plugin.oauth_providers)
    ? plugin.oauth_providers.map(normalizePluginOAuthProviderKey).filter(Boolean)
    : []
  return keys.length > 0 ? keys : [normalizePluginOAuthProviderKey(plugin.oauth_provider)]
}

function readPluginOAuthEntryNames(plugin: UnknownRecord) {
  const names = new Map<string, string>()
  const entries = Array.isArray(plugin.oauth_provider_entries)
    ? plugin.oauth_provider_entries.filter(isRecord)
    : []
  for (const entry of entries) {
    const key = normalizePluginOAuthProviderKey(entry.identifier)
    const name = readString(entry, 'name')?.trim()
    if (key && name) names.set(key, name)
  }
  return names
}

export function normalizeCredentialOAuthPluginProviders(
  value: unknown,
): CredentialOAuthProviderOption[] {
  const root = isRecord(value) ? value : {}
  const plugins = Array.isArray(root.plugins) ? root.plugins.filter(isRecord) : []
  const takenIds = new Set(builtinCredentialOAuthProviders.map((provider) => provider.id))

  return plugins.flatMap((plugin) => {
    if (!readBoolean(plugin, 'supports_oauth') || !readBoolean(plugin, 'effective_enabled')) {
      return []
    }
    const metadata = isRecord(plugin.metadata) ? plugin.metadata : {}
    const pluginName =
      readString(metadata, 'name')?.trim() || readString(plugin, 'id')?.trim() || null
    const entryNames = readPluginOAuthEntryNames(plugin)
    const keys = readPluginOAuthProviderKeys(plugin)

    return keys.flatMap((id): CredentialOAuthProviderOption[] => {
      if (!pluginOAuthProviderPattern.test(id) || takenIds.has(id)) return []
      takenIds.add(id)

      const entryName = entryNames.get(id)
      // Without per-login names, a plugin that registers several logins needs the key to tell them apart.
      const fallbackName = pluginName && keys.length > 1 ? `${pluginName} (${id})` : pluginName
      return [
        { id, source: 'plugin', flow: 'browser', displayName: entryName ?? fallbackName ?? id },
      ]
    })
  })
}

export async function fetchCredentialOAuthPluginProviders(session: ManagementSessionInput) {
  const client = createManagementClient(session)
  const response = await client.get<unknown>('/plugins')
  return normalizeCredentialOAuthPluginProviders(response.data)
}

const xaiCallbackUrl = 'http://127.0.0.1:56121/callback'

function isRecord(value: unknown): value is UnknownRecord {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

function readString(record: UnknownRecord, key: string): string | null {
  const value = record[key]
  return typeof value === 'string' && value.trim() ? value : null
}

function readBoolean(record: UnknownRecord, key: string): boolean {
  return record[key] === true
}

function readFlexibleBoolean(record: UnknownRecord, key: string): boolean | null {
  const value = record[key]
  if (typeof value === 'boolean') return value
  if (typeof value === 'number') {
    if (value === 1) return true
    if (value === 0) return false
  }
  if (typeof value === 'string') {
    const normalizedValue = value.trim().toLowerCase()
    if (['true', '1', 'yes', 'on'].includes(normalizedValue)) return true
    if (['false', '0', 'no', 'off'].includes(normalizedValue)) return false
  }

  return null
}

function readNumber(record: UnknownRecord, key: string): number | null {
  const value = record[key]
  return typeof value === 'number' && Number.isFinite(value) ? value : null
}

function readNonNegativeInteger(record: UnknownRecord, key: string): number | null {
  const value = readNumber(record, key)
  return value !== null && Number.isSafeInteger(value) && value >= 0 ? value : null
}

function readNullableNonNegativeInteger(
  record: UnknownRecord,
  key: string,
): { valid: true; value: number | null } | { valid: false } {
  const value = record[key]
  if (value === null) return { valid: true, value: null }
  if (typeof value === 'number' && Number.isSafeInteger(value) && value >= 0) {
    return { valid: true, value }
  }
  return { valid: false }
}

function readRequiredBoolean(record: UnknownRecord, key: string): boolean | null {
  const value = record[key]
  return typeof value === 'boolean' ? value : null
}

function readDateTime(record: UnknownRecord, key: string): string | null {
  const value = readString(record, key)
  return value && Number.isFinite(Date.parse(value)) ? value : null
}

function hasOwn(record: UnknownRecord, key: string) {
  return Object.prototype.hasOwnProperty.call(record, key)
}

function readNullableDateTime(
  record: UnknownRecord,
  key: string,
): { valid: true; value: string | null } | { valid: false } {
  if (!hasOwn(record, key)) return { valid: false }
  if (record[key] === null) return { valid: true, value: null }
  const value = readDateTime(record, key)
  return value ? { valid: true, value } : { valid: false }
}

function readNullableString(
  record: UnknownRecord,
  key: string,
): { valid: true; value: string | null } | { valid: false } {
  if (!hasOwn(record, key)) return { valid: false }
  if (record[key] === null) return { valid: true, value: null }
  const value = readString(record, key)
  return value ? { valid: true, value } : { valid: false }
}

function estimateSnapshotClientExpiresAtMs(
  snapshotCursorReadAt: string | null,
  snapshotExpiresAt: string | null,
) {
  if (!snapshotCursorReadAt || !snapshotExpiresAt) return null
  const serverNowMs = Date.parse(snapshotCursorReadAt)
  const snapshotExpiresAtMs = Date.parse(snapshotExpiresAt)
  const remainingMs = snapshotExpiresAtMs - serverNowMs
  if (!Number.isFinite(remainingMs) || remainingMs <= 0) return null
  return Date.now() + remainingMs
}

export function matchesCredentialBackendError(error: unknown, status: number, backendCode: string) {
  return (
    error !== null &&
    typeof error === 'object' &&
    'status' in error &&
    error.status === status &&
    'backendCode' in error &&
    String(error.backendCode) === backendCode
  )
}

function readOptionalNullableNonNegativeInteger(
  record: UnknownRecord,
  key: string,
): { valid: true; value: number | null } | { valid: false } {
  if (!hasOwn(record, key) || record[key] === null) return { valid: true, value: null }
  return readNullableNonNegativeInteger(record, key)
}

function invalidCredentialInFlightContract(): never {
  throw new Error('Home returned an invalid credential in-flight response.')
}

function invalidCredentialConcurrencyContract(): never {
  throw new Error('Home returned an invalid credential concurrency response.')
}

function readConcurrencyModelLimits(
  record: UnknownRecord,
  key: string,
): { valid: true; value: Record<string, number> } | { valid: false } {
  const value = record[key]
  if (value === null) return { valid: true, value: {} }
  if (!isRecord(value)) return { valid: false }
  const limits: Record<string, number> = {}
  for (const [rawModel, rawLimit] of Object.entries(value)) {
    const model = rawModel.trim()
    if (
      !model ||
      typeof rawLimit !== 'number' ||
      !Number.isSafeInteger(rawLimit) ||
      rawLimit < 0 ||
      Object.prototype.hasOwnProperty.call(limits, model)
    ) {
      return { valid: false }
    }
    if (rawLimit > 0) limits[model] = rawLimit
  }
  return { valid: true, value: limits }
}

function readFiles(responseData: unknown): UnknownRecord[] {
  const response = responseData as CredentialsResponse
  return Array.isArray(response.files) ? response.files.filter(isRecord) : []
}

function createSelector(record: UnknownRecord, index: number) {
  const id = readString(record, 'id')
  const uuid = readString(record, 'uuid')
  const authIndex = readString(record, 'auth_index')
  const name = readString(record, 'name')

  if (id) return { id }
  if (uuid) return { uuid }
  if (authIndex) return { auth_index: authIndex }
  if (name) return { name }

  return { index }
}

function getStatusSelector(resource: CredentialResource) {
  if (resource.ownership && typeof resource.selector.id === 'string') return resource.selector.id
  return (
    resource.name ??
    resource.authIndex ??
    (typeof resource.selector.id === 'string' ? resource.selector.id : null) ??
    resource.identifier
  )
}

function getDownloadFileName(resource: CredentialResource) {
  const rawName = resource.name ?? `${resource.identifier}.json`
  return rawName.endsWith('.json') ? rawName : `${rawName}.json`
}

function normalizeCredentialProvider(value: string | null | undefined) {
  return value?.trim().toLowerCase() ?? ''
}

// WebSocket metadata is writable for Codex and xAI (Grok) credentials. Keep this in
// sync with the backend credentials field whitelist; other providers ignore the field.
export function supportsCredentialWebsockets(
  resource: Pick<CredentialResource, 'provider' | 'type'>,
) {
  const candidates = [resource.provider, resource.type].map(normalizeCredentialProvider)
  return candidates.some(
    (value) =>
      value === 'codex' || value === 'codex-api-key' || value === 'xai' || value === 'xai-api-key',
  )
}

export function supportsCredentialUsingApi(
  resource: Pick<CredentialResource, 'provider' | 'type'>,
) {
  const candidates = [resource.provider, resource.type].map(normalizeCredentialProvider)
  return candidates.some((value) => value === 'xai')
}

function readNestedFlexibleBoolean(record: UnknownRecord, rootKey: string, key: string) {
  const nested = record[rootKey]
  return isRecord(nested) ? readFlexibleBoolean(nested, key) : null
}

function readNestedNonNegativeInteger(record: UnknownRecord, rootKey: string, key: string) {
  const nested = record[rootKey]
  return isRecord(nested) ? readNonNegativeInteger(nested, key) : null
}

function readNestedString(record: UnknownRecord, rootKey: string, key: string) {
  const nested = record[rootKey]
  return isRecord(nested) ? readString(nested, key) : null
}

function hasNestedField(record: UnknownRecord, rootKey: string, key: string) {
  const nested = record[rootKey]
  return isRecord(nested) && hasOwn(nested, key)
}

function readCredentialWebsockets(record: UnknownRecord) {
  return (
    readFlexibleBoolean(record, 'websockets') ??
    readFlexibleBoolean(record, 'websocket') ??
    readNestedFlexibleBoolean(record, 'attributes', 'websockets') ??
    readNestedFlexibleBoolean(record, 'metadata', 'websockets') ??
    false
  )
}

export function readCredentialUsingApi(record: UnknownRecord) {
  return (
    readFlexibleBoolean(record, 'using_api') ??
    readFlexibleBoolean(record, 'using-api') ??
    readFlexibleBoolean(record, 'usingApi') ??
    readNestedFlexibleBoolean(record, 'attributes', 'using_api') ??
    readNestedFlexibleBoolean(record, 'attributes', 'using-api') ??
    readNestedFlexibleBoolean(record, 'metadata', 'using_api') ??
    readNestedFlexibleBoolean(record, 'metadata', 'using-api') ??
    false
  )
}

function readCredentialRequestRetry(record: UnknownRecord): number | null {
  return (
    readNonNegativeInteger(record, 'request-retry') ??
    readNonNegativeInteger(record, 'request_retry') ??
    readNestedNonNegativeInteger(record, 'metadata', 'request-retry') ??
    readNestedNonNegativeInteger(record, 'metadata', 'request_retry') ??
    readNestedNonNegativeInteger(record, 'attributes', 'request-retry') ??
    readNestedNonNegativeInteger(record, 'attributes', 'request_retry') ??
    null
  )
}

export function readCredentialDisableCoolingOverride(record: UnknownRecord): boolean | null {
  return (
    readFlexibleBoolean(record, 'disable-cooling') ??
    readFlexibleBoolean(record, 'disable_cooling') ??
    readNestedFlexibleBoolean(record, 'metadata', 'disable-cooling') ??
    readNestedFlexibleBoolean(record, 'metadata', 'disable_cooling') ??
    null
  )
}

function readCredentialDisableCooling(record: UnknownRecord) {
  return readCredentialDisableCoolingOverride(record) ?? false
}

export function readCredentialWeight(record: UnknownRecord): number | null {
  const candidates = [
    record.weight,
    isRecord(record.metadata) ? record.metadata.weight : undefined,
    isRecord(record.attributes) ? record.attributes.weight : undefined,
  ]
  for (const candidate of candidates) {
    if (
      typeof candidate === 'number' &&
      Number.isSafeInteger(candidate) &&
      candidate >= 0 &&
      candidate <= MAX_CREDENTIAL_WEIGHT
    ) {
      return candidate
    }
    if (typeof candidate === 'string' && /^\+?\d+$/.test(candidate.trim())) {
      const parsed = Number(candidate.trim())
      if (Number.isSafeInteger(parsed) && parsed >= 0 && parsed <= MAX_CREDENTIAL_WEIGHT) {
        return parsed
      }
    }
  }
  return null
}

export function readCredentialHeaders(record: UnknownRecord): Record<string, string> {
  const source = isRecord(record.headers)
    ? record.headers
    : isRecord(record.metadata) && isRecord(record.metadata.headers)
      ? record.metadata.headers
      : null
  if (!source) return {}
  return Object.entries(source).reduce<Record<string, string>>((acc, [key, value]) => {
    const trimmedKey = key.trim()
    if (!trimmedKey || typeof value !== 'string') return acc
    const trimmedValue = value.trim()
    if (!trimmedValue) return acc
    acc[trimmedKey] = trimmedValue
    return acc
  }, {})
}

export function readCredentialExcludedModels(record: UnknownRecord): string[] {
  const source =
    record.excluded_models ??
    record['excluded-models'] ??
    (isRecord(record.metadata)
      ? (record.metadata.excluded_models ?? record.metadata['excluded-models'])
      : undefined)
  if (!Array.isArray(source)) return []
  const seen = new Set<string>()
  const result: string[] = []
  for (const item of source) {
    if (typeof item !== 'string') continue
    const trimmed = item.trim()
    const key = trimmed.toLowerCase()
    if (!trimmed || seen.has(key)) continue
    seen.add(key)
    result.push(trimmed)
  }
  return result
}

function isAbsoluteUrl(value: string) {
  try {
    new URL(value)
    return true
  } catch {
    return false
  }
}

function readQueryLikeCallbackInput(value: string) {
  const trimmed = value.trim()
  if (!trimmed) return null

  const queryStart = trimmed.indexOf('?')
  const hashStart = trimmed.indexOf('#')
  const rawParams =
    queryStart >= 0
      ? trimmed.slice(queryStart + 1)
      : hashStart >= 0
        ? trimmed.slice(hashStart + 1)
        : trimmed

  if (!/(^|[&#?])(code|state|error)=/i.test(rawParams)) return null

  return new URLSearchParams(rawParams.replace(/^[?#]/, ''))
}

function extractDisplayedXaiCode(value: string) {
  const trimmed = value.trim()
  const codeMatch = trimmed.match(/\bcode\s*[:=]\s*([^\s&]+)/i)

  return (codeMatch?.[1] ?? trimmed).trim()
}

function buildXaiCallbackUrl(input: string, state: string) {
  const trimmed = input.trim()
  if (!trimmed) return ''
  if (isAbsoluteUrl(trimmed)) return trimmed

  const params = readQueryLikeCallbackInput(trimmed)
  if (params) {
    const callbackState = params.get('state')?.trim() || state
    if (!callbackState) return ''

    const callbackUrl = new URL(xaiCallbackUrl)
    const code = params.get('code')?.trim()
    const error = params.get('error')?.trim()
    const errorDescription = params.get('error_description')?.trim()

    callbackUrl.searchParams.set('state', callbackState)
    if (code) callbackUrl.searchParams.set('code', code)
    if (error) callbackUrl.searchParams.set('error', error)
    if (errorDescription) callbackUrl.searchParams.set('error_description', errorDescription)

    return callbackUrl.toString()
  }

  const code = extractDisplayedXaiCode(trimmed)
  if (!code || !state) return ''

  const callbackUrl = new URL(xaiCallbackUrl)
  callbackUrl.searchParams.set('code', code)
  callbackUrl.searchParams.set('state', state)

  return callbackUrl.toString()
}

function createOAuthCallbackPayload(input: CredentialOAuthCallbackInput) {
  const payload = {
    provider: input.provider,
    redirect_url: input.redirectUrl.trim(),
    code: input.code.trim(),
    state: input.state.trim(),
    error: input.error.trim(),
  }

  if (input.provider !== 'xai') return payload

  const callbackSource = payload.redirect_url || payload.code
  const redirectUrl = buildXaiCallbackUrl(callbackSource, payload.state)
  const normalizedCode = payload.code ? extractDisplayedXaiCode(payload.code) : ''

  return {
    ...payload,
    redirect_url: redirectUrl || payload.redirect_url,
    code: redirectUrl ? '' : normalizedCode,
  }
}

export function normalizeCredentialResource(
  record: UnknownRecord,
  index: number,
  filters?: CredentialFilters,
): CredentialResource {
  const id = readString(record, 'id')
  const authIndex = readString(record, 'auth_index')
  const name = readString(record, 'name')
  const provider = readString(record, 'provider') ?? readString(record, 'type') ?? 'unknown'
  const type = readString(record, 'type') ?? provider
  const identifier = id ?? authIndex ?? name ?? `${provider}-${index + 1}`
  const maxInFlight = readNullableNonNegativeInteger(record, 'max_in_flight')
  const maxInFlightByModel = readConcurrencyModelLimits(record, 'max_in_flight_by_model')

  return {
    id: `${provider}:${identifier}`,
    ownership:
      record.ownership === 'private' || record.ownership === 'public'
        ? record.ownership
        : undefined,
    userId: readNumber(record, 'user_id'),
    username: readString(record, 'username'),
    apiKeyId: readNumber(record, 'api_key_id'),
    ...normalizeCredentialProxy(record),
    filters,
    refreshUnsupported:
      !readBoolean(record, 'use_siwc') &&
      ['apikey', 'api_key', 'api-key', 'provider_api_key'].includes(
        (readString(record, 'auth_kind') ?? type).toLowerCase(),
      ),
    supportsQuota: readBoolean(record, 'supports_quota'),
    quotaProvider: readString(record, 'quota_provider'),
    quotaPluginId: readString(record, 'quota_plugin_id'),
    index,
    identifier,
    name,
    authIndex,
    provider,
    type,
    label: readString(record, 'label'),
    status: readString(record, 'status') ?? 'unknown',
    statusMessage: readString(record, 'status_message'),
    disabled: readBoolean(record, 'disabled'),
    unavailable: readBoolean(record, 'unavailable'),
    runtimeOnly: readBoolean(record, 'runtime_only'),
    source: readString(record, 'source') ?? 'unknown',
    size: readNumber(record, 'size'),
    email: readString(record, 'email'),
    accountType: readString(record, 'account_type'),
    account: readString(record, 'account'),
    createdAt: readString(record, 'created_at'),
    updatedAt: readString(record, 'updated_at'),
    modifiedAt: readString(record, 'modtime'),
    lastRefresh: readString(record, 'last_refresh'),
    nextRetryAfter: readString(record, 'next_retry_after'),
    success: readNumber(record, 'success'),
    failed: readNumber(record, 'failed'),
    path: readString(record, 'path'),
    priority: readNumber(record, 'priority'),
    weight: readCredentialWeight(record),
    requestRetry: readCredentialRequestRetry(record),
    note: readString(record, 'note'),
    prefix: readString(record, 'prefix') ?? readNestedString(record, 'metadata', 'prefix'),
    proxyUrl:
      readString(record, 'proxy_url') ??
      readString(record, 'proxy-url') ??
      readNestedString(record, 'metadata', 'proxy_url') ??
      readNestedString(record, 'metadata', 'proxy-url'),
    websockets: readCredentialWebsockets(record),
    usingApi: readCredentialUsingApi(record),
    disableCooling: readCredentialDisableCooling(record),
    disableCoolingOverride: readCredentialDisableCoolingOverride(record),
    headers: readCredentialHeaders(record),
    excludedModels: readCredentialExcludedModels(record),
    metadataAvailability: {
      prefix: hasOwn(record, 'prefix') || hasNestedField(record, 'metadata', 'prefix'),
      proxyUrl:
        hasOwn(record, 'proxy_url') ||
        hasOwn(record, 'proxy-url') ||
        hasNestedField(record, 'metadata', 'proxy_url') ||
        hasNestedField(record, 'metadata', 'proxy-url'),
      websockets:
        hasOwn(record, 'websockets') ||
        hasOwn(record, 'websocket') ||
        hasNestedField(record, 'attributes', 'websockets') ||
        hasNestedField(record, 'metadata', 'websockets'),
    },
    maxInFlight:
      maxInFlight.valid && maxInFlight.value && maxInFlight.value > 0 ? maxInFlight.value : null,
    maxInFlightByModel: maxInFlightByModel.valid ? maxInFlightByModel.value : {},
    concurrencyFieldsValid: maxInFlight.valid && maxInFlightByModel.valid,
    selector: createSelector(record, index),
    raw: record,
  }
}

function normalizeCredentialInFlightObservedState(
  record: UnknownRecord,
): CredentialInFlightObservedState | null {
  const inFlight = readNonNegativeInteger(record, 'in_flight')
  const accounted = readNonNegativeInteger(record, 'accounted')
  const unaccounted = readNonNegativeInteger(record, 'unaccounted')
  const stale = readRequiredBoolean(record, 'stale')
  const coverageComplete = readRequiredBoolean(record, 'coverage_complete')
  const aggregatesComplete = readRequiredBoolean(record, 'aggregates_complete')
  const detailsTruncated = readRequiredBoolean(record, 'details_truncated')
  if (
    inFlight === null ||
    accounted === null ||
    unaccounted === null ||
    stale === null ||
    coverageComplete === null ||
    aggregatesComplete === null ||
    detailsTruncated === null
  ) {
    return null
  }
  const classifiedInFlight = accounted + unaccounted
  if (!Number.isSafeInteger(classifiedInFlight) || classifiedInFlight !== inFlight) return null
  return {
    inFlight,
    accounted,
    unaccounted,
    stale,
    coverageComplete,
    aggregatesComplete,
    detailsTruncated,
  }
}

function normalizeCredentialInFlightObservationMetadata(
  record: UnknownRecord,
): CredentialInFlightObservationMetadata | null {
  const observedAt = readNullableDateTime(record, 'observed_at')
  const stale = readRequiredBoolean(record, 'stale')
  const coverageComplete = readRequiredBoolean(record, 'coverage_complete')
  const aggregatesComplete = readRequiredBoolean(record, 'aggregates_complete')
  const protocolCoverageComplete = readRequiredBoolean(record, 'protocol_coverage_complete')
  const minimumProcessedBarrierRevision = readNullableNonNegativeInteger(
    record,
    'minimum_processed_barrier_revision',
  )
  const detailsTruncated = readRequiredBoolean(record, 'details_truncated')
  if (
    !observedAt.valid ||
    stale === null ||
    coverageComplete === null ||
    aggregatesComplete === null ||
    protocolCoverageComplete === null ||
    !minimumProcessedBarrierRevision.valid ||
    detailsTruncated === null
  ) {
    return null
  }
  return {
    observedAt: observedAt.value,
    stale,
    coverageComplete,
    aggregatesComplete,
    protocolCoverageComplete,
    minimumProcessedBarrierRevision: minimumProcessedBarrierRevision.value,
    detailsTruncated,
  }
}

function normalizeCredentialObservedModel(
  record: UnknownRecord,
): CredentialInFlightModelSummary | null {
  const model = readString(record, 'model')
  const observedInFlight = readNonNegativeInteger(record, 'in_flight')
  const saturated = readRequiredBoolean(record, 'saturated')
  const maxInFlight = readNullableNonNegativeInteger(record, 'max_in_flight')
  const remaining = readNullableNonNegativeInteger(record, 'remaining')
  if (
    !model ||
    observedInFlight === null ||
    saturated === null ||
    !maxInFlight.valid ||
    !remaining.valid
  ) {
    return null
  }
  return {
    model,
    observedInFlight,
    admittedInFlight: null,
    maxInFlight: maxInFlight.value,
    remaining: remaining.value,
    saturated,
  }
}

function normalizeCredentialLimiterModel(
  record: UnknownRecord,
): CredentialInFlightModelSummary | null {
  const model = readString(record, 'model')
  const maxInFlight = readNonNegativeInteger(record, 'max_in_flight')
  const admittedInFlight = readNonNegativeInteger(record, 'admitted_in_flight')
  const remaining = readNonNegativeInteger(record, 'remaining')
  const saturated = readRequiredBoolean(record, 'saturated')
  if (
    !model ||
    maxInFlight === null ||
    maxInFlight === 0 ||
    admittedInFlight === null ||
    remaining === null ||
    saturated === null
  ) {
    return null
  }
  const expectedRemaining = Math.max(0, maxInFlight - admittedInFlight)
  if (remaining !== expectedRemaining || saturated !== admittedInFlight >= maxInFlight) {
    return null
  }
  return {
    model,
    observedInFlight: null,
    admittedInFlight,
    maxInFlight,
    remaining,
    saturated,
  }
}

function readCredentialConcurrencyEnforcement(
  record: UnknownRecord,
): CredentialConcurrencyEnforcement | null {
  const value = readString(record, 'fully_enforced')
  return value === 'unknown' || value === 'false' || value === 'true' ? value : null
}

function normalizeCredentialConcurrencyState(
  record: UnknownRecord,
): CredentialInFlightSummary | null {
  const credentialId = readString(record, 'credential_id')
  const maxInFlight = readNullableNonNegativeInteger(record, 'max_in_flight')
  const admittedInFlight = readNonNegativeInteger(record, 'admitted_in_flight')
  const remaining = readNullableNonNegativeInteger(record, 'remaining')
  const totalSaturated = readRequiredBoolean(record, 'total_saturated')
  const policyVersion = readNonNegativeInteger(record, 'policy_version')
  const effectiveAt = readDateTime(record, 'effective_at')
  const observationBarrierRevision = readNonNegativeInteger(record, 'observation_barrier_revision')
  const fullyEnforced = readCredentialConcurrencyEnforcement(record)
  const observedValue = record.observed
  const observed =
    observedValue === null
      ? null
      : isRecord(observedValue)
        ? normalizeCredentialInFlightObservedState(observedValue)
        : null
  if (
    !credentialId ||
    !maxInFlight.valid ||
    admittedInFlight === null ||
    !remaining.valid ||
    totalSaturated === null ||
    policyVersion === null ||
    !effectiveAt ||
    observationBarrierRevision === null ||
    fullyEnforced === null ||
    !hasOwn(record, 'observed') ||
    (observedValue !== null && observed === null) ||
    !Array.isArray(record.models) ||
    !record.models.every(isRecord)
  ) {
    return null
  }
  if (
    (maxInFlight.value === null && remaining.value !== null) ||
    (maxInFlight.value !== null &&
      (remaining.value !== Math.max(0, maxInFlight.value - admittedInFlight) ||
        totalSaturated !== admittedInFlight >= maxInFlight.value))
  ) {
    return null
  }
  const normalizedModels = record.models.map(normalizeCredentialLimiterModel)
  if (normalizedModels.some((item) => item === null)) return null
  const models = normalizedModels as CredentialInFlightModelSummary[]
  return {
    credentialId,
    observedInFlight: observed?.inFlight ?? null,
    admittedInFlight,
    maxInFlight: maxInFlight.value,
    remaining: remaining.value,
    totalSaturated,
    saturatedModelCount: models.filter((model) => model.saturated).length,
    models,
    policyVersion,
    effectiveAt,
    observationBarrierRevision,
    fullyEnforced,
    observed,
  }
}

function mergeCredentialConcurrencyModels(
  observedModels: CredentialInFlightModelSummary[],
  limiterModels: CredentialInFlightModelSummary[],
) {
  const models = new Map<string, CredentialInFlightModelSummary>()
  for (const model of observedModels) {
    models.set(model.model, {
      model: model.model,
      observedInFlight: model.observedInFlight,
      admittedInFlight: null,
      maxInFlight: null,
      remaining: null,
      saturated: false,
    })
  }
  for (const limiterModel of limiterModels) {
    const observedModel = models.get(limiterModel.model)
    models.set(limiterModel.model, {
      ...limiterModel,
      observedInFlight: observedModel?.observedInFlight ?? limiterModel.observedInFlight,
    })
  }
  return [...models.values()]
}

function selectCredentialConcurrencyAuthority(
  observed: CredentialInFlightSummary | null,
  limiter: CredentialInFlightSummary | null,
) {
  // Snapshot and limiter endpoints poll independently, so their policy projections can briefly
  // straddle an update. Policy versions are monotonic for one stable credential ID.
  const observedVersion = observed?.policyVersion ?? null
  const limiterVersion = limiter?.policyVersion ?? null
  if (observedVersion === null) return limiterVersion === null ? null : limiter
  if (limiterVersion === null) return observed
  return limiterVersion >= observedVersion ? limiter : observed
}

export function mergeCredentialConcurrencySummary(
  observed: CredentialInFlightSummary | null,
  limiter: CredentialInFlightSummary | null,
): CredentialInFlightSummary | null {
  if (!observed && !limiter) return null
  if (observed && limiter && observed.credentialId !== limiter.credentialId) return null
  const source = observed ?? limiter
  if (!source) return null
  const authority = selectCredentialConcurrencyAuthority(observed, limiter)
  const models =
    authority === limiter
      ? mergeCredentialConcurrencyModels(observed?.models ?? [], limiter?.models ?? [])
      : (observed?.models ?? limiter?.models ?? [])
  let fullyEnforced: CredentialConcurrencyEnforcement = 'unknown'
  if (!authority) {
    fullyEnforced = observed?.fullyEnforced ?? 'unknown'
  } else if (authority === observed || authority.observed !== null) {
    fullyEnforced = authority.fullyEnforced
  } else if (
    observed?.policyVersion !== null &&
    observed?.policyVersion === authority.policyVersion &&
    observed.observationBarrierRevision === authority.observationBarrierRevision
  ) {
    fullyEnforced = observed.fullyEnforced
  }
  return {
    credentialId: source.credentialId,
    observedInFlight: observed?.observedInFlight ?? authority?.observedInFlight ?? null,
    admittedInFlight: authority?.admittedInFlight ?? null,
    maxInFlight: authority?.maxInFlight ?? null,
    remaining: authority?.remaining ?? null,
    totalSaturated: authority?.totalSaturated ?? false,
    saturatedModelCount: models.filter((model) => model.saturated).length,
    models,
    policyVersion: authority?.policyVersion ?? null,
    effectiveAt: authority?.effectiveAt ?? null,
    observationBarrierRevision: authority?.observationBarrierRevision ?? null,
    fullyEnforced,
    observed: observed?.observed ?? authority?.observed ?? null,
  }
}

function normalizeCredentialInFlightSummary(
  record: UnknownRecord,
): CredentialInFlightSummary | null {
  const credentialId = readString(record, 'credential_id')
  const observedInFlight = readNonNegativeInteger(record, 'in_flight')
  const admittedInFlight = readOptionalNullableNonNegativeInteger(record, 'admitted_in_flight')
  const totalSaturated = readRequiredBoolean(record, 'total_saturated')
  const saturatedModelCount = readNonNegativeInteger(record, 'saturated_model_count')
  const maxInFlight = readNullableNonNegativeInteger(record, 'max_in_flight')
  const remaining = readNullableNonNegativeInteger(record, 'remaining')
  const observedValue = record.observed
  const observed = isRecord(observedValue)
    ? normalizeCredentialInFlightObservedState(observedValue)
    : null
  const limiterValue = record.limiter
  const limiter = isRecord(limiterValue) ? normalizeCredentialConcurrencyState(limiterValue) : null
  if (
    !credentialId ||
    observedInFlight === null ||
    !admittedInFlight.valid ||
    totalSaturated === null ||
    saturatedModelCount === null ||
    !maxInFlight.valid ||
    !remaining.valid ||
    !observed ||
    !hasOwn(record, 'limiter') ||
    (limiterValue !== null && limiter === null) ||
    (limiter && limiter.credentialId !== credentialId) ||
    !Array.isArray(record.models) ||
    !record.models.every(isRecord)
  ) {
    return null
  }
  if (observed.inFlight !== observedInFlight) return null
  const normalizedModels = record.models.map(normalizeCredentialObservedModel)
  if (normalizedModels.some((item) => item === null)) return null
  const models = normalizedModels as CredentialInFlightModelSummary[]
  if (!limiter) {
    if (
      admittedInFlight.value !== null ||
      maxInFlight.value !== null ||
      remaining.value !== null ||
      totalSaturated ||
      saturatedModelCount !== 0 ||
      models.some(
        (model) => model.maxInFlight !== null || model.remaining !== null || model.saturated,
      )
    ) {
      return null
    }
  } else {
    if (
      admittedInFlight.value !== limiter.admittedInFlight ||
      maxInFlight.value !== limiter.maxInFlight ||
      remaining.value !== limiter.remaining ||
      totalSaturated !== limiter.totalSaturated ||
      saturatedModelCount !== limiter.saturatedModelCount
    ) {
      return null
    }
    const limiterModels = new Map(limiter.models.map((model) => [model.model, model]))
    for (const model of models) {
      const limiterModel = limiterModels.get(model.model)
      if (
        model.maxInFlight !== (limiterModel?.maxInFlight ?? null) ||
        model.remaining !== (limiterModel?.remaining ?? null) ||
        model.saturated !== (limiterModel?.saturated ?? false)
      ) {
        return null
      }
    }
  }
  const summary: CredentialInFlightSummary = {
    credentialId,
    observedInFlight,
    admittedInFlight: admittedInFlight.value,
    maxInFlight: maxInFlight.value,
    remaining: remaining.value,
    totalSaturated,
    saturatedModelCount,
    models,
    policyVersion: null,
    effectiveAt: null,
    observationBarrierRevision: null,
    fullyEnforced: 'unknown',
    observed,
  }
  return mergeCredentialConcurrencySummary(summary, limiter)
}

function normalizeCredentialInFlightRequest(
  record: UnknownRecord,
): CredentialInFlightRequest | null {
  const requestId = readString(record, 'request_id')
  const credentialId = readString(record, 'credential_id')
  const model = readString(record, 'model')
  const requestKind = readString(record, 'request_kind')
  const startedAt = readDateTime(record, 'started_at')
  const limiterValue = record.limiter
  const limiter = isRecord(limiterValue) ? normalizeCredentialConcurrencyState(limiterValue) : null
  if (
    !requestId ||
    !credentialId ||
    !model ||
    !requestKind ||
    !startedAt ||
    !hasOwn(record, 'limiter') ||
    (limiterValue !== null && limiter === null) ||
    (limiter && limiter.credentialId !== credentialId)
  ) {
    return null
  }
  return {
    requestId,
    credentialId,
    model,
    requestKind,
    startedAt,
  }
}

function normalizeCredentialConcurrencyPolicy(
  record: UnknownRecord,
): CredentialConcurrencyPolicy | null {
  const credentialId = readString(record, 'credential_id')
  const maxInFlight = readNullableNonNegativeInteger(record, 'max_in_flight')
  const maxInFlightByModel = readConcurrencyModelLimits(record, 'max_in_flight_by_model')
  const version = readNonNegativeInteger(record, 'version')
  const effectiveAt = readNullableDateTime(record, 'effective_at')
  const observationBarrierRevision = readNonNegativeInteger(record, 'observation_barrier_revision')
  if (
    !credentialId ||
    !maxInFlight.valid ||
    !maxInFlightByModel.valid ||
    version === null ||
    !effectiveAt.valid ||
    observationBarrierRevision === null
  ) {
    return null
  }
  return {
    credentialId,
    maxInFlight: maxInFlight.value,
    maxInFlightByModel: maxInFlightByModel.value,
    version,
    effectiveAt: effectiveAt.value,
    observationBarrierRevision,
  }
}

function createFieldsPayload(resource: CredentialResource, input: CredentialMetadataPatch) {
  if (
    resource.ownership === 'private' &&
    Object.keys(input).some(
      (key) => !['maxInFlight', 'maxInFlightByModel', 'concurrencyVersion'].includes(key),
    )
  ) {
    throw new Error('private_credential')
  }
  if (
    resource.proxyId &&
    (input.proxyUrl !== undefined ||
      Object.keys(input.customFields ?? {}).some((key) => /^proxy[-_]url$/i.test(key.trim())))
  ) {
    throw new Error('credential_proxy_assigned')
  }
  const payload: UnknownRecord = {
    ...(!resource.ownership && { name: getStatusSelector(resource) }),
    ...resource.selector,
  }

  if (typeof input.prefix === 'string') {
    payload.prefix = input.prefix.trim()
  }
  if (typeof input.proxyUrl === 'string') {
    payload.proxy_url = input.proxyUrl.trim()
    payload['proxy-url'] = input.proxyUrl.trim()
  }
  if (typeof input.note === 'string') {
    payload.note = input.note.trim()
  }

  if (input.priority === null) {
    payload.priority = null
  } else if (typeof input.priority === 'string') {
    const priority = Number(input.priority)
    if (input.priority.trim() && Number.isFinite(priority)) {
      payload.priority = priority
    }
  }

  if (input.requestRetry === null) {
    payload['request-retry'] = null
    payload.request_retry = null
  } else if (typeof input.requestRetry === 'string') {
    const requestRetry = Number(input.requestRetry)
    if (input.requestRetry.trim() && Number.isSafeInteger(requestRetry) && requestRetry >= 0) {
      payload['request-retry'] = requestRetry
      payload.request_retry = requestRetry
    }
  }

  if (input.weight === null) {
    payload.weight = null
  } else if (
    typeof input.weight === 'number' &&
    Number.isSafeInteger(input.weight) &&
    input.weight <= MAX_CREDENTIAL_WEIGHT
  ) {
    payload.weight = input.weight
  }

  if (supportsCredentialWebsockets(resource) && typeof input.websockets === 'boolean') {
    payload.websockets = input.websockets
  }

  if (supportsCredentialUsingApi(resource) && typeof input.usingApi === 'boolean') {
    payload.using_api = input.usingApi
  }

  if (input.disableCooling === null) {
    payload['disable-cooling'] = null
    payload.disable_cooling = null
  } else if (typeof input.disableCooling === 'boolean') {
    payload.disable_cooling = input.disableCooling
  }

  if (input.headers !== undefined) {
    payload.headers = input.headers
  }

  if (input.excludedModels !== undefined) {
    payload.excluded_models = input.excludedModels
  }

  if (input.customFields) {
    for (const [rawPath, value] of Object.entries(input.customFields)) {
      const path = rawPath.trim()
      if (!path) continue
      if (!isEditableCredentialMetadataPath(path)) {
        throw new Error('Credential selectors and concurrency fields cannot be edited as metadata')
      }
      payload[path] = value
    }
  }

  if (input.maxInFlight !== undefined) {
    payload.max_in_flight = input.maxInFlight
  }
  if (input.maxInFlightByModel !== undefined) {
    payload.max_in_flight_by_model = input.maxInFlightByModel
  }
  if (input.concurrencyVersion !== undefined) {
    payload.version = input.concurrencyVersion
  }

  return payload
}

function credentialSelection(resource: CredentialResource) {
  return { ...credentialFilterParams(resource.filters), ...resource.selector }
}

export async function fetchCredentialSnapshot(
  session: ManagementSessionInput,
  filters?: CredentialFilters,
): Promise<CredentialsSnapshot> {
  const client = createManagementClient(session)
  const response = await client.get<unknown>('/credentials', {
    params: credentialFilterParams(filters),
  })

  return {
    fetchedAt: new Date().toISOString(),
    resources: readFiles(response.data).map((record, index) =>
      normalizeCredentialResource(record, index, filters),
    ),
  }
}

export async function fetchCredentialInFlightSummary(
  session: ManagementSessionInput,
): Promise<CredentialInFlightSnapshot> {
  const client = createManagementClient(session)
  const response = await client.get<unknown>('/credentials/in-flight/summary')
  if (!isRecord(response.data)) {
    invalidCredentialInFlightContract()
  }
  const root = response.data
  const metadata = normalizeCredentialInFlightObservationMetadata(root)
  const rawItems = root.items
  if (!metadata || !Array.isArray(rawItems)) invalidCredentialInFlightContract()
  if (!rawItems.every(isRecord)) invalidCredentialInFlightContract()
  const items = rawItems.map(normalizeCredentialInFlightSummary)
  if (items.some((item) => item === null)) invalidCredentialInFlightContract()
  return {
    ...metadata,
    items: items as CredentialInFlightSummary[],
  }
}

export async function fetchCredentialConcurrencySnapshot(
  session: ManagementSessionInput,
): Promise<CredentialConcurrencySnapshot> {
  const client = createManagementClient(session)
  const response = await client.get<unknown>('/credentials/concurrency')
  if (!isRecord(response.data) || !Array.isArray(response.data.items)) {
    invalidCredentialConcurrencyContract()
  }
  const rawItems = response.data.items
  if (!rawItems.every(isRecord)) invalidCredentialConcurrencyContract()
  const items = rawItems.map(normalizeCredentialConcurrencyState)
  if (
    items.some(
      (item) =>
        item === null ||
        item.observed !== null ||
        item.observedInFlight !== null ||
        item.fullyEnforced !== 'unknown',
    )
  ) {
    invalidCredentialConcurrencyContract()
  }
  return { items: items as CredentialInFlightSummary[] }
}

export async function fetchCredentialConcurrencyPolicy(
  session: ManagementSessionInput,
  credentialId: string,
): Promise<CredentialConcurrencyPolicy> {
  const client = createManagementClient(session)
  const response = await client.get<unknown>(
    `/credentials/${encodeURIComponent(credentialId)}/concurrency-policy`,
  )
  if (!isRecord(response.data)) invalidCredentialConcurrencyContract()
  const policy = normalizeCredentialConcurrencyPolicy(response.data)
  if (!policy || policy.credentialId !== credentialId) invalidCredentialConcurrencyContract()
  return policy
}

const credentialInFlightPageSize = 50

export async function fetchCredentialInFlightDetail(
  session: ManagementSessionInput,
  credentialId: string,
  page: CredentialInFlightDetailPageRequest = {},
): Promise<CredentialInFlightDetail> {
  const offset = page.offset ?? 0
  const snapshotCursor = page.snapshotCursor?.trim() || null
  const expectedTotal = page.expectedTotal ?? null
  const expectedSnapshotExpiresAt = page.expectedSnapshotExpiresAt?.trim() || null
  const stablePagination = page.stableSnapshot === true || snapshotCursor !== null
  if (
    !Number.isSafeInteger(offset) ||
    offset < 0 ||
    (expectedTotal !== null && (!Number.isSafeInteger(expectedTotal) || expectedTotal < 0)) ||
    (expectedSnapshotExpiresAt !== null &&
      !Number.isFinite(Date.parse(expectedSnapshotExpiresAt))) ||
    (snapshotCursor === null && (expectedTotal !== null || expectedSnapshotExpiresAt !== null)) ||
    (snapshotCursor !== null && (expectedTotal === null || expectedSnapshotExpiresAt === null))
  ) {
    invalidCredentialInFlightContract()
  }
  const client = createManagementClient(session)
  let usesStablePagination = stablePagination
  let response: AxiosResponse<unknown>
  try {
    response = await client.get<unknown>('/credentials/in-flight', {
      params: {
        credential_id: credentialId,
        limit: stablePagination ? credentialInFlightPageSize : credentialInFlightPageSize + 1,
        offset,
        ...(page.stableSnapshot === true && snapshotCursor === null
          ? { stable_snapshot: true }
          : {}),
        ...(snapshotCursor ? { snapshot_cursor: snapshotCursor } : {}),
      },
    })
  } catch (error) {
    const apiError = toManagementApiError(error)
    if (
      page.stableSnapshot !== true ||
      snapshotCursor !== null ||
      offset !== 0 ||
      apiError.status !== 500 ||
      apiError.backendCode !== 'in_flight_snapshot_cursor_store_failed'
    ) {
      throw error
    }
    response = await client.get<unknown>('/credentials/in-flight', {
      params: {
        credential_id: credentialId,
        limit: credentialInFlightPageSize + 1,
        offset: 0,
      },
    })
    usesStablePagination = false
  }
  if (!isRecord(response.data)) invalidCredentialInFlightContract()
  const root = response.data
  const metadata = normalizeCredentialInFlightObservationMetadata(root)
  if (!metadata || !Array.isArray(root.items) || !root.items.every(isRecord)) {
    invalidCredentialInFlightContract()
  }
  const requests = root.items.map(normalizeCredentialInFlightRequest)
  if (requests.some((item) => item === null)) invalidCredentialInFlightContract()
  const normalizedRequests = requests as CredentialInFlightRequest[]
  if (normalizedRequests.some((request) => request.credentialId !== credentialId)) {
    invalidCredentialInFlightContract()
  }

  if (usesStablePagination) {
    const total = readNonNegativeInteger(root, 'total')
    const nextOffset = readNullableNonNegativeInteger(root, 'next_offset')
    const responseCursor = readNullableString(root, 'snapshot_cursor')
    const snapshotCursorReadAt = readNullableDateTime(root, 'snapshot_cursor_read_at')
    const snapshotExpiresAt = readNullableDateTime(root, 'snapshot_expires_at')
    if (
      total === null ||
      !nextOffset.valid ||
      !responseCursor.valid ||
      !snapshotCursorReadAt.valid ||
      !snapshotExpiresAt.valid ||
      normalizedRequests.length > credentialInFlightPageSize ||
      (responseCursor.value === null) !== (snapshotCursorReadAt.value === null) ||
      (responseCursor.value === null) !== (snapshotExpiresAt.value === null)
    ) {
      invalidCredentialInFlightContract()
    }
    const expectedCount = Math.min(credentialInFlightPageSize, Math.max(0, total - offset))
    const consumed = offset + normalizedRequests.length
    if (offset > total || normalizedRequests.length !== expectedCount) {
      invalidCredentialInFlightContract()
    }
    if (consumed < total) {
      if (nextOffset.value !== consumed || responseCursor.value === null) {
        invalidCredentialInFlightContract()
      }
    } else if (nextOffset.value !== null) {
      invalidCredentialInFlightContract()
    }
    if (snapshotCursor !== null && responseCursor.value !== snapshotCursor) {
      invalidCredentialInFlightContract()
    }
    if (expectedTotal !== null && total !== expectedTotal) {
      invalidCredentialInFlightContract()
    }
    if (
      expectedSnapshotExpiresAt !== null &&
      snapshotExpiresAt.value !== expectedSnapshotExpiresAt
    ) {
      invalidCredentialInFlightContract()
    }
    if (snapshotCursor === null && nextOffset.value === null && responseCursor.value !== null) {
      invalidCredentialInFlightContract()
    }
    return {
      ...metadata,
      requests: normalizedRequests,
      total,
      nextOffset: nextOffset.value,
      snapshotCursor: responseCursor.value,
      snapshotCursorReadAt: snapshotCursorReadAt.value,
      snapshotExpiresAt: snapshotExpiresAt.value,
      snapshotClientExpiresAtMs: estimateSnapshotClientExpiresAtMs(
        snapshotCursorReadAt.value,
        snapshotExpiresAt.value,
      ),
      paginationLimited: false,
    }
  }

  if (normalizedRequests.length > credentialInFlightPageSize + 1) {
    invalidCredentialInFlightContract()
  }
  const paginationLimited = normalizedRequests.length > credentialInFlightPageSize
  return {
    ...metadata,
    requests: normalizedRequests.slice(0, credentialInFlightPageSize),
    total: null,
    nextOffset: null,
    snapshotCursor: null,
    snapshotCursorReadAt: null,
    snapshotExpiresAt: null,
    snapshotClientExpiresAtMs: null,
    paginationLimited,
  }
}

export function getCredentialBindingAuthId(resource: CredentialResource) {
  return (
    resource.authIndex ??
    readString(resource.raw, 'id') ??
    readString(resource.raw, 'uuid') ??
    readString(resource.raw, 'auth_index') ??
    resource.identifier
  )
}

export async function updateCredentialStatus(
  session: ManagementSessionInput,
  resource: CredentialResource,
  disabled: boolean,
) {
  const client = createManagementClient(session)
  await client.patch(
    '/credentials/status',
    {
      name: getStatusSelector(resource),
      disabled,
    },
    { params: credentialFilterParams(resource.filters) },
  )
}

export async function updateCredentialMetadata(
  session: ManagementSessionInput,
  resource: CredentialResource,
  input: CredentialMetadataPatch,
) {
  const client = createManagementClient(session)
  await client.patch('/credentials/fields', createFieldsPayload(resource, input), {
    params: credentialFilterParams(resource.filters),
  })
}

// The cooldown route is keyed by the stable Home auth UUID (`id`), not the
// display selector; return null when the record carries no canonical id so the
// caller can hide the action rather than call the route with a name.
export function getCredentialCooldownId(resource: CredentialResource): string | null {
  const selectorId = resource.selector.id
  if (typeof selectorId === 'string' && selectorId.trim()) return selectorId
  return readString(resource.raw, 'id') ?? null
}

export async function clearCredentialCooldown(
  session: ManagementSessionInput,
  resource: CredentialResource,
): Promise<CredentialCooldownResetResult> {
  const credentialId = getCredentialCooldownId(resource)
  if (!credentialId) {
    throw new Error('missing_credential_id')
  }

  const client = createManagementClient(session)
  const response = await client.delete<unknown>(
    `/credentials/${encodeURIComponent(credentialId)}/cooldown`,
  )
  const data = isRecord(response.data) ? response.data : {}
  const clearedModels = Array.isArray(data.cleared_models)
    ? data.cleared_models.filter((value): value is string => typeof value === 'string')
    : []

  return {
    status: readString(data, 'status') ?? 'ok',
    credentialId: readString(data, 'credential_id') ?? credentialId,
    scope: readString(data, 'scope') ?? 'all',
    model: readString(data, 'model') ?? null,
    cleared: readBoolean(data, 'cleared'),
    clearedModels,
  }
}

export async function deleteCredentialResource(
  session: ManagementSessionInput,
  resource: CredentialResource,
) {
  const client = createManagementClient(session)
  await client.delete('/credentials', {
    params: credentialSelection(resource),
  })
}

export async function uploadCredentialFile(
  session: ManagementSessionInput,
  file: File,
  onProgress?: (progress: number) => void,
): Promise<CredentialUploadResult> {
  const client = createManagementClient(session)
  const formData = new FormData()
  formData.append('file', file)

  const response = await client.post<CredentialUploadResponse>('/credentials', formData, {
    onUploadProgress: (event: AxiosProgressEvent) => {
      const ratio =
        event.progress ??
        (typeof event.total === 'number' && event.total > 0 ? event.loaded / event.total : 0)
      onProgress?.(Math.min(99, Math.max(0, Math.round(ratio * 100))))
    },
  })
  const files = Array.isArray(response.data.files)
    ? response.data.files.filter((item): item is string => typeof item === 'string')
    : typeof response.data.name === 'string'
      ? [response.data.name]
      : [file.name]

  onProgress?.(100)

  return {
    status: response.data.status ?? 'ok',
    uploaded:
      typeof response.data.uploaded === 'number' && Number.isFinite(response.data.uploaded)
        ? response.data.uploaded
        : 1,
    files,
  }
}

export async function fetchCredentialRawMetadata(
  session: ManagementSessionInput,
  resource: CredentialResource,
): Promise<UnknownRecord> {
  if (resource.ownership === 'private') throw new Error('private_credential')
  const client = createManagementClient(session)
  const response = await client.get<unknown>('/credentials/download', {
    params: credentialSelection(resource),
  })
  if (typeof response.data === 'string') {
    const parsed: unknown = JSON.parse(response.data)
    if (isRecord(parsed)) return parsed
  } else if (isRecord(response.data)) {
    return response.data
  }
  throw new Error('Credential metadata must be a JSON object')
}

export async function downloadCredentialResource(
  session: ManagementSessionInput,
  resource: CredentialResource,
) {
  const client = createManagementClient(session)
  const response = await client.get<Blob>('/credentials/download', {
    params: credentialSelection(resource),
    responseType: 'blob',
  })

  return {
    blob: response.data,
    fileName: getDownloadFileName(resource),
  }
}

function normalizeCredentialModels(models: unknown): CredentialModel[] {
  return Array.isArray(models)
    ? models.filter(isRecord).flatMap((record) => {
        const id = readString(record, 'id')?.trim()
        return id
          ? [
              {
                id,
                displayName: readString(record, 'display_name'),
                type: readString(record, 'type'),
                ownedBy: readString(record, 'owned_by'),
              },
            ]
          : []
      })
    : []
}

export async function fetchCredentialModels(
  session: ManagementSessionInput,
  resource: CredentialResource,
  signal?: AbortSignal,
) {
  const client = createManagementClient(session)
  const response = await client.get<CredentialModelResponse>('/credentials/models', {
    params: { name: getStatusSelector(resource) },
    signal,
  })

  return {
    models: normalizeCredentialModels(response.data.models),
    // Older servers return only routed IDs, which cannot safely become exclusion rules.
    exclusionModels: Array.isArray(response.data.exclusion_models)
      ? normalizeCredentialModels(response.data.exclusion_models)
      : null,
  }
}

export async function startCredentialOAuth(
  session: ManagementSessionInput,
  input: CredentialOAuthStartInput,
): Promise<CredentialOAuthStartResult> {
  const client = createManagementClient(session)
  const response = await client.get<OAuthUrlResponse>(credentialOAuthAuthUrlPath, {
    params: {
      provider: input.provider,
      ...(shouldMarkCredentialOAuthStartAsWebUi(input.provider) ? { is_webui: true } : {}),
    },
  })

  if (!response.data.url) {
    throw new Error('OAuth URL was not returned')
  }

  return {
    provider: input.provider,
    url: response.data.url,
    state: response.data.state ?? null,
    userCode: response.data.user_code?.trim() || null,
    flow: resolveCredentialOAuthSessionFlow(input.provider, response.data),
  }
}

export async function fetchCredentialOAuthStatus(
  session: ManagementSessionInput,
  state?: string,
): Promise<CredentialOAuthStatus> {
  const client = createManagementClient(session)
  const response = await client.get<OAuthStatusResponse>('/oauth/status', {
    params: {
      state: state?.trim() || undefined,
    },
  })

  return {
    status: response.data.status ?? 'unknown',
    error: response.data.error ?? null,
  }
}

export async function submitCredentialOAuthCallback(
  session: ManagementSessionInput,
  input: CredentialOAuthCallbackInput,
) {
  const client = createManagementClient(session)
  await client.post('/oauth/callback', createOAuthCallbackPayload(input))
}

export async function importVertexCredential(
  session: ManagementSessionInput,
  input: VertexImportInput,
): Promise<VertexImportResult> {
  const client = createManagementClient(session)
  const formData = new FormData()
  const location = input.location.trim()

  formData.append('file', input.file)
  if (location) {
    formData.append('location', location)
  }

  const response = await client.post<VertexImportResponse>('/oauth/import', formData, {
    params: { provider: 'vertex' },
  })

  return {
    status: response.data.status ?? 'unknown',
    authFile: response.data['auth-file'] ?? response.data.auth_file ?? null,
    projectId: response.data.project_id ?? null,
    email: response.data.email ?? null,
    location: response.data.location ?? (location || null),
  }
}

export function toCredentialApiError(error: unknown) {
  const apiError = toManagementApiError(error)
  return Object.assign(new Error(apiError.message, { cause: error }), {
    status: apiError.status,
    code: apiError.code,
    backendCode: apiError.backendCode,
    retryable: apiError.retryable,
    fieldErrors: apiError.fieldErrors,
  })
}
