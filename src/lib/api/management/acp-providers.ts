import { createManagementClient, isMissingConfigPath } from '@/lib/api/management/client'
import {
  type BillingModelTarget,
  type ModelResource,
  fetchModelsSnapshot,
} from '@/lib/api/management/models'
import type { ManagementSessionInput } from '@/lib/api/management/types'

export type AcpProviderModel = BillingModelTarget & { publicId: string }
export type AcpProviderGroup = { id: string; models: AcpProviderModel[] }

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

export function enabledAcpPluginIds(config: unknown): string[] {
  if (!isRecord(config) || config.enabled !== true || !isRecord(config.configs)) return []
  return Object.entries(config.configs).flatMap(([id, entry]) => {
    if (!isRecord(entry) || entry.enabled !== true || !isRecord(entry.store)) return []
    const { id: manifestId, tags, version } = entry.store
    return (!manifestId || manifestId === id) &&
      typeof version === 'string' &&
      version.trim() &&
      Array.isArray(tags) &&
      tags.some((tag) => typeof tag === 'string' && tag.trim().toLowerCase() === 'acp')
      ? [id]
      : []
  })
}

export function groupAcpProviderModels(
  pluginIds: string[],
  resources: ModelResource[],
): AcpProviderGroup[] {
  const groups = new Map<string, Map<string, AcpProviderModel>>()
  const installed = new Set(pluginIds)
  for (const { id, scope, routeSource, billingModels } of resources) {
    if (scope !== 'available' || billingModels?.length !== 1) continue
    const target = billingModels[0]
    if (routeSource !== null) {
      if (routeSource !== 'acp') continue
    } else if (!installed.has(target.provider) || id !== `acp/${target.model}`) {
      // Older Home versions omit provenance. A prefix alone can be a credential alias.
      continue
    }
    const models = groups.get(target.provider) ?? new Map<string, AcpProviderModel>()
    models.set(id, { publicId: id, ...target })
    groups.set(target.provider, models)
  }
  return Array.from(groups, ([id, models]) => ({
    id,
    models: [...models.values()].sort((a, b) => a.publicId.localeCompare(b.publicId)),
  })).sort((a, b) => a.id.localeCompare(b.id))
}

export async function fetchAcpProviderCatalog(session: ManagementSessionInput) {
  const catalog = await fetchModelsSnapshot(session, { scope: 'available' })
  const published = groupAcpProviderModels([], catalog.resources)
  if (published.length) return { hasEnabledPlugins: true, groups: published }

  // Pinned manifests identify legacy publishers and tell us to keep checking
  // when a newly enabled plugin's catalog has not finished loading.
  const client = createManagementClient(session)
  let pluginIds: string[]
  try {
    const response = await client.get<unknown>('/config/plugins')
    pluginIds = enabledAcpPluginIds(response.data)
  } catch (error) {
    if (!isMissingConfigPath(error)) throw error
    pluginIds = []
  }
  if (pluginIds.length === 0) return { hasEnabledPlugins: false, groups: [] }
  return { hasEnabledPlugins: true, groups: groupAcpProviderModels(pluginIds, catalog.resources) }
}
