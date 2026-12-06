import { describe, expect, test } from 'bun:test'

import {
  getRequestEventTokenCounts,
  normalizeRequestEventDetail,
  normalizeRequestEventsPage,
} from '../src/lib/api/management/request-events'

// Claude-style independent semantics: input_tokens is the uncached share only,
// so the canonical buckets cannot be derived from the flat counters in the UI
// (router-for-me/Home-Management-Center#186).
function createBreakdown() {
  return {
    schema_version: 2,
    quality: 'complete',
    total_tokens: 12_998,
    input: {
      total_tokens: 10_928,
      uncached_tokens: 2,
      cache_read_tokens: 10_000,
      cache_write_tokens: 926,
    },
    output: {
      total_tokens: 2_070,
      non_reasoning_tokens: 2_070,
      reasoning_tokens: 0,
    },
    unclassified_tokens: 0,
  }
}

function createEvent(tokenBreakdown: unknown) {
  return {
    id: 'evt_1',
    timestamp: '2026-10-13T00:00:00Z',
    status: 'success',
    tokens: {
      input_tokens: 2,
      output_tokens: 2_070,
      reasoning_tokens: 0,
      cached_tokens: 10_000,
      cache_read_tokens: 10_000,
      cache_creation_tokens: 926,
      total_tokens: 12_998,
    },
    token_breakdown: tokenBreakdown,
    performance: { latency_ms: 100 },
    runtime: {},
  }
}

describe('request events token breakdown', () => {
  test('keeps tokenBreakdown null while the backend capability is undeclared', () => {
    const page = normalizeRequestEventsPage({ items: [createEvent(createBreakdown())], total: 1 })
    const detail = normalizeRequestEventDetail({ event: createEvent(createBreakdown()) })

    expect(page.items[0]?.tokenBreakdown).toBeNull()
    expect(detail.event.tokenBreakdown).toBeNull()
  })

  test('parses the canonical breakdown when the capability is declared', () => {
    const page = normalizeRequestEventsPage(
      { items: [createEvent(createBreakdown())], total: 1 },
      true,
    )
    const detail = normalizeRequestEventDetail({ event: createEvent(createBreakdown()) }, true)

    expect(page.items[0]?.tokenBreakdown).toEqual({
      schemaVersion: 2,
      quality: 'complete',
      totalTokens: 12_998,
      input: {
        totalTokens: 10_928,
        uncachedTokens: 2,
        cacheReadTokens: 10_000,
        cacheWriteTokens: 926,
      },
      output: {
        totalTokens: 2_070,
        nonReasoningTokens: 2_070,
        reasoningTokens: 0,
      },
      unclassifiedTokens: 0,
    })
    expect(detail.event.tokenBreakdown?.input.cacheWriteTokens).toBe(926)
  })

  test.each([
    [0, 119_526],
    [119_526, 0],
  ])(
    'uses complete v2 counts of %i cache reads and %i cache writes in the list',
    (reads, writes) => {
      const record = {
        tokens: {
          input_tokens: 119_530,
          cached_tokens: 119_526,
          cache_read_tokens: 0,
          cache_creation_tokens: 119_526,
          output_tokens: 397,
          reasoning_tokens: 137,
          total_tokens: 119_927,
        },
        token_breakdown: {
          schema_version: 2,
          quality: 'complete',
          input: {
            total_tokens: 119_530,
            uncached_tokens: 4,
            cache_read_tokens: reads,
            cache_write_tokens: writes,
          },
          output: { total_tokens: 397, non_reasoning_tokens: 260, reasoning_tokens: 137 },
          total_tokens: 119_927,
          unclassified_tokens: 0,
        },
      }
      const page = normalizeRequestEventsPage({ items: [record] }, true)

      expect(getRequestEventTokenCounts(page.items[0])).toEqual({
        inputTokens: 119_530,
        cacheReadTokens: reads,
        cacheCreationTokens: writes,
        outputTokens: 397,
        reasoningTokens: 137,
        totalTokens: 119_927,
      })
    },
  )

  test('surfaces an inconsistent breakdown instead of deriving buckets', () => {
    const inconsistent = {
      schema_version: 2,
      quality: 'inconsistent',
      total_tokens: 537,
      input: {
        total_tokens: 0,
        uncached_tokens: 0,
        cache_read_tokens: 0,
        cache_write_tokens: 0,
      },
      output: {
        total_tokens: 0,
        non_reasoning_tokens: 0,
        reasoning_tokens: 0,
      },
      unclassified_tokens: 537,
    }
    const detail = normalizeRequestEventDetail({ event: createEvent(inconsistent) }, true)

    expect(detail.event.tokenBreakdown).toMatchObject({
      quality: 'inconsistent',
      totalTokens: 537,
      unclassifiedTokens: 537,
    })
    expect(getRequestEventTokenCounts(detail.event).cacheReadTokens).toBe(10_000)
  })

  test('falls back to the flat counters when the breakdown payload is malformed', () => {
    const malformed = {
      ...createBreakdown(),
      input: { total_tokens: 10_928, uncached_tokens: 2, cache_read_tokens: 10_000 },
    }
    const page = normalizeRequestEventsPage({ items: [createEvent(malformed)], total: 1 }, true)
    const detail = normalizeRequestEventDetail({ event: createEvent(malformed) }, true)

    expect(page.items[0]?.tokenBreakdown).toBeNull()
    expect(detail.event.tokenBreakdown).toBeNull()
    expect(detail.event.tokens.cacheCreationTokens).toBe(926)
  })

  test('uses the legacy cached counter for an older record without a breakdown or read count', () => {
    const record = { tokens: { input_tokens: 120, cached_tokens: 80 } }
    const page = normalizeRequestEventsPage({ items: [record] })

    expect(getRequestEventTokenCounts(page.items[0])).toMatchObject({
      inputTokens: 120,
      cacheReadTokens: 80,
    })
  })

  test('normalizes server-side tool_usage counters when present', () => {
    const rawEvent = {
      ...createEvent(createBreakdown()),
      tool_usage: {
        web_search_calls: 1,
        web_search_queries: 1,
        x_search_calls: 1,
        code_execution_calls: 0,
        num_server_side_tools_used: 2,
      },
    }
    const page = normalizeRequestEventsPage({ items: [rawEvent], total: 1 }, true)
    const detail = normalizeRequestEventDetail({ event: rawEvent }, true)

    expect(page.items[0]?.toolUsage).toMatchObject({
      webSearchCalls: 1,
      webSearchQueries: 1,
      xSearchCalls: 1,
      codeExecutionCalls: 0,
      numServerSideToolsUsed: 2,
    })
    expect(detail.event.toolUsage?.webSearchCalls).toBe(1)
    expect(detail.event.toolUsage?.xSearchCalls).toBe(1)
  })
})
