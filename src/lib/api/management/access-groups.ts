import { createManagementClient, toManagementApiError } from '@/lib/api/management/client'
import type { ManagementSessionInput } from '@/lib/api/management/types'

type UnknownRecord = Record<string, unknown>

export type AccessGroupKind = 'channel' | 'model'

export type AccessGroupResource = {
  id: string
  numericId: number
  kind: AccessGroupKind
  name: string
  disabled: boolean
  deletedAt: string | null
  createdAt: string | null
  updatedAt: string | null
  detailCount: number
  raw: unknown
}

export type ChannelGroupCredential = {
  authId: string
  displayName: string
  provider: string | null
  state: 'disabled' | 'unavailable' | 'deleted' | null
}

export type AccessGroupDetailResource = {
  id: string
  numericId: number | null
  kind: AccessGroupKind
  groupId: number
  targetId: string
  /** Undefined for basic reads, null for a completed lookup with no canonical match. */
  credential?: ChannelGroupCredential | null
  /** An empty model scope inherits the key only if the last channel was not removed. */
  channels: number[]
  channelsRemoved?: boolean
  deletedAt: string | null
  createdAt: string | null
  updatedAt: string | null
  raw: unknown
}

export type AccessGroupInput = {
  name: string
  disabled?: boolean
}

export type AccessGroupDetailInput = {
  groupId: number
  targetId: string
  /** Model kind only: channel group IDs to bind; omitted or empty keeps the API key scope. */
  channels?: number[]
}

type AccessGroupsSnapshot = {
  fetchedAt: string
  channelGroups: AccessGroupResource[]
  channelGroupDetails: AccessGroupDetailResource[]
  modelGroups: AccessGroupResource[]
  modelGroupDetails: AccessGroupDetailResource[]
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
  }
  return null
}

function readBoolean(record: UnknownRecord, keys: string[]) {
  for (const key of keys) {
    const value = record[key]
    if (typeof value === 'boolean') return value
  }
  return null
}

function readArrayRecords(responseData: unknown, keys: string[]) {
  const record = toRecord(responseData)

  for (const key of keys) {
    const value = record[key]
    if (Array.isArray(value)) return value.filter(isRecord)
  }

  return []
}

function readNumberArray(record: UnknownRecord, keys: string[]) {
  for (const key of keys) {
    const value = record[key]
    if (Array.isArray(value)) {
      return value.filter(
        (item): item is number => typeof item === 'number' && Number.isFinite(item),
      )
    }
  }

  return []
}

function normalizeGroup(
  kind: AccessGroupKind,
  record: UnknownRecord,
  index: number,
  detailCount: number,
): AccessGroupResource {
  const numericId = readNumber(record, ['id']) ?? index + 1
  const name =
    readString(record, [kind === 'channel' ? 'channel_name' : 'group_name', 'name', 'label']) ??
    `${kind}-group-${numericId}`
  const disabled = readBoolean(record, ['disabled']) ?? readBoolean(record, ['enabled']) === false

  return {
    id: String(numericId),
    numericId,
    kind,
    name,
    disabled,
    deletedAt: readString(record, ['deleted_at', 'deletedAt']),
    createdAt: readString(record, ['created_at', 'createdAt']),
    updatedAt: readString(record, ['updated_at', 'updatedAt']),
    detailCount,
    raw: record,
  }
}

function normalizeDetail(
  kind: AccessGroupKind,
  record: UnknownRecord,
  index: number,
): AccessGroupDetailResource {
  const rowId = readNumber(record, ['id'])
  const numericId = rowId !== null && Number.isSafeInteger(rowId) && rowId > 0 ? rowId : null
  const groupId =
    readNumber(record, [kind === 'channel' ? 'channel_group_id' : 'model_group_id', 'group_id']) ??
    0
  const targetId =
    readString(record, [kind === 'channel' ? 'auth_id' : 'model_id', 'target_id', 'value']) ?? ''

  return {
    id: numericId === null ? `unidentified-${index}` : String(numericId),
    numericId,
    kind,
    groupId,
    targetId,
    channels: kind === 'model' ? readNumberArray(record, ['channels']) : [],
    channelsRemoved:
      kind === 'model' ? (readBoolean(record, ['channels_removed']) ?? undefined) : undefined,
    deletedAt: readString(record, ['deleted_at', 'deletedAt']),
    createdAt: readString(record, ['created_at', 'createdAt']),
    updatedAt: readString(record, ['updated_at', 'updatedAt']),
    raw: record,
  }
}

function countDetails(details: AccessGroupDetailResource[], groupId: number) {
  return details.filter((detail) => detail.groupId === groupId && !detail.deletedAt).length
}

function groupPath(kind: AccessGroupKind) {
  return kind === 'channel' ? '/channel-groups' : '/model-groups'
}

function detailPath(kind: AccessGroupKind) {
  return kind === 'channel' ? '/channel-group-details' : '/model-group-details'
}

function toGroupPayload(kind: AccessGroupKind, input: AccessGroupInput) {
  return kind === 'channel'
    ? { channel_name: input.name.trim(), disabled: input.disabled ?? false }
    : { group_name: input.name.trim(), disabled: input.disabled ?? false }
}

function toDetailPayload(kind: AccessGroupKind, input: AccessGroupDetailInput) {
  if (kind === 'channel') {
    return { channel_group_id: input.groupId, auth_id: input.targetId.trim() }
  }

  return {
    model_group_id: input.groupId,
    model_id: input.targetId.trim(),
    // Empty means "inherit the API key scope"; the backend treats omitted and [] alike.
    ...(input.channels && input.channels.length > 0 ? { channels: input.channels } : {}),
  }
}

function normalizeChannelCredential(value: unknown): ChannelGroupCredential | undefined {
  if (!isRecord(value)) return undefined
  const authId = readString(value, ['auth_id'])
  if (!authId) return undefined
  const state = value.state
  return {
    authId,
    displayName: readString(value, ['display_name']) ?? authId,
    provider: readString(value, ['provider']),
    state: state === 'disabled' || state === 'unavailable' || state === 'deleted' ? state : null,
  }
}

export async function fetchBoundChannelCredentials(session: ManagementSessionInput) {
  const { data } = await createManagementClient(session).get<unknown>('/channel-group-details', {
    params: { include: 'credential' },
  })
  const byAuthId = new Map<string, ChannelGroupCredential | null>()
  for (const row of readArrayRecords(data, ['channel_group_details', 'items'])) {
    const targetId = readString(row, ['auth_id'])
    if (!targetId) continue
    if (row.credential === null) {
      byAuthId.set(targetId, null)
    } else {
      const credential = normalizeChannelCredential(row.credential)
      if (credential?.authId === targetId) byAuthId.set(targetId, credential)
    }
  }
  const response = toRecord(data)
  return {
    byAuthId,
    unavailable:
      response.credential_metadata_unavailable === true ||
      (!Array.isArray(response.channel_group_details) && !Array.isArray(response.items)),
  }
}

export async function fetchChannelGroupCredentialCandidates(session: ManagementSessionInput) {
  const { data } = await createManagementClient(session).get<unknown>(
    '/channel-group-credential-candidates',
  )
  const candidates = toRecord(data).credential_candidates
  if (!Array.isArray(candidates)) throw new Error('Missing credential_candidates in response')
  return candidates
    .map(normalizeChannelCredential)
    .filter((credential): credential is ChannelGroupCredential => Boolean(credential))
}

export async function fetchAccessGroupsSnapshot(
  session: ManagementSessionInput,
): Promise<AccessGroupsSnapshot> {
  const client = createManagementClient(session)
  const [channelGroupsResponse, channelDetailsResponse, modelGroupsResponse, modelDetailsResponse] =
    await Promise.all([
      client.get<unknown>('/channel-groups'),
      client.get<unknown>('/channel-group-details'),
      client.get<unknown>('/model-groups'),
      client.get<unknown>('/model-group-details'),
    ])
  const channelGroupDetails = readArrayRecords(channelDetailsResponse.data, [
    'channel_group_details',
    'items',
  ]).map((record, index) => normalizeDetail('channel', record, index))
  const modelGroupDetails = readArrayRecords(modelDetailsResponse.data, [
    'model_group_details',
    'items',
  ]).map((record, index) => normalizeDetail('model', record, index))
  const channelGroups = readArrayRecords(channelGroupsResponse.data, [
    'channel_groups',
    'items',
  ]).map((record, index) =>
    normalizeGroup(
      'channel',
      record,
      index,
      countDetails(channelGroupDetails, readNumber(record, ['id']) ?? index + 1),
    ),
  )
  const modelGroups = readArrayRecords(modelGroupsResponse.data, ['model_groups', 'items']).map(
    (record, index) =>
      normalizeGroup(
        'model',
        record,
        index,
        countDetails(modelGroupDetails, readNumber(record, ['id']) ?? index + 1),
      ),
  )

  return {
    fetchedAt: new Date().toISOString(),
    channelGroups,
    channelGroupDetails,
    modelGroups,
    modelGroupDetails,
  }
}

export async function createAccessGroup(
  session: ManagementSessionInput,
  kind: AccessGroupKind,
  input: AccessGroupInput,
) {
  const client = createManagementClient(session)
  await client.post(groupPath(kind), toGroupPayload(kind, input))
}

export async function updateAccessGroup(
  session: ManagementSessionInput,
  group: AccessGroupResource,
  input: AccessGroupInput,
) {
  const client = createManagementClient(session)
  await client.patch(
    `${groupPath(group.kind)}/${encodeURIComponent(group.id)}`,
    toGroupPayload(group.kind, input),
  )
}

export async function deleteAccessGroup(
  session: ManagementSessionInput,
  group: AccessGroupResource,
) {
  const client = createManagementClient(session)
  await client.delete(`${groupPath(group.kind)}/${encodeURIComponent(group.id)}`)
}

export async function createAccessGroupDetail(
  session: ManagementSessionInput,
  kind: AccessGroupKind,
  input: AccessGroupDetailInput,
) {
  const client = createManagementClient(session)
  await client.post(detailPath(kind), toDetailPayload(kind, input))
}

export type BindingChange = {
  detail: AccessGroupDetailResource
  targetId: string
  channels: number[]
}
export async function updateAccessGroupDetail(
  session: ManagementSessionInput,
  { detail, targetId, channels }: BindingChange,
) {
  if (!detail.numericId || !Number.isSafeInteger(detail.numericId) || detail.numericId < 1)
    throw new Error('invalid_binding')
  const model = detail.kind === 'model'
  const ids = [...new Set(channels)].sort((a, b) => a - b)
  if (model ? ids.some((id) => !Number.isSafeInteger(id) || id < 1) : !targetId.trim())
    throw new Error('invalid_binding')
  const { data } = await createManagementClient(session).patch<unknown>(
    detailPath(detail.kind) + '/' + detail.numericId,
    model ? { channels: ids } : { auth_id: targetId.trim() },
  )
  const row = toRecord(toRecord(data)[detail.kind + '_group_detail'])
  const saved = normalizeDetail(detail.kind, row, 0)
  if (
    saved.numericId !== detail.numericId ||
    saved.groupId !== detail.groupId ||
    saved.targetId !== (model ? detail.targetId : targetId.trim()) ||
    (model &&
      (saved.channelsRemoved ||
        !Object.hasOwn(row, 'channels') ||
        saved.channels.sort((a, b) => a - b).join(',') !== ids.join(',')))
  )
    throw new Error('binding_not_confirmed')
  return saved
}

export async function deleteAccessGroupDetail(
  session: ManagementSessionInput,
  detail: AccessGroupDetailResource,
) {
  if (detail.numericId === null) throw new Error('Missing binding ID')
  const client = createManagementClient(session)
  await client.delete(`${detailPath(detail.kind)}/${detail.numericId}`)
}

export function toAccessGroupsApiError(error: unknown) {
  const apiError = toManagementApiError(error)
  return new Error(apiError.message, { cause: error })
}
