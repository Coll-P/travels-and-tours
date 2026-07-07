import { getDefaultHostSubscriptionPaymentMethod } from '../lib/payment-providers.js'
import { getSupabaseAdmin } from '../lib/supabase.js'
import {
  notifyHostAccountApproved,
  notifyHostAccountBanned,
  notifyHostAccountSuspended,
  notifyHostCheckRejected,
  notifyLicenceReminder,
} from './notification.service.js'
import {
  calendarDaysBetween,
  canApproveAccount,
  daysUntil,
  isChecklistComplete,
  type HostAccountRow,
  type HostAccountStatus,
  type HostAccountSummary,
  type HostCheckStatus,
  type HostSubscriptionTier,
} from '../types/host-account.js'

async function countHostListings(profileId: string): Promise<number> {
  const client = getSupabaseAdmin()
  const { count, error } = await client
    .from('properties')
    .select('id', { count: 'exact', head: true })
    .eq('host_id', profileId)
  if (error) return 0
  return count ?? 0
}

async function enrichHostAccount(
  row: HostAccountRow,
  profile: { full_name: string | null; email: string; phone: string | null },
): Promise<HostAccountSummary> {
  const listing_count = await countHostListings(row.profile_id)
  const submittedAt = new Date(row.submitted_at)

  return {
    ...row,
    full_name: profile.full_name,
    email: profile.email,
    phone: profile.phone,
    listing_count,
    days_waiting: calendarDaysBetween(submittedAt, new Date()),
    licence_expires_in_days: daysUntil(row.tourism_licence_expiry),
    subscription_renews_in_days: daysUntil(row.subscription_renews_at),
    checklist_complete: isChecklistComplete(row),
    can_approve: canApproveAccount(row),
  }
}

async function fetchProfile(profileId: string) {
  const client = getSupabaseAdmin()
  const { data, error } = await client
    .from('profiles')
    .select('full_name, email, phone')
    .eq('id', profileId)
    .maybeSingle()
  if (error || !data) throw new Error('Host profile not found')
  return data
}

async function loadSummaries(rows: HostAccountRow[]): Promise<HostAccountSummary[]> {
  const summaries: HostAccountSummary[] = []
  for (const row of rows) {
    const profile = await fetchProfile(row.profile_id)
    summaries.push(await enrichHostAccount(row, profile))
  }
  return summaries
}

export async function refreshHostAccountStatuses(): Promise<void> {
  const client = getSupabaseAdmin()
  const today = new Date().toISOString().slice(0, 10)

  await client
    .from('host_accounts')
    .update({ account_status: 'licence_expired' })
    .eq('account_status', 'verified_active')
    .not('tourism_licence_expiry', 'is', null)
    .lt('tourism_licence_expiry', today)

  await client
    .from('host_accounts')
    .update({ account_status: 'subscription_lapsed' })
    .eq('account_status', 'verified_active')
    .not('subscription_renews_at', 'is', null)
    .lt('subscription_renews_at', today)
    .eq('subscription_status', 'verified')
}

export async function listPendingHostAccounts(): Promise<HostAccountSummary[]> {
  await refreshHostAccountStatuses()
  const client = getSupabaseAdmin()
  const { data, error } = await client
    .from('host_accounts')
    .select('*')
    .eq('account_status', 'pending_verification')
    .order('submitted_at', { ascending: true })

  if (error) throw new Error(error.message)
  return loadSummaries((data ?? []) as HostAccountRow[])
}

export async function listActiveHostAccounts(search?: string): Promise<HostAccountSummary[]> {
  await refreshHostAccountStatuses()
  const client = getSupabaseAdmin()
  const { data, error } = await client
    .from('host_accounts')
    .select('*')
    .eq('account_status', 'verified_active')
    .order('approved_at', { ascending: false })

  if (error) throw new Error(error.message)
  const summaries = await loadSummaries((data ?? []) as HostAccountRow[])
  if (!search?.trim()) return summaries

  const q = search.trim().toLowerCase()
  return summaries.filter(
    (item) =>
      item.full_name?.toLowerCase().includes(q) ||
      item.email.toLowerCase().includes(q) ||
      (item.tourism_licence_number?.toLowerCase().includes(q) ?? false),
  )
}

export async function listRestrictedHostAccounts(): Promise<HostAccountSummary[]> {
  await refreshHostAccountStatuses()
  const client = getSupabaseAdmin()
  const { data, error } = await client
    .from('host_accounts')
    .select('*')
    .in('account_status', ['subscription_lapsed', 'licence_expired', 'suspended', 'banned'])
    .order('updated_at', { ascending: false })

  if (error) throw new Error(error.message)
  return loadSummaries((data ?? []) as HostAccountRow[])
}

export async function listHostAccountAlerts(): Promise<{
  licenceExpiring: HostAccountSummary[]
  subscriptionRenewing: HostAccountSummary[]
  subscriptionOverdue: HostAccountSummary[]
}> {
  await refreshHostAccountStatuses()
  const client = getSupabaseAdmin()
  const { data, error } = await client.from('host_accounts').select('*')
  if (error) throw new Error(error.message)

  const rows = (data ?? []) as HostAccountRow[]
  const summaries = await loadSummaries(rows)

  const licenceExpiring = summaries.filter((item) => {
    const days = item.licence_expires_in_days
    return days != null && days >= 0 && days <= 30 && item.account_status === 'verified_active'
  })

  const subscriptionRenewing = summaries.filter((item) => {
    const days = item.subscription_renews_in_days
    return (
      days != null &&
      days >= 0 &&
      days <= 7 &&
      item.account_status === 'verified_active'
    )
  })

  const subscriptionOverdue = summaries.filter((item) =>
    ['subscription_lapsed', 'licence_expired'].includes(item.account_status),
  )

  return { licenceExpiring, subscriptionRenewing, subscriptionOverdue }
}

export async function getHostAccountDetail(id: string): Promise<HostAccountSummary | null> {
  await refreshHostAccountStatuses()
  const client = getSupabaseAdmin()
  const { data, error } = await client.from('host_accounts').select('*').eq('id', id).maybeSingle()
  if (error) throw new Error(error.message)
  if (!data) return null

  const profile = await fetchProfile((data as HostAccountRow).profile_id)
  return enrichHostAccount(data as HostAccountRow, profile)
}

export async function getHostAccountByProfileId(profileId: string): Promise<HostAccountSummary | null> {
  const client = getSupabaseAdmin()
  const { data, error } = await client
    .from('host_accounts')
    .select('*')
    .eq('profile_id', profileId)
    .maybeSingle()
  if (error) throw new Error(error.message)
  if (!data) return null

  const profile = await fetchProfile(profileId)
  return enrichHostAccount(data as HostAccountRow, profile)
}

async function updateCheck(
  id: string,
  adminId: string,
  field: 'identity' | 'business' | 'licence' | 'subscription',
  status: HostCheckStatus,
  extra: Record<string, unknown> = {},
): Promise<HostAccountSummary> {
  const client = getSupabaseAdmin()
  const prefix =
    field === 'identity'
      ? 'identity'
      : field === 'business'
        ? 'business'
        : field === 'licence'
          ? 'licence'
          : 'subscription'

  const patch: Record<string, unknown> = {
    [`${prefix}_status`]: status,
    ...extra,
  }

  if (status === 'verified') {
    if (field !== 'subscription') {
      patch[`${prefix}_verified_at`] = new Date().toISOString()
      patch[`${prefix}_verified_by`] = adminId
      patch[`${prefix}_rejection_note`] = null
    }
  }

  if (status === 'rejected' && field !== 'subscription') {
    patch[`${prefix}_verified_at`] = null
    patch[`${prefix}_verified_by`] = adminId
  }

  const { error } = await client.from('host_accounts').update(patch).eq('id', id)
  if (error) throw new Error(error.message)

  const detail = await getHostAccountDetail(id)
  if (!detail) throw new Error('Host account not found')
  return detail
}

export async function verifyHostIdentity(id: string, adminId: string) {
  return updateCheck(id, adminId, 'identity', 'verified')
}

export async function rejectHostIdentity(id: string, adminId: string, note?: string) {
  const detail = await updateCheck(id, adminId, 'identity', 'rejected', {
    identity_rejection_note: note ?? null,
  })
  void notifyHostCheckRejected({
    hostEmail: detail.email,
    hostPhone: detail.phone,
    checkLabel: 'identity',
    note,
  })
  return detail
}

export async function verifyHostBusiness(id: string, adminId: string) {
  return updateCheck(id, adminId, 'business', 'verified')
}

export async function rejectHostBusiness(id: string, adminId: string, note?: string) {
  const detail = await updateCheck(id, adminId, 'business', 'rejected', {
    business_rejection_note: note ?? null,
  })
  void notifyHostCheckRejected({
    hostEmail: detail.email,
    hostPhone: detail.phone,
    checkLabel: 'business registration',
    note,
  })
  return detail
}

export async function verifyHostLicence(
  id: string,
  adminId: string,
  input: { tourism_licence_number?: string; tourism_licence_expiry?: string },
) {
  return updateCheck(id, adminId, 'licence', 'verified', {
    tourism_licence_number: input.tourism_licence_number,
    tourism_licence_expiry: input.tourism_licence_expiry,
    licence_rejection_note: null,
  })
}

export async function rejectHostLicence(id: string, adminId: string, note?: string) {
  const detail = await updateCheck(id, adminId, 'licence', 'rejected', {
    licence_rejection_note: note ?? null,
  })
  void notifyHostCheckRejected({
    hostEmail: detail.email,
    hostPhone: detail.phone,
    checkLabel: 'tourism licence',
    note,
  })
  return detail
}

export async function verifyHostSubscription(
  id: string,
  adminId: string,
  input: {
    subscription_tier?: HostSubscriptionTier
    subscription_amount?: number
    subscription_currency?: string
    subscription_paid_at?: string
    subscription_renews_at?: string
    subscription_payment_method?: string
  },
) {
  const client = getSupabaseAdmin()
  const { error } = await client
    .from('host_accounts')
    .update({
      subscription_status: 'verified',
      subscription_tier: input.subscription_tier,
      subscription_amount: input.subscription_amount,
      subscription_currency: input.subscription_currency ?? 'TZS',
      subscription_paid_at: input.subscription_paid_at ?? new Date().toISOString(),
      subscription_renews_at: input.subscription_renews_at,
      subscription_payment_method:
        input.subscription_payment_method ?? getDefaultHostSubscriptionPaymentMethod(),
    })
    .eq('id', id)

  if (error) throw new Error(error.message)

  const detail = await getHostAccountDetail(id)
  if (!detail) throw new Error('Host account not found')
  return detail
}

export async function markHostSubscriptionUnpaid(id: string) {
  const client = getSupabaseAdmin()
  const { error } = await client
    .from('host_accounts')
    .update({
      subscription_status: 'rejected',
      account_status: 'subscription_lapsed',
    })
    .eq('id', id)

  if (error) throw new Error(error.message)

  const detail = await getHostAccountDetail(id)
  if (!detail) throw new Error('Host account not found')
  return detail
}

export async function approveHostAccount(
  id: string,
  adminId: string,
  admin_notes?: string,
): Promise<HostAccountSummary> {
  const current = await getHostAccountDetail(id)
  if (!current) throw new Error('Host account not found')
  if (!canApproveAccount(current)) {
    throw new Error('Identity, licence, and subscription must be verified before approval')
  }

  const client = getSupabaseAdmin()
  const { error } = await client
    .from('host_accounts')
    .update({
      account_status: 'verified_active',
      approved_at: new Date().toISOString(),
      approved_by: adminId,
      admin_notes: admin_notes ?? current.admin_notes,
    })
    .eq('id', id)

  if (error) throw new Error(error.message)

  const detail = await getHostAccountDetail(id)
  if (!detail) throw new Error('Host account not found')

  void notifyHostAccountApproved({
    hostEmail: detail.email,
    hostPhone: detail.phone,
    hostName: detail.full_name,
  })

  return detail
}

export async function suspendHostAccount(
  id: string,
  adminId: string,
  reason: string,
): Promise<HostAccountSummary> {
  const client = getSupabaseAdmin()
  const { error } = await client
    .from('host_accounts')
    .update({
      account_status: 'suspended',
      suspended_at: new Date().toISOString(),
      suspended_by: adminId,
      suspension_reason: reason,
    })
    .eq('id', id)

  if (error) throw new Error(error.message)

  const detail = await getHostAccountDetail(id)
  if (!detail) throw new Error('Host account not found')

  void notifyHostAccountSuspended({
    hostEmail: detail.email,
    hostPhone: detail.phone,
    reason,
  })

  return detail
}

export async function banHostAccount(
  id: string,
  adminId: string,
  reason: string,
): Promise<HostAccountSummary> {
  const current = await getHostAccountDetail(id)
  if (!current) throw new Error('Host account not found')

  const client = getSupabaseAdmin()
  const { error } = await client
    .from('host_accounts')
    .update({
      account_status: 'banned',
      banned_at: new Date().toISOString(),
      banned_by: adminId,
      ban_reason: reason,
    })
    .eq('id', id)

  if (error) throw new Error(error.message)

  await client.from('properties').update({ published: false }).eq('host_id', current.profile_id)

  const detail = await getHostAccountDetail(id)
  if (!detail) throw new Error('Host account not found')

  void notifyHostAccountBanned({
    hostEmail: detail.email,
    hostPhone: detail.phone,
    reason,
  })

  return detail
}

export async function sendLicenceReminder(id: string): Promise<HostAccountSummary> {
  const client = getSupabaseAdmin()
  const { error } = await client
    .from('host_accounts')
    .update({ licence_reminder_sent_at: new Date().toISOString() })
    .eq('id', id)

  if (error) throw new Error(error.message)

  const detail = await getHostAccountDetail(id)
  if (!detail) throw new Error('Host account not found')

  void notifyLicenceReminder({
    hostEmail: detail.email,
    hostPhone: detail.phone,
    expiryDate: detail.tourism_licence_expiry,
  })

  return detail
}

export async function updateHostAccountDocuments(
  profileId: string,
  input: {
    identity_document_url?: string
    identity_document_type?: 'national_id' | 'passport'
    business_registration_url?: string
    business_registration_expiry?: string
    tourism_licence_number?: string
    tourism_licence_expiry?: string
  },
): Promise<HostAccountSummary> {
  const client = getSupabaseAdmin()
  const patch: Record<string, unknown> = { ...input }

  if (input.identity_document_url) patch.identity_status = 'pending'
  if (input.business_registration_url) patch.business_status = 'pending'
  if (input.tourism_licence_number) patch.licence_status = 'pending'

  const { data, error } = await client
    .from('host_accounts')
    .update(patch)
    .eq('profile_id', profileId)
    .select('id')
    .maybeSingle()

  if (error) throw new Error(error.message)
  if (!data) throw new Error('Host account not found')

  const detail = await getHostAccountDetail(data.id)
  if (!detail) throw new Error('Host account not found')
  return detail
}
