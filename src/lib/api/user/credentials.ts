import { z } from 'zod'

import { type UserSessionInput, createUserClient, toUserApiError } from '@/lib/api/user/client'

const amount = z
  .number()
  .nullish()
  .transform((value) => value ?? null)
const time = z
  .string()
  .nullish()
  .transform((value) => value || null)
const quotaStatus = z
  .enum(['healthy', 'low', 'exhausted', 'unknown', 'error', 'unsupported'])
  .catch('unknown')
const quotaWindow = z
  .object({
    id: z.string(),
    status: quotaStatus,
    unit: z.string(),
    is_unlimited: z.boolean(),
    limit: amount,
    used: amount,
    remaining: amount,
    used_ratio: amount,
    remaining_ratio: amount,
    window_seconds: amount,
    reset_at: time,
  })
  .transform((w) => ({
    id: w.id,
    status: w.status,
    unit: w.unit,
    unlimited: w.is_unlimited,
    limit: w.limit,
    used: w.used,
    remaining: w.remaining,
    usedRatio: w.used_ratio,
    remainingRatio: w.remaining_ratio,
    seconds: w.window_seconds,
    resetAt: w.reset_at,
  }))
const quota = z
  .object({
    status: quotaStatus,
    freshness: z.enum(['never', 'fresh', 'stale']),
    observed_at: time,
    reset_at: time,
    windows: z.array(quotaWindow),
  })
  .transform((q) => ({
    status: q.status,
    freshness: q.freshness,
    observedAt: q.observed_at,
    resetAt: q.reset_at,
    windows: q.windows,
  }))

const credential = z
  .object({
    id: z.string().min(1),
    name: z.string(),
    provider: z.string().min(1),
    account_id: z.string(),
    status: z
      .enum(['unknown', 'active', 'pending', 'refreshing', 'error', 'disabled'])
      .catch('unknown'),
    disabled: z.boolean(),
    service_available: z.boolean(),
    created_at: time,
    last_refreshed_at: time,
    api_key_id: z.number().int().nonnegative(),
    key_type: z.literal('dedicated'),
    masked_key: z.string(),
    quota: quota.nullish(),
  })
  .transform((c) => ({
    id: c.id,
    name: c.name || c.account_id || c.provider,
    provider: c.provider,
    accountId: c.account_id,
    status: c.status,
    disabled: c.disabled,
    serviceAvailable: c.service_available,
    createdAt: c.created_at,
    lastRefreshedAt: c.last_refreshed_at,
    keyId: c.api_key_id || null,
    maskedKey: c.masked_key,
    quota: c.quota ?? null,
  }))
export type PrivateCredential = z.infer<typeof credential>

const login = z
  .object({
    status: z.literal('pending'),
    provider: z.string().min(1),
    state: z.string().min(1),
    flow: z.enum(['browser', 'device']),
    url: z.url({ protocol: /^https?$/ }),
    user_code: z.string().optional(),
    expires_at: z.iso.datetime({ offset: true }),
  })
  .transform((s) => ({
    provider: s.provider,
    state: s.state,
    flow: s.flow,
    url: s.url,
    userCode: s.user_code,
    expiresAt: s.expires_at,
  }))
export type PrivateLogin = z.infer<typeof login>

const loginStatus = z
  .object({
    status: z.enum(['starting', 'pending', 'exchanging', 'complete', 'error', 'cancelled']),
    provider: z.string(),
    credential_id: z.string().optional(),
    expires_at: time,
  })
  .refine((s) => s.status !== 'complete' || !!s.credential_id)
  .transform((s) => ({
    status: s.status,
    provider: s.provider,
    credentialId: s.credential_id || null,
    expiresAt: s.expires_at,
  }))
export type PrivateLoginStatus = z.infer<typeof loginStatus>

export type PrivateSession = UserSessionInput & { token: string }

function privateClient(session: PrivateSession) {
  const client = createUserClient(session)
  // Discard the Axios request, including the bearer token and callback, on failure.
  client.interceptors.response.use(undefined, (error) => Promise.reject(toUserApiError(error)))
  return client
}

export async function listPrivateCredentials(session: PrivateSession, signal?: AbortSignal) {
  const { data } = await privateClient(session).get<unknown>('/credentials', { signal })
  return z.object({ items: z.array(credential) }).parse(data).items
}

export async function getPrivateCredential(
  session: PrivateSession,
  id: string,
  signal?: AbortSignal,
) {
  const { data } = await privateClient(session).get<unknown>(
    '/credentials/' + encodeURIComponent(id),
    {
      signal,
    },
  )
  return credential.parse(data)
}

export async function changePrivateCredential(
  session: PrivateSession,
  id: string,
  action: 'enable' | 'disable' | 'delete' | 'quota',
) {
  const path = '/credentials/' + encodeURIComponent(id)
  const client = privateClient(session)
  if (action === 'quota') {
    const { data } = await client.post<unknown>(path + '/quota')
    return z.object({ accepted: z.number().int().nonnegative() }).parse(data).accepted
  }
  const { data } =
    action === 'delete'
      ? await client.delete<unknown>(path)
      : await client.patch<unknown>(path, { disabled: action === 'disable' })
  z.object({ status: z.literal('ok') }).parse(data)
}

export type PrivateKeyAction = 'read' | 'rotate' | 'create' | 'revoke'
export async function requestPrivateKey(
  session: PrivateSession,
  credentialId: string | null,
  action: PrivateKeyAction,
) {
  const path =
    credentialId === null
      ? '/private-pool/key'
      : '/credentials/' + encodeURIComponent(credentialId) + '/key'
  const client = privateClient(session)
  if (credentialId !== null && (action === 'create' || action === 'revoke'))
    throw new Error('dedicated_api_key')
  if (action === 'revoke') {
    const { data } = await client.delete<unknown>(path)
    z.object({ status: z.literal('ok') }).parse(data)
    return null
  }
  const { data } =
    action === 'read'
      ? await client.get<unknown>(path)
      : await client.post<unknown>(action === 'rotate' ? path + '/rotate' : path)
  return z
    .object({
      id: z.number().int().positive(),
      key_type: z.literal(credentialId === null ? 'private_pool' : 'dedicated'),
      api_key: z.string().min(1),
    })
    .transform((key) => ({ id: key.id, secret: key.api_key }))
    .parse(data)
}

export async function startPrivateLogin(
  session: PrivateSession,
  request: { provider: string } | { credentialId: string },
) {
  const client = privateClient(session)
  const { data } =
    'credentialId' in request
      ? await client.post<unknown>(
          '/credentials/' + encodeURIComponent(request.credentialId) + '/reauthorize',
          {},
          { timeout: 35000 },
        )
      : await client.post<unknown>(
          '/oauth/start',
          { provider: request.provider },
          { timeout: 35000 },
        )
  return login.parse(data)
}

export async function readPrivateLogin(
  session: PrivateSession,
  state: string,
  signal?: AbortSignal,
) {
  const { data } = await privateClient(session).get<unknown>('/oauth/status', {
    params: { state },
    signal,
  })
  return loginStatus.parse(data)
}

export async function cancelPrivateLogin(session: PrivateSession, state: string) {
  const { data } = await privateClient(session).delete<unknown>('/oauth/session', {
    params: { state },
  })
  z.object({ status: z.literal('ok') }).parse(data)
}

export function matchesPrivateCallback(state: string, redirectUrl: string) {
  try {
    const url = new URL(redirectUrl)
    const params = url.searchParams
    return (
      url.protocol === 'http:' &&
      !url.username &&
      !url.password &&
      !url.hash &&
      params.getAll('state').length === 1 &&
      params.get('state') === state &&
      params.getAll('code').length + params.getAll('error').length === 1 &&
      Boolean(params.get('code')?.trim() || params.get('error')?.trim())
    )
  } catch {
    return false
  }
}

export async function submitPrivateCallback(
  session: PrivateSession,
  state: string,
  redirectUrl: string,
) {
  const { data } = await privateClient(session).post<unknown>(
    '/oauth/callback',
    { state, redirect_url: redirectUrl.trim() },
    { timeout: 65000 },
  )
  return loginStatus.parse(data)
}
