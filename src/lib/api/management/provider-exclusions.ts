type ConfigRecord = Record<string, unknown>

export function readProviderKeyExclusions(group: ConfigRecord, key?: ConfigRecord): string[] {
  const rules = key?.['excluded-models'] ?? group['excluded-models']
  return Array.isArray(rules)
    ? rules.filter((rule): rule is string => typeof rule === 'string')
    : []
}

export function isAllModelsRule(rule: string) {
  return rule.trim() === '*'
}
