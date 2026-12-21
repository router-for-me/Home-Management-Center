import {
  RouterContextProvider,
  createMemoryHistory,
  createRootRoute,
  createRouter,
} from '@tanstack/react-router'

import { beforeAll, expect, test } from 'bun:test'
import { createInstance } from 'i18next'
import { spawnSync } from 'node:child_process'
import { fileURLToPath } from 'node:url'
import { renderToStaticMarkup } from 'react-dom/server'
import { I18nextProvider, initReactI18next } from 'react-i18next'

import { RecordTableHeader } from '@/features/observability/observability-components'
import { RequestEventsFiltersToolbar } from '@/features/request-events/request-events-page'
import { SessionFilter } from '@/features/usage-observability/session-controls'
import { defaultRequestEventFilters } from '@/lib/api/management/request-events'
import { type SessionScope, sessionFields } from '@/lib/api/management/session-filters'
import { en } from '@/lib/i18n/locales/en'

const i18n = createInstance()
const router = createRouter({
  routeTree: createRootRoute(),
  history: createMemoryHistory({ initialEntries: ['/'] }),
})

beforeAll(async () => {
  await i18n.use(initReactI18next).init({
    resources: { en },
    lng: 'en',
    defaultNS: 'common',
    react: { useSuspense: false },
  })
})

function toolbar(scope: SessionScope) {
  return renderToStaticMarkup(
    <I18nextProvider i18n={i18n}>
      <RouterContextProvider router={router}>
        <RecordTableHeader
          title="Records"
          sessionFilter={<SessionFilter scope={scope} disabled={false} onChange={() => {}} />}
        />
        <RequestEventsFiltersToolbar
          filters={{ ...defaultRequestEventFilters, requestId: 'req-12345678', ...scope }}
          options={null}
          disabled={false}
          onChange={() => {}}
        />
      </RouterContextProvider>
    </I18nextProvider>,
  )
}

test('session lookup is visible before request filters with advanced filters closed', () => {
  const html = toolbar({})
  expect(html).toContain('value="req-12345678"')
  expect(html).toContain(`role="group" aria-label="${en.common.sessions.lookup}"`)
  expect(html).toContain(en.common.sessions.open)
  expect(html).toContain(en.common.sessions.idPlaceholder)
  expect(html.indexOf(en.common.sessions.open)).toBeLessThan(html.indexOf('value="req-12345678"'))
  expect(html).not.toContain('type="submit"')
  expect(html).not.toContain('aria-expanded="true"')
})

test('a scoped link leaves advanced filters closed and uncounted alongside request search', () => {
  for (const field of sessionFields) {
    const html = toolbar({ [field]: '000123' })
    expect(html).toContain('value="req-12345678"')
    expect(html).toContain('value="000123"')
    expect(html).toContain(`aria-label="${en.common.sessions[field]}"`)
    expect(html).toContain(`aria-label="${en.common.sessions.clear}"`)
    expect(html).toContain(en.common.sessions.open)
    expect(html).not.toContain('aria-expanded="true"')
    expect(html).not.toMatch(/Advanced filters<span[^>]*>1<\/span>/)
  }
})

test('session input debounces, transfers drafts, clears and opens trees without stale filters', () => {
  const fixture = fileURLToPath(new URL('./fixtures/session-filter.tsx', import.meta.url))
  const result = spawnSync(process.execPath, [fixture], { encoding: 'utf8', timeout: 10_000 })
  expect(result.error, result.stderr).toBeUndefined()
  expect(result.status, result.stdout + result.stderr).toBe(0)
})
