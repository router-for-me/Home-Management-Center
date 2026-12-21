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

function list(value: unknown) {
  return value == null ? [] : requiredArray(value)
}
export async function fetchQuotaProviders(session: ManagementSessionInput, signal: AbortSignal) {
  const { data } = await createManagementClient(session).get<unknown>(
    '/credentials/quota/providers',
    { signal },
  )
  return requiredArray(requireObject(data).providers).map((entry) => {
    const p = requireObject(entry)
    return {
      plugin: optionalText(p.plugin_id),
      provider: requiredText(p.provider),
      name: optionalText(p.display_name),
      supported: list(p.supported_providers).map(requiredText),
      reset: p.supports_reset === true,
    }
  })
}
type QuotaTarget = { index: string; provider: string; plugin: string | null; direct: boolean }
function pluginPath(plugin: string) {
  if (!plugin.trim() || plugin === '.' || plugin === '..') throw new Error('invalid_plugin')
  return '/plugins/' + encodeURIComponent(plugin) + '/quota'
}
export function parseQuotaResult(data: unknown, status: number) {
  const row = requireObject(data)
  if (status === 202) {
    const accepted = optionalNumber(row.accepted)
    if (accepted === null || !Number.isSafeInteger(accepted) || accepted < 0)
      throw new Error('invalid_management_response')
    return {
      kind: 'queued' as const,
      accepted,
      running: requiredBoolean(row.running),
      id: requiredText(row.credential_id),
    }
  }
  if (status !== 200) throw new Error('invalid_management_response')
  const sub = row.subscription ? requireObject(row.subscription) : {}
  return {
    kind: 'instant' as const,
    plan: [optionalText(sub.plan), optionalText(sub.tierName), optionalText(sub.tierId)]
      .filter(Boolean)
      .join(' · '),
    summary: list(row.summary).map((item) => {
      const metric = requireObject(item)
      return {
        label: optionalText(metric.label) ?? requiredText(metric.key),
        value: optionalNumber(metric.value),
        unit: optionalText(metric.currency) ?? optionalText(metric.unit),
      }
    }),
    windows: list(row.groups).flatMap((entry) => {
      const group = requireObject(entry)
      return list(group.buckets).map((item) => {
        const bucket = requireObject(item)
        return {
          label: [
            optionalText(group.displayName),
            optionalText(bucket.window),
            optionalText(bucket.description),
          ]
            .filter(Boolean)
            .join(' · '),
          remaining: optionalNumber(bucket.remainingFraction),
          reset: optionalText(bucket.resetTime),
        }
      })
    }),
  }
}
export async function queryPluginQuota(
  session: ManagementSessionInput,
  target: QuotaTarget,
  signal: AbortSignal,
) {
  const client = createManagementClient(session)
  const selector = { auth_index: requiredText(target.index) }
  const response = target.direct
    ? await client.post<unknown>(pluginPath(requiredText(target.plugin)), selector, { signal })
    : await client.post<unknown>(
        '/credentials/quota/fetch',
        { ...selector, provider: target.provider, plugin_id: target.plugin ?? undefined },
        { signal },
      )
  if (target.direct && response.status !== 200) throw new Error('invalid_management_response')
  return parseQuotaResult(response.data, response.status)
}
export async function resetPluginQuota(session: ManagementSessionInput, target: QuotaTarget) {
  const client = createManagementClient(session)
  const auth_index = requiredText(target.index)
  const plugin_id = requiredText(target.plugin)
  const { data } = target.direct
    ? await client.delete<unknown>(pluginPath(plugin_id), { params: { auth_index } })
    : await client.post<unknown>('/credentials/quota/reset', {
        auth_index,
        plugin_id,
        provider: target.provider,
      })
  if (requireObject(data).status !== 'ok') throw new Error('invalid_management_response')
}
