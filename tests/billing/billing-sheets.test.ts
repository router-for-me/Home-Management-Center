import { expect, test } from 'bun:test'
import { spawnSync } from 'node:child_process'
import { fileURLToPath } from 'node:url'

const fixture = fileURLToPath(new URL('../fixtures/billing-sheets.tsx', import.meta.url))
for (const scenario of [
  'cache-preference',
  'stale-preview',
  'apply-recovery',
  'charge-snapshot',
  'charge-metering',
]) {
  test(`billing sheets: ${scenario}`, () => {
    const result = spawnSync(process.execPath, [fixture, scenario], {
      encoding: 'utf8',
      timeout: 10_000,
    })
    expect(result.error, result.stderr).toBeUndefined()
    expect(result.status, result.stdout + result.stderr).toBe(0)
  })
}
