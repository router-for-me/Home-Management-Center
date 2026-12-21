import { StrictMode, act } from 'react'

import { expect, spyOn, test } from 'bun:test'
import { Window } from 'happy-dom'
import { createRoot } from 'react-dom/client'

import {
  BridgeAppProviders,
  ManagementAppProviders,
  UserAppProviders,
} from '../src/app/providers/app-providers'
import * as managementProbe from '../src/lib/api/management/probe'
import { useCapabilityStore } from '../src/stores/capability-store'
import { useSessionStore } from '../src/stores/session-store'

test.each([
  {
    path: '/management.html#/admin/plugins',
    Providers: ManagementAppProviders,
    shouldRestore: true,
  },
  { path: '/management.html#/admin/quota', Providers: ManagementAppProviders, shouldRestore: true },
  { path: '/index.html', Providers: BridgeAppProviders, shouldRestore: true },
  { path: '/user.html#/user/login', Providers: UserAppProviders, shouldRestore: false },
])(
  'restores a saved management session according to the entry at $path',
  async ({ path, Providers, shouldRestore }) => {
    const browser = new Window({ url: new URL(path, 'http://hmc.test').href })
    const globals = {
      window: browser,
      document: browser.document,
      IS_REACT_ACT_ENVIRONMENT: true,
    }
    const previous = Object.fromEntries(
      Object.keys(globals).map((key) => [key, Object.getOwnPropertyDescriptor(globalThis, key)]),
    )
    for (const [key, value] of Object.entries(globals)) {
      Object.defineProperty(globalThis, key, { configurable: true, writable: true, value })
    }
    const session = useSessionStore.getState()
    const capabilities = useCapabilityStore.getState()
    const probe = spyOn(managementProbe, 'probeManagementRuntime').mockResolvedValue({
      capabilities: capabilities.capabilities,
      sessionTreeDeclaration: 'absent',
      runtimeMode: 'home-standalone',
      serverInfo: {},
      probedAt: new Date().toISOString(),
    })
    const root = createRoot(browser.document.createElement('div') as unknown as HTMLElement)
    try {
      useSessionStore.getState().setChecking({
        baseUrl: 'http://home.test/v8/management',
        managementKey: 'fixture',
        rememberConnection: true,
      })
      useCapabilityStore.getState().reset()
      await act(async () => {
        root.render(
          <StrictMode>
            <Providers>{null}</Providers>
          </StrictMode>,
        )
      })
      expect(probe).toHaveBeenCalledTimes(shouldRestore ? 1 : 0)
      expect(useSessionStore.getState().status).toBe(shouldRestore ? 'connected' : 'checking')
    } finally {
      await act(async () => root.unmount())
      probe.mockRestore()
      useSessionStore.setState(session, true)
      useCapabilityStore.setState(capabilities, true)
      for (const [key, descriptor] of Object.entries(previous)) {
        if (descriptor) Object.defineProperty(globalThis, key, descriptor)
        else Reflect.deleteProperty(globalThis, key)
      }
      await browser.happyDOM.close()
    }
  },
)
