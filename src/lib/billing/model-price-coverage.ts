import type { ModelPrice } from '@/lib/api/management/billing-types'
import type { BillingModelTarget } from '@/lib/api/management/models'

type PriceIdentity = Pick<ModelPrice, 'provider' | 'model'>

export function isTargetPriceRule(rule: PriceIdentity, target: BillingModelTarget) {
  return (
    rule.provider.toLowerCase() === target.provider.toLowerCase() &&
    rule.model.toLowerCase() === target.model.toLowerCase()
  )
}

export function modelPriceCoverage(
  rules: Pick<ModelPrice, 'provider' | 'model' | 'enabled'>[],
  target: BillingModelTarget,
  publicId: string,
) {
  const provider = target.provider.toLowerCase()
  const model = target.model.toLowerCase()
  const names = [model, publicId.toLowerCase()]
  // Home also considers the model after its first channel prefix.
  const slash = model.indexOf('/')
  if (slash > 0 && slash < model.length - 1) names.push(model.slice(slash + 1))
  let disabled = false
  let inherited = false
  for (const rule of rules) {
    const ruleProvider = rule.provider.toLowerCase()
    if (ruleProvider !== provider && ruleProvider !== '*') continue
    const pattern = rule.model.toLowerCase()
    if (
      !names.some((name) =>
        pattern.endsWith('*') ? name.startsWith(pattern.slice(0, -1)) : name === pattern,
      )
    )
      continue
    if (!rule.enabled) disabled = true
    else if (isTargetPriceRule(rule, target)) return 'direct'
    else inherited = true
  }
  return inherited ? 'inherited' : disabled ? 'disabled' : 'none'
}
