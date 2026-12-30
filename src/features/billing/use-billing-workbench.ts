import { useMemo } from 'react'

import { useIsMutating, useMutation, useQuery, useQueryClient } from '@tanstack/react-query'

import type { BillingTab } from '@/features/billing/billing-model'
import { useModelPriceRules } from '@/features/billing/use-model-price-rules'
import {
  BillingSettingsUnconfirmed,
  billingSettingsErrorKey,
  createModelPrice,
  deleteModelPrice,
  fetchBalanceRecords,
  fetchBillingOverview,
  fetchBillingSettings,
  fetchBillingTierDiagnostics,
  fetchChargeRecords,
  toBillingApiError,
  unpricedDispatchSupport,
  updateBillingSettings,
  updateModelPrice,
} from '@/lib/api/management/billing'
import {
  ModelPriceImportError,
  applyModelPriceImport,
  previewModelPriceImport,
} from '@/lib/api/management/billing-model-price-import'
import type {
  BillingFilters,
  BillingPagination,
  BillingSettings,
  BillingSettingsUpdate,
  DiagnosticFilter,
  ModelPrice,
  ModelPriceInput,
} from '@/lib/api/management/billing-types'
import { fetchModelsSnapshot, toModelsApiError } from '@/lib/api/management/models'
import { fetchUsersSnapshot, toUserApiError } from '@/lib/api/management/users'
import {
  type BillingModelPriceCandidate,
  createModelPriceCandidates,
} from '@/lib/billing/model-price-candidates'
import type {
  ModelPriceImportApplyInput,
  ModelPriceImportPreviewInput,
  ModelPriceImportProgress,
} from '@/lib/billing/model-price-import-types'
import { useCapabilityStore } from '@/stores/capability-store'
import { useSessionStore } from '@/stores/session-store'

export type { BillingModelPriceCandidate } from '@/lib/billing/model-price-candidates'

type BillingModelPriceCandidateSnapshot = {
  candidates: BillingModelPriceCandidate[]
  issue: string | null
  missingProviderMetadataCount: number
}

function toError(error: unknown) {
  if (error instanceof Error) return error
  return new Error(String(error))
}

function readSettledError(result: PromiseSettledResult<unknown>) {
  return result.status === 'rejected' ? toError(result.reason).message : null
}

function useManagementSession() {
  const baseUrl = useSessionStore((state) => state.baseUrl)
  const managementKey = useSessionStore((state) => state.managementKey)
  const connectedAt = useSessionStore((state) => state.connectedAt)
  const status = useSessionStore((state) => state.status)
  const capabilityStatus = useCapabilityStore((state) => state.status)
  const runtimeMode = useCapabilityStore((state) => state.runtimeMode)

  return {
    session: {
      baseUrl,
      managementKey,
    },
    connectedAt,
    connected: status === 'connected',
    checking: status === 'checking',
    ready: status === 'connected' && capabilityStatus === 'ready' && Boolean(managementKey),
    runtimeMode,
  }
}

export function useBillingWorkbench(
  activeTab: BillingTab,
  filters: BillingFilters,
  chargePagination: BillingPagination,
  balancePagination: BillingPagination,
  diagnostic: DiagnosticFilter = 'all',
) {
  const queryClient = useQueryClient()
  const { session, connected, checking, connectedAt, ready, runtimeMode } = useManagementSession()
  const capabilities = useCapabilityStore((s) => s.capabilities)
  const dispatchSupport = useCapabilityStore((s) =>
    unpricedDispatchSupport(s.serverInfo, s.capabilities.billingUnpricedDispatch, s.runtimeMode),
  )
  const billingSettingsQueryKey = ['billing', 'settings', session.baseUrl, connectedAt]
  const writingSettings = useIsMutating({ mutationKey: billingSettingsQueryKey }) > 0
  const billingSettingsQuery = useQuery({
    queryKey: billingSettingsQueryKey,
    enabled: ready && !writingSettings,
    retry: false,
    queryFn: ({ signal }) => fetchBillingSettings(session, signal),
  })
  const reportTimezone = billingSettingsQuery.data?.reportTimezone ?? null
  const reportReady =
    ready &&
    billingSettingsQuery.isSuccess &&
    Boolean(reportTimezone) &&
    filters.timezone === reportTimezone &&
    Boolean(filters.from && filters.to)
  const queryScope = useMemo(
    () => [session.baseUrl, connectedAt, filters] as const,
    [connectedAt, filters, session.baseUrl],
  )
  const overviewQueryKey = ['billing', 'overview', ...queryScope]
  const chargesQueryKey = ['billing', 'charges', ...queryScope, chargePagination, diagnostic]
  const balanceRecordsQueryKey = ['billing', 'balanceRecords', ...queryScope, balancePagination]
  const modelPriceCandidatesQueryKey = [
    'billing',
    'modelPriceCandidates',
    session.baseUrl,
    connectedAt,
  ]
  const usersQueryKey = ['billing', 'users', session.baseUrl, connectedAt]

  const overviewQuery = useQuery({
    queryKey: overviewQueryKey,
    enabled: reportReady && activeTab === 'overview',
    retry: false,
    queryFn: async () => {
      try {
        return await fetchBillingOverview(session, filters)
      } catch (error) {
        throw toBillingApiError(error)
      }
    },
  })

  const chargesQuery = useQuery({
    queryKey: chargesQueryKey,
    enabled: reportReady && activeTab === 'charges',
    retry: false,
    queryFn: async () => {
      try {
        return await fetchChargeRecords(session, filters, chargePagination, diagnostic)
      } catch (error) {
        throw toBillingApiError(error)
      }
    },
  })

  const balanceRecordsQuery = useQuery({
    queryKey: balanceRecordsQueryKey,
    enabled: reportReady && activeTab === 'balanceRecords',
    retry: false,
    queryFn: async () => {
      try {
        return await fetchBalanceRecords(session, filters, balancePagination)
      } catch (error) {
        throw toBillingApiError(error)
      }
    },
  })

  const modelPricesQuery = useModelPriceRules(ready && activeTab === 'modelPrices')

  const billingTierDiagnosticsQuery = useQuery({
    queryKey: ['billing', 'settingsDiagnostics', session.baseUrl, connectedAt],
    enabled: ready && activeTab === 'modelPrices',
    retry: false,
    queryFn: async () => {
      try {
        return await fetchBillingTierDiagnostics(session)
      } catch (error) {
        throw toBillingApiError(error)
      }
    },
  })

  const modelPriceCandidatesQuery = useQuery({
    queryKey: modelPriceCandidatesQueryKey,
    enabled: ready && activeTab === 'modelPrices',
    retry: false,
    queryFn: async (): Promise<BillingModelPriceCandidateSnapshot> => {
      const [availableResult, staticResult] = await Promise.allSettled([
        fetchModelsSnapshot(session, { scope: 'available' }),
        fetchModelsSnapshot(session, { scope: 'static' }),
      ])
      const availableResources =
        availableResult.status === 'fulfilled' ? availableResult.value.resources : []
      const staticResources =
        staticResult.status === 'fulfilled' ? staticResult.value.resources : []
      const candidates = createModelPriceCandidates(availableResources, staticResources)
      const issue = [readSettledError(availableResult), readSettledError(staticResult)]
        .filter(Boolean)
        .join('\n')
      const missingProviderMetadataCount =
        (availableResult.status === 'fulfilled'
          ? availableResult.value.missingProviderMetadataCount
          : 0) +
        (staticResult.status === 'fulfilled' ? staticResult.value.missingProviderMetadataCount : 0)

      if (candidates.length === 0 && issue && missingProviderMetadataCount === 0) {
        throw toModelsApiError(new Error(issue))
      }

      return {
        candidates,
        issue: issue || null,
        missingProviderMetadataCount,
      }
    },
  })

  const usersQuery = useQuery({
    queryKey: usersQueryKey,
    enabled: ready && activeTab === 'balanceRecords',
    retry: false,
    queryFn: async () => {
      try {
        return await fetchUsersSnapshot(session)
      } catch (error) {
        throw toUserApiError(error)
      }
    },
  })

  const invalidateModelPrices = () =>
    queryClient.invalidateQueries({ queryKey: ['billing', 'modelPrices'] })

  const createPriceMutation = useMutation({
    mutationFn: (input: ModelPriceInput) => createModelPrice(session, input),
    onSettled: invalidateModelPrices,
  })

  const cancelSettingsRead = () =>
    queryClient.cancelQueries({ queryKey: billingSettingsQueryKey, exact: true })
  const publishSettings = async (settings: BillingSettings) => {
    // A manual refresh may have started while the PATCH was in flight.
    await cancelSettingsRead()
    queryClient.setQueryData(billingSettingsQueryKey, settings)
    for (const report of ['overview', 'charges', 'balanceRecords', 'settingsDiagnostics']) {
      void queryClient.invalidateQueries({
        queryKey: ['billing', report, session.baseUrl, connectedAt],
      })
    }
  }
  const updateBillingSettingsMutation = useMutation({
    mutationKey: billingSettingsQueryKey,
    retry: false,
    onMutate: cancelSettingsRead,
    mutationFn: (input: BillingSettingsUpdate) => updateBillingSettings(session, input),
    onSuccess: publishSettings,
    onError: (error) => {
      if (error instanceof BillingSettingsUnconfirmed) return publishSettings(error.current)
      // The settings query is disabled during writes. Wait for a fresh read before allowing a retry.
      return billingSettingsQuery.refetch()
    },
  })

  const previewModelPriceImportMutation = useMutation({
    gcTime: 0,
    mutationFn: (input: ModelPriceImportPreviewInput) => previewModelPriceImport(session, input),
    retry: (failures, error) =>
      failures < 1 &&
      error instanceof ModelPriceImportError &&
      error.code === 'catalog_unavailable',
    onError: toError,
  })

  const applyModelPriceImportMutation = useMutation({
    mutationFn: ({
      input,
      onProgress,
    }: {
      input: ModelPriceImportApplyInput
      onProgress?: (progress: ModelPriceImportProgress) => void
    }) => applyModelPriceImport(session, input, onProgress),
    onSuccess: () => {
      void invalidateModelPrices()
    },
    onError: toError,
  })

  const createPricesMutation = useMutation({
    mutationFn: async (inputs: ModelPriceInput[]) => {
      for (const input of inputs) {
        await createModelPrice(session, input)
      }
    },
    onSettled: invalidateModelPrices,
  })

  const updatePriceMutation = useMutation({
    mutationFn: ({ resource, input }: { resource: ModelPrice; input: ModelPriceInput }) =>
      updateModelPrice(session, resource, input),
    onSettled: invalidateModelPrices,
  })

  const deletePriceMutation = useMutation({
    mutationFn: (resource: ModelPrice) => deleteModelPrice(session, resource),
    onSuccess: () => {
      void invalidateModelPrices()
    },
    onError: toError,
  })

  return {
    connected,
    checking,
    ready,
    runtimeMode,
    reportTimezone,
    modelPriceImportPreferenceScope: session.baseUrl,
    modelPriceImportSession: JSON.stringify([session.baseUrl, connectedAt]),
    overview: overviewQuery.data?.overview ?? null,
    overviewFetchedAt: overviewQuery.data?.fetchedAt ?? null,
    overviewLoading: billingSettingsQuery.isLoading || overviewQuery.isLoading,
    overviewFetching: overviewQuery.isFetching,
    overviewError: billingSettingsQuery.error
      ? toError(billingSettingsQuery.error).message
      : overviewQuery.error
        ? toError(overviewQuery.error).message
        : null,
    advancedPricing: capabilities.billingAdvancedPrices !== false,
    catalogJson: capabilities.billingCatalogJson !== false,
    importCachePrices: capabilities.billingImportCachePrices,
    diagnosticUnsupported:
      capabilities.billingCostDiagnostics === false ||
      chargesQuery.data?.items.some(
        (row) =>
          (capabilities.billingCostDiagnostics !== true && !row.hasDiagnostic) ||
          (diagnostic !== 'all' &&
            (diagnostic === 'any' ? !row.costDiagnostic : row.costDiagnostic !== diagnostic)),
      ),
    charges: chargesQuery.data?.items ?? [],
    chargesTotal: chargesQuery.data?.total ?? 0,
    chargesLoading: billingSettingsQuery.isLoading || chargesQuery.isLoading,
    chargesFetching: chargesQuery.isFetching,
    chargesError: billingSettingsQuery.error
      ? toError(billingSettingsQuery.error).message
      : chargesQuery.error
        ? toError(chargesQuery.error).message
        : null,
    balanceRecords: balanceRecordsQuery.data?.items ?? [],
    balanceRecordsTotal: balanceRecordsQuery.data?.total ?? 0,
    balanceRecordsLoading: billingSettingsQuery.isLoading || balanceRecordsQuery.isLoading,
    balanceRecordsFetching: balanceRecordsQuery.isFetching,
    balanceRecordsError: billingSettingsQuery.error
      ? toError(billingSettingsQuery.error).message
      : balanceRecordsQuery.error
        ? toError(balanceRecordsQuery.error).message
        : null,
    modelPrices: modelPricesQuery.data?.items ?? [],
    modelPricesReady: modelPricesQuery.isSuccess,
    modelPriceSchemaVersion: modelPricesQuery.data?.schemaVersion ?? null,
    modelPricesLoading: modelPricesQuery.isLoading,
    modelPricesFetching: modelPricesQuery.isFetching,
    modelPricesError: modelPricesQuery.error ? toError(modelPricesQuery.error).message : null,
    dispatchSupport,
    settingsScope: JSON.stringify([
      session.baseUrl,
      connectedAt,
      billingSettingsQuery.data?.allowUnpricedModels,
      billingSettingsQuery.data?.chargePrivateCredentials,
      dispatchSupport,
    ]),
    billingSettings: billingSettingsQuery.data ?? null,
    billingSettingsLoading: billingSettingsQuery.isLoading,
    billingSettingsFetching: billingSettingsQuery.isFetching,
    billingSettingsError: billingSettingsQuery.error
      ? billingSettingsErrorKey(billingSettingsQuery.error)
      : null,
    billingTierDiagnostics: billingTierDiagnosticsQuery.data ?? null,
    billingTierDiagnosticsFetching: billingTierDiagnosticsQuery.isFetching,
    billingTierDiagnosticsError: billingTierDiagnosticsQuery.error
      ? toError(billingTierDiagnosticsQuery.error).message
      : null,
    modelPriceImportServerEnabled: (modelPricesQuery.data?.schemaVersion ?? 0) >= 2,
    modelPriceCandidates: modelPriceCandidatesQuery.data?.candidates ?? [],
    modelPriceCandidatesLoading: modelPriceCandidatesQuery.isLoading,
    modelPriceCandidatesFetching: modelPriceCandidatesQuery.isFetching,
    modelPriceCandidatesIssue: modelPriceCandidatesQuery.data?.issue ?? null,
    modelPriceCandidatesMissingProviderMetadataCount:
      modelPriceCandidatesQuery.data?.missingProviderMetadataCount ?? 0,
    modelPriceCandidatesError: modelPriceCandidatesQuery.error
      ? toError(modelPriceCandidatesQuery.error).message
      : null,
    users: usersQuery.data?.resources ?? [],
    usersLoading: usersQuery.isLoading,
    usersError: usersQuery.error ? toError(usersQuery.error).message : null,
    refreshOverview: overviewQuery.refetch,
    refreshCharges: chargesQuery.refetch,
    refreshBalanceRecords: balanceRecordsQuery.refetch,
    refreshModelPrices: modelPricesQuery.refetch,
    refreshBillingSettings: billingSettingsQuery.refetch,
    refreshBillingTierDiagnostics: billingTierDiagnosticsQuery.refetch,
    refreshModelPriceCandidates: modelPriceCandidatesQuery.refetch,
    createModelPrice: createPriceMutation.mutateAsync,
    createModelPrices: createPricesMutation.mutateAsync,
    updateBillingSettings: updateBillingSettingsMutation.mutateAsync,
    previewModelPriceImport: async (input: ModelPriceImportPreviewInput) => {
      try {
        return await previewModelPriceImportMutation.mutateAsync(input)
      } finally {
        if (input.catalogJson) previewModelPriceImportMutation.reset()
      }
    },
    applyModelPriceImport: (
      input: ModelPriceImportApplyInput,
      onProgress?: (progress: ModelPriceImportProgress) => void,
    ) => applyModelPriceImportMutation.mutateAsync({ input, onProgress }),
    updateModelPrice: updatePriceMutation.mutateAsync,
    deleteModelPrice: deletePriceMutation.mutateAsync,
    mutating:
      createPriceMutation.isPending ||
      createPricesMutation.isPending ||
      writingSettings ||
      previewModelPriceImportMutation.isPending ||
      applyModelPriceImportMutation.isPending ||
      updatePriceMutation.isPending ||
      deletePriceMutation.isPending,
  }
}
