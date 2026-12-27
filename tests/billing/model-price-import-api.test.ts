import axios, { AxiosError } from 'axios'
import { describe, expect, test } from 'bun:test'

import {
  ModelPriceImportError,
  applyModelPriceImport,
  classifyModelPriceImportErrorStatus,
  importErrorKey,
  modelPriceImportApplyFailure,
  normalizeModelPriceImportApplyResult,
  normalizeModelPriceImportOperationProgress,
  normalizeModelPriceImportPreview,
  parseLocalCatalog,
  previewModelPriceImport,
  toModelPriceImportPreviewPayload,
} from '../../src/lib/api/management/billing-model-price-import'
import { createCompatibilityModelPriceImportPreview } from '../../src/lib/billing/model-price-import-preview'
import type {
  ModelPriceImportApplyInput,
  ModelPriceImportPreviewInput,
} from '../../src/lib/billing/model-price-import-types'
import { parseModelsDevCatalog } from '../../src/lib/billing/models-dev-catalog'
import { createDefaultImportPolicy } from '../../src/lib/billing/models-dev-match'

const BASE_KEY = 'openai::gpt-5.5'
const LARGE_CONTEXT_KEY = 'openai::gpt-5.5::*::272001'
const SELECTED_KEYS = [BASE_KEY, LARGE_CONTEXT_KEY]

function createPreviewInput(
  overrides: Partial<ModelPriceImportPreviewInput> = {},
): ModelPriceImportPreviewInput {
  return {
    targets: [
      {
        provider: 'openai',
        model: 'gpt-5.5',
        label: 'GPT-5.5',
        scopes: ['available'],
      },
    ],
    overwriteMode: 'missing',
    policy: createDefaultImportPolicy(),
    matchOverrides: [],
    ...overrides,
  }
}

function createPreviewRow(
  key: string,
  minInputTokens: number,
  input: number,
  output: number,
  cacheWrite: number,
) {
  const cost = {
    input,
    output,
    cache_read: input / 10,
    cache_write: cacheWrite,
    request: 0,
  }
  return {
    row_key: key,
    provider: 'openai',
    model: 'gpt-5.5',
    service_tier: '*',
    min_input_tokens: minInputTokens,
    label: 'GPT-5.5',
    status: 'matched',
    action: 'create',
    applicable: true,
    selected_by_default: true,
    matched_provider: 'openai',
    matched_model: 'gpt-5.5',
    matched_name: 'GPT-5.5',
    official: { ...cost },
    multiplier: 1,
    final: { ...cost },
    write_rule: {
      service_tier: '*',
      min_input_tokens: minInputTokens,
      source: 'sync',
      enabled: true,
      note: 'Synced from models.dev (openai/gpt-5.5).',
    },
    reasons: [{ code: 'matched', message: 'Exact models.dev scope match.' }],
  }
}

function createPreviewResponse() {
  return {
    preview: {
      preview_id: 'preview-1',
      preview_revision: 'preview-revision-1',
      generated_at: '2026-07-10T00:00:00Z',
      expires_at: '2026-07-10T00:15:00Z',
      atomic: true,
      source: 'models.dev',
      source_url: 'https://models.dev/api.json',
      source_fetched_at: '2026-07-09T23:58:00Z',
      source_version: 'catalog-version-1',
      source_model_count: 1,
      rows: [
        createPreviewRow(BASE_KEY, 0, 2, 8, 2.5),
        createPreviewRow(LARGE_CONTEXT_KEY, 272001, 4, 16, 5),
      ],
      summary: {
        total: 2,
        creates: 2,
        updates_sync: 0,
        overwrites: 0,
        skips: 0,
        reviews: 0,
        conflicts: 0,
        failed: 0,
      },
      issues: [],
    },
  }
}

function createExistingRule() {
  return {
    id: 'price-1',
    provider: 'openai',
    model: 'gpt-5.5',
    service_tier: '*',
    min_input_tokens: 0,
    source: 'manual',
    enabled: true,
    input_price_per_million: 1,
    output_price_per_million: 4,
    cache_read_price_per_million: 0.1,
    cache_write_price_per_million: 0,
    request_price: 0,
    note: 'Operator-maintained rule',
    updated_at: '2026-07-09T00:00:00Z',
    revision: 'rule-revision-1',
  }
}

function createApplyInput(): ModelPriceImportApplyInput {
  return {
    previewId: 'preview-1',
    previewRevision: 'preview-revision-1',
    selectedKeys: SELECTED_KEYS,
    confirmOverwrite: false,
    idempotencyKey: 'idempotency-key-1',
    expectedAtomic: true,
    expectedRows: SELECTED_KEYS.map((key) => ({
      key,
      provider: 'openai',
      model: 'gpt-5.5',
      action: 'create',
    })),
  }
}

function createApplyResponse() {
  return {
    operation_id: 'operation-1',
    preview_id: 'preview-1',
    status: 'applied',
    atomic: true,
    applied_at: '2026-07-10T00:01:00Z',
    summary: {
      total: 2,
      creates: 2,
      updates_sync: 0,
      overwrites: 0,
      skips: 0,
      reviews: 0,
      conflicts: 0,
      failed: 0,
    },
    rows: SELECTED_KEYS.map((key, index) => ({
      key,
      provider: 'openai',
      model: 'gpt-5.5',
      action: 'create',
      status: 'created',
      resource_id: `price-${index + 1}`,
    })),
  }
}

describe('model price import Management API contract', () => {
  test('serializes wildcard base scopes and policy controls', () => {
    const input = createPreviewInput()
    input.policy.rowMultipliers[BASE_KEY] = 1.25
    input.matchOverrides.push({
      targetProvider: 'openai',
      targetModel: 'gpt-5.5',
      sourceProvider: 'openai',
      sourceModel: 'gpt-5.5',
    })

    const payload = toModelPriceImportPreviewPayload(input)

    expect(payload.targets[0]).toMatchObject({ service_tier: '*', min_input_tokens: 0 })
    expect(payload.policy.row_multipliers[BASE_KEY]).toBe(1.25)
    expect(payload.policy.aliases.length).toBeGreaterThan(0)
    expect(payload.match_overrides[0]).toEqual({
      target_provider: 'openai',
      target_model: 'gpt-5.5',
      source_provider: 'openai',
      source_model: 'gpt-5.5',
    })
  })

  test('sends only matches for the requested batch and restores them when switching back', () => {
    const copilot = { provider: 'copilot', model: 'shared-model' }
    const devin = { provider: 'devin', model: 'shared-model' }
    const swe = { provider: 'devin', model: 'devin/swe-2' }
    const matchOverrides = [copilot, devin].map(({ provider, model }) => ({
      targetProvider: provider,
      targetModel: model,
      sourceProvider: 'catalog',
      sourceModel: `${provider}-match`,
    }))
    const preview = (targets: ModelPriceImportPreviewInput['targets']) => {
      const input = createPreviewInput({ targets, matchOverrides })
      return toModelPriceImportPreviewPayload(input).match_overrides.map(
        (match) => match.source_model,
      )
    }

    expect(preview([copilot, devin])).toEqual(['copilot-match', 'devin-match'])
    expect(preview([devin, swe])).toEqual(['devin-match'])
    expect(preview([swe])).toEqual([])
    expect(preview([])).toEqual([])
    expect(preview([copilot])).toEqual(['copilot-match'])
    expect(preview([{ provider: ' Copilot ', model: ' shared-model ' }])).toEqual(['copilot-match'])
    expect(preview([{ provider: 'copilot', model: 'Shared-Model' }])).toEqual([])
  })

  test('validates returned rows against matches for the exact target model ID', () => {
    const input = createPreviewInput({
      matchOverrides: [
        {
          targetProvider: 'openai',
          targetModel: 'GPT-5.5',
          sourceProvider: 'another-catalog',
          sourceModel: 'another-model',
        },
      ],
    })
    const preview = normalizeModelPriceImportPreview(createPreviewResponse(), input)
    expect(preview.rows.map((row) => row.matchedModel)).toEqual(['gpt-5.5', 'gpt-5.5'])
  })

  test('accepts multiple context-band rows for one target', () => {
    const preview = normalizeModelPriceImportPreview(createPreviewResponse(), createPreviewInput())

    expect(preview.mode).toBe('server')
    expect(preview.summary).toMatchObject({ total: 2, creates: 2 })
    expect(preview.rows.map((row) => row.key)).toEqual(SELECTED_KEYS)
    expect(preview.rows.map((row) => row.minInputTokens)).toEqual([0, 272001])
    expect(preview.rows.map((row) => row.final?.cacheWrite)).toEqual([2.5, 5])
    expect(preview.rows[1].writeRule).toMatchObject({
      serviceTier: '*',
      minInputTokens: 272001,
    })
  })

  test('accepts legacy cache-write flags as ignored response metadata', () => {
    const response = createPreviewResponse()
    for (const row of response.preview.rows) {
      ;(row.official as Record<string, unknown>).cache_write_configured = true
      ;(row.final as Record<string, unknown>).cache_write_configured = true
      ;(row.write_rule as Record<string, unknown>).cache_write_price_configured = true
    }
    response.preview.rows[0].action = 'overwrite'
    response.preview.rows[0].existing_rule = {
      ...createExistingRule(),
      cache_write_price_configured: false,
    }
    response.preview.summary.creates = 1
    response.preview.summary.overwrites = 1

    const preview = normalizeModelPriceImportPreview(
      response,
      createPreviewInput({ overwriteMode: 'all' }),
    )

    expect(preview.rows.map((row) => row.final?.cacheWrite)).toEqual([2.5, 5])
    expect(preview.rows[0].writeRule).not.toHaveProperty('cacheWritePriceConfigured')
    expect(preview.rows[0].existing).not.toHaveProperty('cacheWritePriceConfigured')
  })

  test('rejects duplicate scopes and duplicate row keys', () => {
    const duplicateScope = createPreviewResponse()
    duplicateScope.preview.rows[1].min_input_tokens = 0
    duplicateScope.preview.rows[1].write_rule.min_input_tokens = 0
    expect(() => normalizeModelPriceImportPreview(duplicateScope, createPreviewInput())).toThrow(
      'duplicate rule scope',
    )

    const duplicateKey = createPreviewResponse()
    duplicateKey.preview.rows[1].row_key = BASE_KEY
    expect(() => normalizeModelPriceImportPreview(duplicateKey, createPreviewInput())).toThrow(
      'duplicate row key',
    )
  })

  test('rejects write and existing-rule scope corruption', () => {
    const wrongWriteScope = createPreviewResponse()
    wrongWriteScope.preview.rows[0].write_rule.min_input_tokens = 1
    expect(() => normalizeModelPriceImportPreview(wrongWriteScope, createPreviewInput())).toThrow(
      'write rule identity',
    )

    const overwriteResponse = createPreviewResponse()
    overwriteResponse.preview.rows[0].action = 'overwrite'
    overwriteResponse.preview.rows[0].existing_rule = createExistingRule()
    overwriteResponse.preview.summary.creates = 1
    overwriteResponse.preview.summary.overwrites = 1
    const overwriteInput = createPreviewInput({ overwriteMode: 'all' })
    expect(normalizeModelPriceImportPreview(overwriteResponse, overwriteInput).rows[0].action).toBe(
      'overwrite',
    )

    overwriteResponse.preview.rows[0].existing_rule.min_input_tokens = 1
    expect(() => normalizeModelPriceImportPreview(overwriteResponse, overwriteInput)).toThrow(
      'existing rule identity',
    )
  })

  test('rejects corrupted prices and provenance evidence', () => {
    const wrongPrice = createPreviewResponse()
    wrongPrice.preview.rows[0].final.input = 2.1
    expect(() => normalizeModelPriceImportPreview(wrongPrice, createPreviewInput())).toThrow(
      'final input does not match official price and multiplier',
    )

    const wrongSource = createPreviewResponse()
    wrongSource.preview.rows[0].write_rule.source = 'manual'
    expect(() => normalizeModelPriceImportPreview(wrongSource, createPreviewInput())).toThrow(
      'write source is not sync',
    )

    const wrongNote = createPreviewResponse()
    wrongNote.preview.rows[0].write_rule.note = 'Imported catalog price.'
    expect(() => normalizeModelPriceImportPreview(wrongNote, createPreviewInput())).toThrow(
      'provenance note does not identify the models.dev source',
    )
  })

  test('normalizes apply results for all selected context bands', () => {
    const result = normalizeModelPriceImportApplyResult(createApplyResponse(), createApplyInput())

    expect(result.status).toBe('applied')
    expect(result.summary).toMatchObject({ total: 2, creates: 2, failed: 0 })
    expect(result.rows.map((row) => row.key)).toEqual(SELECTED_KEYS)

    const wrongIdentity = createApplyResponse()
    wrongIdentity.rows[1].model = 'gpt-5.5-large'
    expect(() => normalizeModelPriceImportApplyResult(wrongIdentity, createApplyInput())).toThrow(
      'identity mismatch',
    )
  })

  test('validates operation polling identity and monotonic progress', () => {
    const progress = {
      operation_id: 'operation-1',
      preview_id: 'preview-1',
      status: 'running',
      atomic: true,
      progress: { completed: 1, total: 2, current_model: 'gpt-5.5' },
      poll_after_ms: 20,
    }

    expect(normalizeModelPriceImportOperationProgress(progress, createApplyInput())).toEqual({
      operationId: 'operation-1',
      progress: { completed: 1, total: 2, currentModel: 'gpt-5.5' },
      pollAfterMs: 20,
    })
    expect(() =>
      normalizeModelPriceImportOperationProgress(progress, createApplyInput(), 'operation-2'),
    ).toThrow('operation identity changed')
    expect(() =>
      normalizeModelPriceImportOperationProgress(progress, createApplyInput(), 'operation-1', 2),
    ).toThrow('completed count moved backwards')
  })

  test('keeps unsupported endpoint detection separate after an operation is accepted', () => {
    expect(classifyModelPriceImportErrorStatus(404, false)).toBe('unsupported')
    expect(classifyModelPriceImportErrorStatus(405, false)).toBe('unsupported')
    expect(classifyModelPriceImportErrorStatus(404, true)).toBe('server')
    expect(classifyModelPriceImportErrorStatus(405, true)).toBe('server')
  })

  test('identifies a catalog fetch failure by both HTTP status and Management API error code', () => {
    expect(classifyModelPriceImportErrorStatus(502, false, 'models_dev_fetch_failed')).toBe(
      'catalog_unavailable',
    )
    expect(classifyModelPriceImportErrorStatus(502)).toBe('server')
    expect(classifyModelPriceImportErrorStatus(500, false, 'billing_import_preview_failed')).toBe(
      'server',
    )
    expect(classifyModelPriceImportErrorStatus(422, false, 'models_dev_fetch_failed')).toBe(
      'invalid',
    )
  })
})

describe('model price import compatibility preview', () => {
  test('builds a complete wildcard base rule from a catalog response', () => {
    const catalog = parseModelsDevCatalog({
      openai: {
        models: {
          'gpt-5.5': {
            id: 'gpt-5.5',
            name: 'GPT-5.5',
            cost: { input: 2, output: 8, cache_read: 0.2 },
          },
        },
      },
    })
    const preview = createCompatibilityModelPriceImportPreview({
      catalog,
      targets: createPreviewInput().targets,
      existingPrices: [],
      policy: createDefaultImportPolicy(),
      overwriteMode: 'missing',
      matchOverrides: [],
      generatedAt: '2026-07-10T00:00:00Z',
    })

    expect(preview.mode).toBe('compatibility')
    expect(preview.atomic).toBe(false)
    expect(preview.summary).toMatchObject({ total: 1, creates: 1 })
    expect(preview.rows[0]).toMatchObject({
      key: BASE_KEY,
      serviceTier: '*',
      minInputTokens: 0,
      final: { input: 2, output: 8, cacheRead: 0.2 },
    })
  })
})

test('local catalog accepts all four exact sources, rejects mixed and stale provenance', () => {
  for (const source of ['models.dev', 'openrouter', 'litellm', 'auto'] as const) {
    const catalogJson = { models: { demo: { input: 1 } } }
    const input = createPreviewInput({ catalogJson, source })
    expect(toModelPriceImportPreviewPayload(input).catalog_json).toEqual(catalogJson)
    const response = createPreviewResponse()
    response.preview.source = source
    response.preview.source_url = 'inline://' + source
    expect(normalizeModelPriceImportPreview(response, input).source).toBe(source)
    expect(() =>
      normalizeModelPriceImportPreview(response, createPreviewInput({ source })),
    ).toThrow()
    for (const url of [
      'inline://other',
      'inline://' + source + '/path',
      'inline://' + source + ',https://models.dev/api.json',
      'https://models.dev/api.json',
    ]) {
      response.preview.source_url = url
      expect(() => normalizeModelPriceImportPreview(response, input)).toThrow()
    }
  }
})
test('catalog checks JSON shape and the UTF-8 size of the complete preview payload', async () => {
  for (const input of ['null', '{}', '[]', '{', '"data"'])
    expect(parseLocalCatalog(input)).toBeNull()
  expect(parseLocalCatalog('{"data":[]}')).toEqual({ data: [] })
  await expect(
    previewModelPriceImport(
      { baseUrl: 'https://test.invalid', managementKey: 'fixture' },
      createPreviewInput({ source: 'auto', catalogJson: { model: '价'.repeat(5592405) } }),
    ),
  ).rejects.toThrow('catalog_size')
})

test('online catalogs enforce the selected format and verify optional dimensions', () => {
  const response = createPreviewResponse()
  const urls = {
    'models.dev': 'https://models.dev/api.json',
    openrouter: 'https://openrouter.ai/api/v1/models',
    litellm:
      'https://raw.githubusercontent.com/BerriAI/litellm/main/model_prices_and_context_window.json',
  }
  for (const source of ['models.dev', 'openrouter', 'litellm', 'auto'] as const) {
    response.preview.source = source
    response.preview.source_url = source === 'auto' ? Object.values(urls).join(',') : urls[source]
    expect(normalizeModelPriceImportPreview(response, createPreviewInput({ source })).source).toBe(
      source,
    )
  }
  response.preview.source = 'openrouter'
  response.preview.source_url = urls['models.dev']
  const input = createPreviewInput({ source: 'openrouter' })
  expect(() => normalizeModelPriceImportPreview(response, input)).toThrow()
  response.preview.source_url = urls.openrouter
  const row = response.preview.rows[0]
  Object.assign(row.official, { image: 0 })
  Object.assign(row.final, { image: 10 })
  expect(() => normalizeModelPriceImportPreview(response, input)).toThrow('final image')
})

test('cache exclusion checks base and duration rates and protects expression pricing', () => {
  const input = createPreviewInput()
  expect(toModelPriceImportPreviewPayload(input).policy.include_cache_prices).toBeUndefined()
  input.policy.includeCachePrices = false
  expect(toModelPriceImportPreviewPayload(input).policy.include_cache_prices).toBe(false)
  const response = createPreviewResponse()
  expect(() => normalizeModelPriceImportPreview(response, input)).toThrow('cacheRead')
  for (const row of response.preview.rows) {
    Object.assign(row.official, {
      cache_write_30m: 1,
      cache_write_1h: 2,
      cache_write_12h: 3,
      reasoning: 4,
    })
    Object.assign(row.final, { cache_read: 0, cache_write: 0, reasoning: 4 })
  }
  expect(normalizeModelPriceImportPreview(response, input).rows[0].final?.reasoning).toBe(4)
  const row = response.preview.rows[0]
  Object.assign(row.final, { cache_write_30m: 1 })
  expect(() => normalizeModelPriceImportPreview(response, input)).toThrow('cacheWrite30m')
  Object.assign(row.official, { pricing_expr: 'cr * 1' })
  expect(() => normalizeModelPriceImportPreview(response, input)).toThrow('pricing expression')
})

test('preview messages distinguish unsupported routes, invalid catalogs, stale settings, validation and outages', () => {
  const error = (status: number | null, backend?: string) =>
    new ModelPriceImportError(
      'fixture',
      classifyModelPriceImportErrorStatus(status, false, backend),
      status,
    )
  expect(importErrorKey(error(404), true)).toBe('operationState.unsupported')
  expect(importErrorKey(error(422, 'invalid_import_catalog'), true)).toBe('localCatalog.format')
  expect(importErrorKey(error(502, 'models_dev_fetch_failed'), true)).toBe('localCatalog.format')
  expect(importErrorKey(error(403), true)).toBe('operationState.forbidden')
  expect(importErrorKey(error(412))).toBe('billingPage.prices.import.previewInvalid.stale')
  expect(importErrorKey(error(null))).toBe('localCatalog.network')
  expect(importErrorKey(error(500))).toBe('billingPage.prices.import.serverPreviewFailed')
  expect(importErrorKey(new ModelPriceImportError('fixture', 'invalid', null))).toBe(
    'localCatalog.rejected',
  )
})

test('apply distinguishes a missing preview, a missing route and a rejected request', () => {
  const failure = (status: number | null, code?: string, retry = false) =>
    modelPriceImportApplyFailure(
      new ModelPriceImportError(
        'fixture',
        classifyModelPriceImportErrorStatus(status, false, code),
        status,
      ),
      retry,
    )
  expect(failure(404, 'import_preview_not_found')).toEqual({
    action: 'refresh',
    messageKey: 'billingPage.prices.import.previewInvalid.missing',
  })
  expect(failure(404)).toEqual({ action: 'rejected', messageKey: 'operationState.unsupported' })
  for (const status of [401, 403]) {
    expect(failure(status)).toEqual({ action: 'rejected', messageKey: 'operationState.forbidden' })
    expect(failure(status, undefined, true).action).toBe('recover')
  }
  expect(failure(413)).toEqual({
    action: 'rejected',
    messageKey: 'billingPage.prices.import.applyTooLarge',
  })
  for (const status of [400, 422]) expect(failure(status).action).toBe('rejected')
  for (const status of [409, 410, 412]) expect(failure(status).action).toBe('refresh')
  for (const status of [null, 500, 502]) expect(failure(status).action).toBe('recover')
  expect(
    modelPriceImportApplyFailure(new ModelPriceImportError('invalid result', 'invalid', null))
      .action,
  ).toBe('recover')
})

test('a failed status read after acceptance never discards the apply recovery key', async () => {
  const adapter = axios.defaults.adapter
  const calls: string[] = []
  try {
    axios.defaults.adapter = async (config) => {
      calls.push(config.url!)
      const response = { config, headers: {}, statusText: 'fixture' }
      if (config.method === 'post') {
        return {
          ...response,
          status: 202,
          data: {
            operation_id: 'op',
            preview_id: 'preview-1',
            status: 'pending',
            atomic: true,
            progress: { completed: 0, total: 2 },
            poll_after_ms: 10,
          },
        }
      }
      throw new AxiosError('Denied', undefined, config, undefined, {
        ...response,
        status: 403,
        data: { error: 'forbidden' },
      })
    }
    const failure = await applyModelPriceImport(
      { baseUrl: 'https://test.invalid', managementKey: 'fixture' },
      createApplyInput(),
    ).catch((error) => modelPriceImportApplyFailure(error))
    expect(calls).toEqual([
      '/billing/model-prices/import/apply',
      '/billing/model-prices/import/operations/op',
    ])
    expect(failure).toEqual({
      action: 'recover',
      messageKey: 'billingPage.prices.import.recovery.pollFailed',
    })
  } finally {
    axios.defaults.adapter = adapter
  }
})
