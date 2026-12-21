export const priceDimensions = {
  cacheWrite30m: 'cache_write_30m_price_per_million',
  cacheWrite1h: 'cache_write_1h_price_per_million',
  cacheWrite12h: 'cache_write_12h_price_per_million',
  reasoning: 'reasoning_price_per_million',
  imageInput: 'image_input_price_per_million',
  imageOutput: 'image_output_price_per_million',
  audioInput: 'audio_input_price_per_million',
  audioOutput: 'audio_output_price_per_million',
  webSearch: 'web_search_price_per_call',
  image: 'image_price_per_image',
} as const
export type PriceDimension = keyof typeof priceDimensions
export const dimensionKeys = Object.keys(priceDimensions) as PriceDimension[]
export type AdvancedPrices = Partial<Record<PriceDimension, number | null>> & {
  pricingExpr?: string
  efforts?: Record<string, number>
}

export function readAdvancedPrices(record: Record<string, unknown>) {
  const advanced: AdvancedPrices = {}
  for (const key of dimensionKeys) {
    const value = record[priceDimensions[key]]
    if (value === null || (typeof value === 'number' && Number.isFinite(value)))
      advanced[key] = value
  }
  if (typeof record.pricing_expr === 'string' || record.pricing_expr === null)
    advanced.pricingExpr = record.pricing_expr ?? ''
  const efforts = record.reasoning_effort_multipliers
  if (efforts === null) advanced.efforts = {}
  else if (
    efforts &&
    typeof efforts === 'object' &&
    !Array.isArray(efforts) &&
    Object.values(efforts).every((v) => typeof v === 'number' && Number.isFinite(v))
  )
    advanced.efforts = efforts as Record<string, number>
  return advanced
}

export function advancedPayload(value?: AdvancedPrices) {
  const payload: Record<string, unknown> = {}
  if (!value) return payload
  for (const key of dimensionKeys)
    if (value[key] !== undefined) payload[priceDimensions[key]] = value[key]
  if (value.pricingExpr !== undefined) payload.pricing_expr = value.pricingExpr
  if (value.efforts !== undefined) payload.reasoning_effort_multipliers = value.efforts
  return payload
}
export function samePriceField(a: unknown, b: unknown) {
  if (a === b) return true
  if (!a || !b || typeof a !== 'object' || typeof b !== 'object') return false
  return (
    Object.keys(a).length === Object.keys(b).length &&
    Object.entries(a).every(
      ([key, val]) => Object.hasOwn(b, key) && val === (b as Record<string, unknown>)[key],
    )
  )
}
export function checkAdvancedResult(
  row: Record<string, unknown>,
  payload: Record<string, unknown>,
) {
  const returned = advancedPayload(readAdvancedPrices(row))
  for (const key of [
    ...Object.values(priceDimensions),
    'pricing_expr',
    'reasoning_effort_multipliers',
  ]) {
    if (Object.hasOwn(payload, key) && !samePriceField(payload[key], returned[key]))
      throw new Error('price_fields_unconfirmed')
  }
}
