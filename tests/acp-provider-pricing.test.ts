import { describe, expect, test } from 'bun:test'

import { normalizeBillingRouteSearch } from '@/features/billing/billing-model'
import { enabledAcpPluginIds, groupAcpProviderModels } from '@/lib/api/management/acp-providers'
import { normalizeModelsSnapshotResponse } from '@/lib/api/management/models'
import { isTargetPriceRule, modelPriceCoverage } from '@/lib/billing/model-price-coverage'

const target = { provider: 'Sample', model: 'team/Shared' }
const publicId = 'acp/team/Shared'
const published = { id: publicId, providers: ['Sample'], billing_models: [target] }

describe('ACP provider catalog', () => {
  test('respects Home route provenance even when the public ID and billing pair are identical', () => {
    const snapshot = (route_source: string) =>
      normalizeModelsSnapshotResponse({ models: [{ ...published, route_source }] }, 'available')
        .resources
    expect(groupAcpProviderModels([], snapshot('acp'))).toEqual([
      { id: 'Sample', models: [{ publicId, ...target }] },
    ])
    expect(groupAcpProviderModels(['Sample'], snapshot('credential'))).toEqual([])
    expect(groupAcpProviderModels(['Sample'], snapshot('unknown'))).toEqual([])
  })

  test('uses the pinned installation and global and per-plugin switches', () => {
    const entry = { enabled: true, store: { id: 'Sample', version: '1.0', tags: [' AcP '] } }
    const configs = {
      Sample: entry,
      implicitManifestId: { ...entry, store: { version: '1.0', tags: ['ACP'] } },
      disabled: { ...entry, enabled: false },
      unpinned: { enabled: true },
      wrongId: entry,
      ordinary: { enabled: true, store: { id: 'ordinary', version: '1.0', tags: ['Provider'] } },
    }
    expect(enabledAcpPluginIds({ enabled: true, configs })).toEqual([
      'Sample',
      'implicitManifestId',
    ])
    expect(enabledAcpPluginIds({ enabled: false, configs })).toEqual([])
  })

  test('groups only published routes with an explicit plugin billing identity before any usage', () => {
    const { resources } = normalizeModelsSnapshotResponse(
      {
        models: [
          published,
          published,
          { ...published, id: 'public-alias' },
          { ...published, id: 'acp/not-the-registered-id' },
          { ...published, billing_models: [] },
          { id: publicId, providers: ['Sample'] },
          { ...published, billing_models: [{ ...target, provider: 'credential' }] },
          { ...published, billing_models: [target, { ...target, provider: 'another' }] },
        ],
      },
      'available',
    )
    const staticModels = normalizeModelsSnapshotResponse(
      { models: [published] },
      'static',
    ).resources
    expect(
      groupAcpProviderModels(['Sample', 'no-published-models'], [...resources, ...staticModels]),
    ).toEqual([{ id: 'Sample', models: [{ publicId, ...target }] }])
    expect(groupAcpProviderModels([], resources)).toEqual([])
  })
})

describe('ACP pricing rules', () => {
  const rule = (provider: string, model: string, enabled = true) => ({ provider, model, enabled })

  test('separates direct rules from shared rules and disabled rules across scopes', () => {
    const direct = rule('sample', 'TEAM/shared')
    expect(isTargetPriceRule(direct, target)).toBe(true)
    expect(modelPriceCoverage([rule('*', '*'), direct], target, publicId)).toBe('direct')
    expect(modelPriceCoverage([rule('sample', target.model, false)], target, publicId)).toBe(
      'disabled',
    )
    expect(
      modelPriceCoverage(
        [rule('sample', target.model, false), rule('*', 'TEAM/*')],
        target,
        publicId,
      ),
    ).toBe('inherited')
    expect(
      modelPriceCoverage([rule('other', target.model), rule('sample', 'team/s')], target, publicId),
    ).toBe('none')
    for (const inherited of [
      rule('*', target.model),
      rule('Sample', publicId),
      rule('sample', 'shared'),
    ]) {
      expect(modelPriceCoverage([inherited], target, publicId)).toBe('inherited')
      expect(isTargetPriceRule(inherited, target)).toBe(false)
    }
    expect(modelPriceCoverage([], target, publicId)).toBe('none')
  })

  test('preserves the complete billing pair when opening the editor', () => {
    expect(
      normalizeBillingRouteSearch({ priceProvider: target.provider, priceModel: target.model }),
    ).toEqual({
      priceProvider: 'Sample',
      priceModel: 'team/Shared',
    })
    expect(normalizeBillingRouteSearch({ priceProvider: 'Sample', priceModel: [] })).toEqual({})
    expect(normalizeBillingRouteSearch({ priceModel: publicId })).toEqual({})
  })
})
