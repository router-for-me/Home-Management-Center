import { type UserAccount, fetchUserMe, normalizeUserAccount } from '@/lib/api/user/auth'
import { type UserSessionInput, createUserClient, toUserApiError } from '@/lib/api/user/client'

type UnknownRecord = Record<string, unknown>

function isRecord(value: unknown): value is UnknownRecord {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

export async function updateUserEmail(
  session: Required<Pick<UserSessionInput, 'token'>> & UserSessionInput,
  email: string,
): Promise<UserAccount> {
  const client = createUserClient(session)

  try {
    const response = await client.put<unknown>('/email', { email: email.trim() })
    const record = isRecord(response.data) ? response.data : {}
    return normalizeUserAccount(record.user)
  } catch (error) {
    throw toUserApiError(error)
  }
}

export async function unlinkUserEmail(
  session: Required<Pick<UserSessionInput, 'token'>> & UserSessionInput,
) {
  try {
    const { data } = await createUserClient(session).delete<unknown>('/email')
    const user = isRecord(data) && isRecord(data.user) ? data.user : null
    const account =
      user &&
      isRecord(user.email_status) &&
      user.email_status.configured === false &&
      user.id != null
        ? normalizeUserAccount(user)
        : await fetchUserMe(session)
    const raw = isRecord(account.raw) ? account.raw : null
    if (
      account.id === null ||
      !raw ||
      !isRecord(raw.email_status) ||
      raw.email_status.configured !== false ||
      account.emailStatus.configured
    )
      throw new Error('email_update_unconfirmed')
    return account
  } catch (error) {
    throw toUserApiError(error)
  }
}

export async function requestUserEmailVerification(
  session: Required<Pick<UserSessionInput, 'token'>> & UserSessionInput,
) {
  const client = createUserClient(session)

  try {
    await client.post('/email/verification', {})
  } catch (error) {
    throw toUserApiError(error)
  }
}

export async function verifyUserEmail(token: string, session: UserSessionInput = {}) {
  const client = createUserClient(session)

  try {
    await client.post('/email/verify', { token })
  } catch (error) {
    throw toUserApiError(error)
  }
}
