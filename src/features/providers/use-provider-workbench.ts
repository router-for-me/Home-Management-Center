import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'

import { fetchAcpProviderCatalog } from '@/lib/api/management/acp-providers'
import { toManagementApiError } from '@/lib/api/management/client'
import { ConfigEditConflict } from '@/lib/api/management/config-edit'
import {
  type ProviderConnectivityTestInput,
  type ProviderDiscoveredModel,
  type ProviderEntryFormInput,
  type ProviderId,
  type ProviderModelChannel,
  type ProviderModelDiscoveryInput,
  ProviderModesUnconfirmed,
  type ProviderResource,
  createProviderResource,
  deleteProviderResource,
  fetchProviderDiscoveredModels,
  fetchProviderModelDefinitions,
  fetchProviderSnapshot,
  getProviderModelDefinitionChannels,
  testProviderConnectivity,
  updateProviderResource,
  updateProviderStatus,
} from '@/lib/api/management/providers'
import { useCapabilityStore } from '@/stores/capability-store'
import { useSessionStore } from '@/stores/session-store'

function useManagementSession() {
  const baseUrl = useSessionStore((state) => state.baseUrl)
  const managementKey = useSessionStore((state) => state.managementKey)
  const connectedAt = useSessionStore((state) => state.connectedAt)
  const status = useSessionStore((state) => state.status)

  return {
    session: {
      baseUrl,
      managementKey,
    },
    connectedAt,
    connected: status === 'connected',
    checking: status === 'checking',
  }
}

function toError(error: unknown) {
  if (error instanceof ConfigEditConflict || error instanceof ProviderModesUnconfirmed) return error
  const apiError = toManagementApiError(error)
  return new Error(apiError.message, { cause: error })
}

export function useProviderWorkbench(modelDefinitionChannel?: ProviderModelChannel, active = true) {
  const queryClient = useQueryClient()
  const { session, connected, checking, connectedAt } = useManagementSession()
  const runtimeMode = useCapabilityStore((state) => state.runtimeMode)
  const queryKey = ['management-providers', session.baseUrl, connectedAt, runtimeMode]
  const modelDefinitionsQueryKey = [
    'management-provider-model-definitions',
    session.baseUrl,
    connectedAt,
  ]

  const query = useQuery({
    queryKey,
    enabled: connected && Boolean(session.managementKey),
    queryFn: async () => {
      try {
        return await fetchProviderSnapshot(session, runtimeMode)
      } catch (error) {
        throw toError(error)
      }
    },
  })

  const modelDefinitionsQuery = useQuery({
    queryKey: [...modelDefinitionsQueryKey, modelDefinitionChannel],
    enabled: connected && Boolean(session.managementKey) && Boolean(modelDefinitionChannel),
    queryFn: async () => {
      if (!modelDefinitionChannel) {
        throw new Error('Missing model definition channel')
      }

      try {
        return await fetchProviderModelDefinitions(session, modelDefinitionChannel)
      } catch (error) {
        throw toError(error)
      }
    },
  })

  const home = runtimeMode === 'home-standalone' || runtimeMode === 'home-cluster'
  const acpCatalog = useQuery({
    queryKey: [...queryKey, 'acp'],
    enabled: active && home && connected && Boolean(session.managementKey),
    retry: false,
    staleTime: 0,
    refetchInterval: (query) => (query.state.data?.hasEnabledPlugins ? 30_000 : false),
    queryFn: () => fetchAcpProviderCatalog(session),
  })

  const invalidate = async () => {
    await Promise.all([
      queryClient.invalidateQueries({ queryKey }),
      queryClient.invalidateQueries({ queryKey: modelDefinitionsQueryKey }),
      queryClient.invalidateQueries({
        queryKey: ['management-dashboard-overview', session.baseUrl, connectedAt],
      }),
    ])
  }

  const invalidateAfterWrite = async (error: Error) => {
    if (error instanceof ConfigEditConflict || error instanceof ProviderModesUnconfirmed)
      await invalidate()
  }

  const createMutation = useMutation({
    retry: false,
    onError: invalidateAfterWrite,
    mutationFn: async ({
      providerId,
      input,
    }: {
      providerId: ProviderId
      input: ProviderEntryFormInput
    }) => {
      try {
        return await createProviderResource(session, providerId, input)
      } catch (error) {
        throw toError(error)
      }
    },
    onSuccess: invalidate,
  })

  const updateMutation = useMutation({
    retry: false,
    mutationFn: async ({
      resource,
      input,
    }: {
      resource: ProviderResource
      input: ProviderEntryFormInput
    }) => {
      try {
        return await updateProviderResource(session, resource, input)
      } catch (error) {
        throw toError(error)
      }
    },
    onError: invalidateAfterWrite,
    onSuccess: invalidate,
  })

  const deleteMutation = useMutation({
    mutationFn: async (resource: ProviderResource) => {
      try {
        return await deleteProviderResource(session, resource)
      } catch (error) {
        throw toError(error)
      }
    },
    onSuccess: invalidate,
  })

  const statusMutation = useMutation({
    mutationFn: async ({
      resource,
      disabled,
    }: {
      resource: ProviderResource
      disabled: boolean
    }) => {
      try {
        return await updateProviderStatus(session, resource, disabled)
      } catch (error) {
        throw toError(error)
      }
    },
    onError: invalidateAfterWrite,
    onSuccess: invalidate,
  })

  const discoverModelsMutation = useMutation({
    mutationFn: async (input: ProviderModelDiscoveryInput): Promise<ProviderDiscoveredModel[]> => {
      try {
        return await fetchProviderDiscoveredModels(session, input)
      } catch (error) {
        throw toError(error)
      }
    },
  })

  const testProviderModelMutation = useMutation({
    mutationFn: async (input: ProviderConnectivityTestInput): Promise<void> => {
      try {
        await testProviderConnectivity(session, input)
      } catch (error) {
        throw toError(error)
      }
    },
  })

  return {
    home,
    acpCatalog: home ? acpCatalog : null,
    connected,
    checking,
    modelDefinitionChannels: getProviderModelDefinitionChannels(runtimeMode),
    snapshot: query.data,
    isPending: query.isPending,
    isFetching: query.isFetching,
    isError: query.isError,
    errorMessage: query.error?.message ?? null,
    refetch: () => {
      void query.refetch()
    },
    createProvider: createMutation.mutateAsync,
    updateProvider: updateMutation.mutateAsync,
    updateProviderStatus: statusMutation.mutateAsync,
    deleteProvider: deleteMutation.mutateAsync,
    discoverProviderModels: discoverModelsMutation.mutateAsync,
    testProviderModel: testProviderModelMutation.mutateAsync,
    refetchModelDefinitions: () => {
      void modelDefinitionsQuery.refetch()
    },
    modelDefinitions: modelDefinitionsQuery.data ?? null,
    modelDefinitionsErrorMessage: modelDefinitionsQuery.error?.message ?? null,
    isFetchingModelDefinitions: modelDefinitionsQuery.isFetching,
    isDiscoveringProviderModels: discoverModelsMutation.isPending,
    isTestingProviderModel: testProviderModelMutation.isPending,
    mutating:
      createMutation.isPending ||
      updateMutation.isPending ||
      deleteMutation.isPending ||
      statusMutation.isPending,
  }
}
