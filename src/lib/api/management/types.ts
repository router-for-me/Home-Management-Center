export type CapabilityKey =
  | 'nodes'
  | 'topology'
  | 'usage'
  | 'usageQueue'
  | 'usageOverview'
  | 'usageRecords'
  | 'usageRecordDetails'
  | 'usageAggregates'
  | 'usageExport'
  | 'usageProviderHealth'
  | 'usageCredentialHealth'
  | 'usageRealtime'
  | 'usageTokenBreakdownV2'
  | 'usageSessionTree'
  | 'requestEvents'
  | 'requestEventDetails'
  | 'requestEventExport'
  | 'requestEventFilters'
  | 'requestLogIndex'
  | 'oauthUsage'
  | 'quotaSnapshots'
  | 'quotaSnapshotDetails'
  | 'quotaRecollect'
  | 'logs'
  | 'requestErrorLogs'
  | 'users'
  | 'userPeriodLimits'
  | 'accessGroups'
  | 'channelGroupCredentialCandidates'
  | 'modelChannelBindings'
  | 'credentialInFlight'
  | 'credentialInFlightSnapshotCursor'
  | 'credentialConcurrencyLimits'
  | 'credentialCooldownReset'
  | 'antigravityTosPauseStatus'

// A missing declaration on older Home builds is distinct from an explicit denial.
export type CapabilityMap = Record<CapabilityKey, boolean> & {
  billingUnpricedDispatch?: boolean
  billingCostDiagnostics?: boolean
  billingAdvancedPrices?: boolean
  billingCatalogJson?: boolean
  billingImportCachePrices?: boolean
  transactionDetails?: boolean
}

export type RuntimeMode = 'cpa' | 'home-standalone' | 'home-cluster' | 'unknown'

export type ManagementServerInfo = {
  cpaVersion?: string
  cpaCommit?: string
  cpaBuildDate?: string
  homeVersion?: string
  homeCommit?: string
  homeBuildDate?: string
}

export type SessionTreeDeclaration =
  | 'enabled'
  | 'disabled'
  | 'absent'
  | 'forbidden'
  | 'unavailable'
  | 'invalid'

export type CapabilityProbeResult = {
  sessionTreeDeclaration: SessionTreeDeclaration
  capabilities: CapabilityMap
  runtimeMode: RuntimeMode
  serverInfo: ManagementServerInfo
  probedAt: string
}

export type ManagementSessionInput = {
  baseUrl: string
  managementKey: string
}

export type ManagementApiFieldError = {
  field: string
  code: string
}

export type ManagementApiError = {
  message: string
  configVersion?: number
  status?: number
  code?: 'network' | 'auth' | 'not-found' | 'server' | 'unknown'
  backendCode?: string
  requestId?: string
  retryable?: boolean
  fieldErrors?: ManagementApiFieldError[]
}
