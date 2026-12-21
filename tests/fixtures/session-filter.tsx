import { Window } from 'happy-dom'
import assert from 'node:assert/strict'

// Initialize the DOM before React/Radix feature detection, isolated from other tests.
const browser = new Window({ url: 'http://forms.test' })
for (const key of [
  'window',
  'document',
  'navigator',
  'HTMLElement',
  'Element',
  'Node',
  'MutationObserver',
  'ResizeObserver',
  'CustomEvent',
  'Event',
  'DocumentFragment',
  'HTMLInputElement',
  'HTMLTextAreaElement',
  'NodeFilter',
  'HTMLButtonElement',
  'KeyboardEvent',
  'MouseEvent',
]) {
  Object.defineProperty(globalThis, key, {
    configurable: true,
    writable: true,
    value: key === 'window' ? browser : (browser as any)[key],
  })
}
Object.assign(globalThis, {
  IS_REACT_ACT_ENVIRONMENT: true,
  getComputedStyle: browser.getComputedStyle.bind(browser),
  requestAnimationFrame: browser.requestAnimationFrame.bind(browser),
  cancelAnimationFrame: browser.cancelAnimationFrame.bind(browser),
})
const React = await import('react')
const { createRoot } = await import('react-dom/client')
const { createInstance } = await import('i18next')
const { I18nextProvider, initReactI18next } = await import('react-i18next')
const { en } = await import('../../src/lib/i18n/locales/en')
const { RouterContextProvider, createMemoryHistory, createRootRoute, createRouter } =
  await import('@tanstack/react-router')
const { SessionFilter } = await import('../../src/features/usage-observability/session-controls')
const { act, useState } = React
const router = createRouter({
  routeTree: createRootRoute(),
  history: createMemoryHistory({ initialEntries: ['/'] }),
})
const navigations: unknown[] = []
router.navigate = async ({ to, params, search }) => {
  navigations.push({ to, params, search })
}
const i18n = createInstance()
await i18n.use(initReactI18next).init({
  resources: { en },
  lng: 'en',
  defaultNS: 'common',
  react: { useSuspense: false },
})
const container = document.createElement('div')
document.body.append(container)
const root = createRoot(container)
const changes: unknown[] = []
function Harness() {
  const [scope, setScope] = useState({})
  return (
    <SessionFilter
      scope={scope}
      disabled={false}
      onChange={(next) => {
        changes.push(next)
        setScope(next)
      }}
    />
  )
}

await act(async () =>
  root.render(
    <I18nextProvider i18n={i18n}>
      <RouterContextProvider router={router}>
        <Harness />
      </RouterContextProvider>
    </I18nextProvider>,
  ),
)
const labels = en.common.sessions
const input = container.querySelector('input')!
const tree = [...container.querySelectorAll('button')].find(
  (node) => node.textContent === labels.open,
)!
const enter = (node: Element) =>
  act(async () => {
    node.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true }))
  })
async function edit(value: string) {
  await act(async () => {
    input.focus()
    Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value')!.set!.call(input, value)
    input.dispatchEvent(new Event('input', { bubbles: true }))
  })
}
async function select(label: string) {
  await enter(container.querySelector('[role="combobox"]')!)
  const item = [...document.querySelectorAll('[role="option"]')].find(
    (el) => el.textContent === label,
  )
  assert.ok(item)
  await enter(item)
}
const settle = () =>
  act(async () => {
    await Bun.sleep(350)
  })
try {
  assert.equal(tree.disabled, true)
  await edit('00')
  await edit('000123')
  assert.deepEqual(changes, [])
  await settle()
  assert.deepEqual(changes, [{ sessionId: '000123' }])
  assert.equal(document.activeElement, input)
  await edit('task-42')
  await select(labels.parentSessionId)
  assert.deepEqual(changes.slice(1), [{ parentSessionId: 'task-42' }])
  await settle()
  assert.equal(changes.length, 2)
  await edit(' task-43 ')
  await enter(input)
  assert.deepEqual(changes.at(-1), { parentSessionId: 'task-43' })
  await edit('pending')
  await act(async () =>
    container.querySelector<HTMLButtonElement>('[aria-label="' + labels.clear + '"]')!.click(),
  )
  assert.equal(input.value, '')
  assert.equal(document.activeElement, input)
  await settle()
  assert.deepEqual(changes.slice(2), [{ parentSessionId: 'task-43' }, {}])

  await select(labels.rootSessionId)
  await edit('flow-081')
  await act(async () => tree.click())
  await settle()
  assert.equal(changes.length, 4)
  await select(labels.request)
  assert.equal(input.value, '')
  await edit('req-abc')
  await settle()
  await enter(input)
  assert.equal(changes.length, 4)
  assert.deepEqual(navigations, [
    { to: '/admin/sessions/$sessionId', params: { sessionId: 'flow-081' }, search: { by: 'root' } },
    {
      to: '/admin/sessions/$sessionId',
      params: { sessionId: 'req-abc' },
      search: { by: 'request' },
    },
  ])
} finally {
  await act(async () => root.unmount())
  await browser.happyDOM.close()
}
