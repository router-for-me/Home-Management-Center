import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'

import { useManagementSession } from '@/features/observability/use-management-session'
import { toManagementApiError } from '@/lib/api/management/client'
import {
  type ProxyPoolInput,
  type ProxyPoolItem,
  type ProxyPoolSettings,
  type ProxyTarget,
  createProxyPool,
  deleteProxyPool,
  fetchCredentialProxy,
  fetchProxyPools,
  importProxies,
  patchProxies,
  setProxyAssignment,
  testProxies,
  testProxyPool,
  updateProxyPool,
} from '@/lib/api/management/proxy-pools'

function useProxyPools(enabled: boolean) {
  const { session, connectedAt, connected } = useManagementSession()
  return useQuery({
    queryKey: ['proxy-pools', session.baseUrl, connectedAt],
    enabled: enabled && connected && Boolean(session.managementKey),
    queryFn: () => fetchProxyPools(session),
    retry: false,
  })
}

export type ProxyPoolChange = { resource: ProxyPoolItem; action: 'enable' | 'disable' | 'delete' }

export function useProxyPoolsWorkbench(enabled: boolean) {
  const queryClient = useQueryClient()
  const { session } = useManagementSession()
  const query = useProxyPools(enabled)

  const invalidate = () =>
    Promise.all(
      [
        'proxy-pools',
        'management-users',
        'management-user-detail',
        'management-credentials',
        'credential-proxy',
      ].map((key) => queryClient.invalidateQueries({ queryKey: [key, session.baseUrl] })),
    )
  const save = useMutation({
    mutationFn: ({ resource, input }: { resource: ProxyPoolItem | null; input: ProxyPoolInput }) =>
      resource ? updateProxyPool(session, resource, input) : createProxyPool(session, input),
    onSettled: invalidate,
    gcTime: 0,
  })
  const change = useMutation({
    mutationFn: ({ resource, action }: ProxyPoolChange) =>
      action === 'delete'
        ? deleteProxyPool(session, resource)
        : updateProxyPool(session, resource, { enabled: action === 'enable' }),
    onSettled: invalidate,
    gcTime: 0,
  })
  const batch = useMutation({
    mutationFn: ({ ids, settings }: { ids: string[]; settings: ProxyPoolSettings }) =>
      patchProxies(session, ids, settings),
    onSettled: invalidate,
  })
  const upload = useMutation({
    mutationFn: ({ lines, settings }: { lines: string[]; settings: ProxyPoolSettings }) =>
      importProxies(session, lines, settings),
    onSettled: invalidate,
    gcTime: 0,
  })
  const test = useMutation({
    mutationFn: async (items: ProxyPoolItem[]) => {
      if (items.length === 1)
        return [{ id: items[0].id, result: await testProxyPool(session, items[0]) }]
      return testProxies(
        session,
        items.map((item) => item.id),
      )
    },
    onSettled: invalidate,
    gcTime: 0,
  })

  return {
    items: query.data?.items ?? [],
    stats: query.data?.stats ?? null,
    loading: query.isLoading,
    fetching: query.isFetching,
    error: query.error ? toManagementApiError(query.error) : null,
    refetch: query.refetch,
    save,
    change,
    batch,
    upload,
    test,
    mutating:
      save.isPending || change.isPending || batch.isPending || upload.isPending || test.isPending,
  }
}

export function useProxyAssignment(target: ProxyTarget) {
  const { session, connected, connectedAt, runtimeMode } = useManagementSession()
  const queryClient = useQueryClient()
  const pools = useProxyPools(runtimeMode !== 'cpa')
  const binding = useQuery({
    queryKey: ['credential-proxy', session.baseUrl, connectedAt, target.id],
    enabled: connected && target.kind === 'credential' && Boolean(pools.data?.stats),
    queryFn: () => fetchCredentialProxy(session, target.id),
    retry: false,
  })
  const mutation = useMutation({
    mutationFn: (proxyId: string | null) => setProxyAssignment(session, target, proxyId),
    // A reload failure can follow a committed change. Read back even on error.
    onSettled: () =>
      Promise.all(
        [
          'proxy-pools',
          'credential-proxy',
          'management-credentials',
          'management-users',
          'management-user-detail',
          'upstream-quota-snapshot',
        ].map((key) => queryClient.invalidateQueries({ queryKey: [key, session.baseUrl] })),
      ),
  })
  return { pools, binding, mutation, standalone: runtimeMode === 'cpa' }
}
