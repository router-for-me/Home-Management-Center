import axios from 'axios'
import { afterEach, expect, test } from 'bun:test'

import { ConfigEditConflict } from '../src/lib/api/management/config-edit'
import { fetchProviderSnapshot, updateProviderStatus } from '../src/lib/api/management/providers'

type Key = { id: string; 'excluded-models'?: string[] | null; weight?: number }
type Group = { 'excluded-models'?: string[]; keys: Key[] }

const session = { baseUrl: 'http://provider.test', managementKey: 'fixture' }
const originalAdapter = axios.defaults.adapter
afterEach(() => {
  axios.defaults.adapter = originalAdapter
})

function serveGemini(groups: Group[]) {
  const state = { groups, writes: 0 }
  axios.defaults.adapter = async (config) => {
    const path = config.url
    let data: unknown = []
    if (path === '/config/api-keys/gemini' && config.method === 'put') {
      state.groups = JSON.parse(config.data)
      state.writes++
      data = { status: 'ok' }
    } else if (config.method !== 'get') {
      throw new Error(`Unexpected ${config.method} ${path}`)
    } else if (path === '/config/api-keys/gemini') {
      data = structuredClone(state.groups)
    }
    return { config, data, status: 200, statusText: 'OK', headers: {} }
  }
  const resources = async () => {
    const snapshot = await fetchProviderSnapshot(session, 'home-cluster')
    return snapshot.groups.find((group) => group.id === 'gemini')!.resources
  }
  return { state, resources }
}

test('disabling a Gemini key preserves fresh rules, sibling keys and their inherited defaults', async () => {
  const { state, resources } = serveGemini([
    { 'excluded-models': ['hidden-*'], keys: [{ id: 'selected' }, { id: 'sibling' }] },
  ])
  const [selected] = await resources()
  const latest = {
    'excluded-models': ['hidden-*', '*preview'],
    keys: [
      { id: 'sibling', weight: 5 },
      { id: 'selected', weight: 2 },
    ],
  }
  state.groups = [{ keys: [{ id: 'new-group' }] }, latest]

  await updateProviderStatus(session, selected, true)
  expect(state.groups).toEqual([
    { keys: [{ id: 'new-group' }] },
    {
      ...latest,
      keys: [
        latest.keys[0],
        { ...latest.keys[1], 'excluded-models': ['hidden-*', '*preview', '*'] },
      ],
    },
  ])
  const reloaded = await resources()
  expect(reloaded.map((resource) => resource.disabled)).toEqual([false, false, true])
  await updateProviderStatus(session, selected, true)
  expect(state.writes).toBe(1)
  await updateProviderStatus(session, reloaded[2], false)
  expect(state.groups[1]).toEqual(latest)
  expect((await resources())[2].disabled).toBe(false)
})

test('enabling an inherited wildcard writes an explicit empty override only for the selected key', async () => {
  const { state, resources } = serveGemini([
    {
      'excluded-models': ['*'],
      keys: [{ id: 'disabled', 'excluded-models': null }, { id: 'peer' }],
    },
  ])
  const [selected] = await resources()
  await updateProviderStatus(session, selected, false)
  expect(state.groups[0]).toEqual({
    'excluded-models': ['*'],
    keys: [{ id: 'disabled', 'excluded-models': [] }, { id: 'peer' }],
  })
  expect((await resources()).map((resource) => resource.disabled)).toEqual([false, true])
})

test('enabling removes all standalone wildcards and retains key-specific exclusions', async () => {
  const { state, resources } = serveGemini([
    {
      'excluded-models': ['shared'],
      keys: [{ id: 'key', 'excluded-models': ['custom-*', ' * ', '*'] }],
    },
  ])
  await updateProviderStatus(session, (await resources())[0], false)
  expect(state.groups[0].keys[0]['excluded-models']).toEqual(['custom-*'])
})

test('a removed or ambiguous key cannot change another credential', async () => {
  const { state, resources } = serveGemini([{ keys: [{ id: 'selected' }] }])
  const [selected] = await resources()
  for (const keys of [[{ id: 'replacement' }], [{ id: 'selected' }, { id: 'selected' }]]) {
    state.groups = [{ keys }]
    await expect(updateProviderStatus(session, selected, true)).rejects.toBeInstanceOf(
      ConfigEditConflict,
    )
  }
  expect(state.writes).toBe(0)
})
