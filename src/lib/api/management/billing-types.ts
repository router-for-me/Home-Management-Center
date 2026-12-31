import type { AdvancedPrices } from './advanced-prices'
import type { RequestEventCostBreakdown } from './request-events'

export type BillingDateRange = {
  from: string
  to: string
  fromAt: string | null
  toAtExclusive: string | null
  timezone: string
}

export type BillingTrendPoint = {
  date: string
  chargeAmount: number
  requestCount: number
}

export type BillingRankItem = {
  id: string
  label: string
  amount: number
  requestCount: number
}

export type BillingOverview = {
  range: BillingDateRange
  totalChargeAmount: number | null
  totalUsageAmount: number | null
  privateUsageAmount: number | null
  publicUsageAmount: number | null
  debitedAmount: number | null
  totalRechargeAmount: number
  totalDeductAmount: number
  totalBalance: number
  requestCount: number
  inputTokens: number
  outputTokens: number
  cacheTokens: number
  activeUserCount: number
  dailyTrend: BillingTrendPoint[]
  topUsers: BillingRankItem[]
  topModels: BillingRankItem[]
  topProviders: BillingRankItem[]
}

export type ModelPriceSnapshot = {
  recorded: boolean
  schemaVersion: number | null
  provider: string
  model: string
  serviceTier: string
  minInputTokens: number | null
  inputPricePerMillion: number | null
  outputPricePerMillion: number | null
  cacheReadPricePerMillion: number | null
  cacheWritePricePerMillion: number | null
  requestPrice: number | null
  modelSource: BillingModelSource | null
  priceModelSource: string | null
  requestedServiceTier: string | null
  responseServiceTier: string | null
  serviceTierSource: BillingServiceTierSource | null
  effectiveServiceTier: string | null
  responseServiceTierFallback: boolean | null
  inputTokensForBand: number | null
  uncachedInputTokens: number | null
  cacheReadTokens: number | null
  cacheWriteTokens: number | null
  outputTokens: number | null
  tokenBuckets: BillingTokenBuckets | null
  cacheWriteSource: string | null
  raw: unknown
}

export type BillingTokenBuckets = {
  uncachedInput: number | null
  cacheRead: number | null
  cacheWrite: number | null
  output: number | null
}

export type DiagnosticFilter = 'all' | 'unpriced_model' | 'zero_price' | 'any'
export type ChargeRecord = {
  keyType: string | null
  billingScope: string | null
  debitedAmount: number | null
  costDiagnostic: string | null
  hasDiagnostic: boolean
  diagnosticInferred: boolean
  authIndex: string | null
  baseAmount: number | null
  billingMultiplier: number | null
  billedCacheReadTokens: number | null
  billedCacheWriteTokens: number | null
  billedReasoningTokens: number | null
  costBreakdown: RequestEventCostBreakdown | null
  id: string
  createdAt: string
  userId: number | null
  username: string
  apiKeyLabel: string
  apiKeyMasked: string
  provider: string
  model: string
  originalModel: string | null
  actualModel: string | null
  requestId: string
  endpoint: string | null
  inputTokens: number | null
  outputTokens: number | null
  cacheTokens: number | null
  // Canonical cache read/write buckets; null when the backend has no complete
  // v2 accounting for the charge, in which case clients show cacheTokens.
  cacheReadTokens: number | null
  cacheWriteTokens: number | null
  amount: number | null
  balanceBefore: number | null
  balanceAfter: number | null
  matchedPriceRule: string | null
  priceSnapshot: ModelPriceSnapshot
  requestSummary: string | null
  raw: unknown
}

export type BalanceRecordType = 'recharge' | 'deduct'

export type BalanceRecord = {
  id: string
  createdAt: string
  userId: number | null
  username: string
  type: BalanceRecordType
  amount: number
  balanceBefore: number
  balanceAfter: number
  operator: string
  note: string
  raw: unknown
}

export type ModelPriceSource = 'manual' | 'default' | 'sync'

export type ModelPrice = {
  advanced?: AdvancedPrices
  id: string
  provider: string
  model: string
  serviceTier: string
  minInputTokens: number
  inputPricePerMillion: number
  outputPricePerMillion: number
  cacheReadPricePerMillion: number
  cacheWritePricePerMillion: number
  requestPrice: number
  source: ModelPriceSource
  enabled: boolean
  note: string | null
  updatedAt: string
  raw: unknown
}

export type BillingFilters = {
  from: string
  to: string
  timezone: string
  user: string
  provider: string
  model: string
}

export type BillingModelSource = 'request' | 'response'
export type BillingServiceTierSource = 'request' | 'response'

export type BillingSettings = {
  modelSource: BillingModelSource
  serviceTierSource: BillingServiceTierSource
  reportTimezone: string
  publicModelPricing?: boolean
  chargePrivateCredentials?: boolean
  allowUnpricedModels?: boolean | null
  supported: boolean
  raw: unknown
}

export type BillingSettingsUpdate = {
  modelSource?: BillingModelSource
  serviceTierSource?: BillingServiceTierSource
  reportTimezone?: string
  publicModelPricing?: boolean
  chargePrivateCredentials?: boolean
  allowUnpricedModels?: boolean
}

export type BillingTierDiagnostics = {
  supported: boolean
  windowStart: string | null
  windowEnd: string | null
  eligibleRequests: number
  responseTierRequests: number
  fallbackRequests: number
  lastResponseTierAt: string | null
}

export type BillingPagination = {
  limit: number
  offset: number
}

export type BillingPage<T> = {
  items: T[]
  total: number
  limit: number
  offset: number
  fetchedAt: string
}

export type BalanceOperationInput = {
  userId: number
  amount: number
  note: string
}

export type ModelPriceInput = {
  advanced?: AdvancedPrices
  provider: string
  model: string
  serviceTier?: string
  minInputTokens?: number
  inputPricePerMillion: number
  outputPricePerMillion: number
  cacheReadPricePerMillion: number
  cacheWritePricePerMillion: number
  requestPrice: number
  enabled: boolean
  note?: string
  source?: ModelPriceSource
}
