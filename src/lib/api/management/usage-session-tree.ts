import { createManagementClient } from './client'
import {
  optionalNumber,
  optionalText,
  requireObject,
  requiredArray,
  requiredBoolean,
  requiredText,
} from './operation'
import type { ManagementSessionInput } from './types'

export type TreeLookup = 'session' | 'root' | 'request'
export type RecordSource = 'event' | 'usage'

function tokens(row: Record<string, unknown>) {
  return {
    inputTokens: optionalNumber(row.input_tokens),
    outputTokens: optionalNumber(row.output_tokens),
    reasoningTokens: optionalNumber(row.reasoning_tokens),
    cachedTokens: optionalNumber(row.cached_tokens),
    totalTokens: optionalNumber(row.total_tokens),
  }
}
function readTurn(value: unknown) {
  const row = requireObject(value)
  return {
    requestId: optionalText(row.request_id),
    turn: optionalNumber(row.turn),
    timestamp: optionalText(row.timestamp),
    model: optionalText(row.model),
    provider: optionalText(row.provider),
    latencyMs: optionalNumber(row.latency_ms),
    ttftMs: optionalNumber(row.ttft_ms),
    ...tokens(row),
    failed: requiredBoolean(row.failed),
    statusCode: optionalNumber(row.status_code),
    upstreamStatusCode: optionalNumber(row.upstream_status_code),
  }
}

function readNode(
  row: Record<string, unknown>,
  sessionId: string,
  depth: number,
  hasChildren: boolean,
) {
  const timeline = requiredArray(row.timeline ?? [])
    .map(readTurn)
    .sort((a, b) => (a.turn ?? Infinity) - (b.turn ?? Infinity))
  return {
    sessionId,
    depth,
    hasChildren,
    parentSessionId: optionalText(row.parent_session_id),
    rootSessionId: optionalText(row.root_session_id),
    kind: optionalText(row.node_kind),
    isFork: row.is_fork === true,
    isCompaction: row.is_compaction === true,
    firstSeenAt: optionalText(row.first_seen_at),
    lastSeenAt: optionalText(row.last_seen_at),
    requestCount: optionalNumber(row.request_count),
    totalLatencyMs: optionalNumber(row.total_latency_ms),
    failedCount: optionalNumber(row.failed_count),
    ...tokens(row),
    timeline,
  }
}
export type SessionNode = ReturnType<typeof readNode>

export function normalizeSessionTree(data: unknown) {
  const root = requireObject(data)
  const nodes: SessionNode[] = []
  const seen = new Set<string>()
  let truncated = root.truncated === true
  const stack = requiredArray(root.tree === null ? [] : root.tree)
    .map((value) => ({ value, depth: 0 }))
    .reverse()
  while (stack.length) {
    const next = stack.pop()
    if (!next) break
    const row = requireObject(next.value)
    const sessionId = requiredText(row.session_id)
    if (seen.has(sessionId)) {
      truncated = true
      continue
    }
    seen.add(sessionId)
    const children = requiredArray(row.children ?? [])
    nodes.push(readNode(row, sessionId, next.depth, children.length > 0))
    for (let index = children.length - 1; index >= 0; index--)
      stack.push({ value: children[index], depth: next.depth + 1 })
  }
  return {
    rootSessionId: optionalText(root.root_session_id),
    totalSessions: optionalNumber(root.total_sessions),
    totalRequests: optionalNumber(root.total_requests),
    totalTokens: optionalNumber(root.total_tokens),
    truncated,
    nodes,
  }
}

export async function fetchSessionTree(
  session: ManagementSessionInput,
  by: TreeLookup,
  id: string,
  signal: AbortSignal,
) {
  const field = { session: 'session_id', root: 'root_session_id', request: 'request_id' }[by]
  const response = await createManagementClient(session).get<unknown>('/usage/session-tree', {
    params: { [field]: requiredText(id) },
    signal,
  })
  return normalizeSessionTree(response.data)
}

export type TurnLookup = { requestId: string; sessionId: string; timestamp: string }
export async function findTurnRecords(
  session: ManagementSessionInput,
  source: RecordSource,
  turn: TurnLookup,
  signal: AbortSignal,
) {
  const timestamp = Date.parse(turn.timestamp)
  if (!Number.isFinite(timestamp)) throw new Error('invalid_management_response')
  const params = {
    from: new Date(timestamp - 60000).toISOString(),
    to: new Date(timestamp + 60000).toISOString(),
    request_id: requiredText(turn.requestId),
    session_id: requiredText(turn.sessionId),
    limit: 200,
    offset: 0,
  }
  const response = await createManagementClient(session).get<unknown>(
    source === 'event' ? '/request-events' : '/usage/records',
    { params, signal },
  )
  const page = requireObject(response.data)
  const rows = requiredArray(page.items)
  const items = rows.flatMap((value) => {
    const row = requireObject(value)
    const requestId = optionalText(row.request_id)
    if (row.session_id !== params.session_id || !requestId) return []
    // Home also matches an eight-character request ID against the suffix.
    if (
      requestId !== params.request_id &&
      !(params.request_id.length === 8 && requestId.endsWith(params.request_id))
    )
      return []
    const usageId = optionalNumber(row.usage_id)
    const id =
      source === 'event'
        ? optionalText(row.id)
        : usageId !== null && Number.isSafeInteger(usageId) && usageId > 0
          ? String(usageId)
          : null
    return id
      ? [{ id, requestId, timestamp: optionalText(row.timestamp), model: optionalText(row.model) }]
      : []
  })
  return {
    items,
    partial:
      (optionalNumber(page.total) ?? rows.length) > rows.length || items.length !== rows.length,
  }
}
