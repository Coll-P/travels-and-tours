import { createClient } from '@/lib/supabase/client'

export const ADMIN_LOGIN_ERROR = 'Incorrect email or password'

export async function loadAdminProfile(userId: string) {
  const { data, error } = await createClient()
    .from('profiles')
    .select('id, email, full_name, role, admin_role, is_active')
    .eq('id', userId)
    .maybeSingle()

  if (error) throw error
  return data as {
    id: string
    email: string
    full_name: string | null
    role: string
    admin_role: string | null
    is_active: boolean
  } | null
}

export function isStaffProfile(
  profile: { role?: string; admin_role?: string | null; is_active?: boolean } | null,
): boolean {
  return Boolean(
    profile?.role === 'admin' && profile.admin_role && profile.is_active !== false,
  )
}

export async function getVerifiedTotpFactor() {
  const client = createClient()
  const { data, error } = await client.auth.mfa.listFactors()
  if (error) throw error

  const totp = data.totp.find((factor) => factor.status === 'verified')
  return totp ?? null
}

/** Remove stale unverified TOTP factors so a fresh enrollment can start. */
async function clearUnverifiedTotpFactors() {
  const client = createClient()
  const { data, error } = await client.auth.mfa.listFactors()
  if (error) throw error

  // listFactors().totp only includes verified factors; unverified ones are in .all only.
  const unverified = data.all.filter(
    (factor) => factor.factor_type === 'totp' && factor.status === 'unverified',
  )
  for (const factor of unverified) {
    const { error: unenrollError } = await client.auth.mfa.unenroll({ factorId: factor.id })
    if (unenrollError) throw unenrollError
  }
}

export function totpQrCodeDataUrl(qrCode: string): string {
  if (qrCode.startsWith('data:')) return qrCode
  return `data:image/svg+xml;utf-8,${encodeURIComponent(qrCode)}`
}

export async function prepareTotpEnrollment(friendlyName = 'Cynophel Admin') {
  await clearUnverifiedTotpFactors()

  const client = createClient()
  const { data, error } = await client.auth.mfa.enroll({
    factorType: 'totp',
    friendlyName,
  })
  if (error) throw error
  return data
}

export async function startTotpChallenge(factorId: string) {
  const client = createClient()
  const { data, error } = await client.auth.mfa.challenge({ factorId })
  if (error) throw error
  return data.id
}

export async function verifyTotpCode(factorId: string, challengeId: string, code: string) {
  const client = createClient()
  const { data, error } = await client.auth.mfa.verify({
    factorId,
    challengeId,
    code,
  })
  if (error) throw error
  return data
}

export async function getAuthenticatorAssuranceLevel() {
  const client = createClient()
  const { data, error } = await client.auth.mfa.getAuthenticatorAssuranceLevel()
  if (error) throw error
  return data
}

export async function enrollTotpFactor(friendlyName = 'Cynophel Admin') {
  return prepareTotpEnrollment(friendlyName)
}

export async function verifyTotpEnrollment(factorId: string, code: string) {
  const client = createClient()
  const { data: challenge, error: challengeError } = await client.auth.mfa.challenge({
    factorId,
  })
  if (challengeError) throw challengeError

  const { data, error } = await client.auth.mfa.verify({
    factorId,
    challengeId: challenge.id,
    code,
  })
  if (error) throw error
  return data
}
