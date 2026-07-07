export type HostAccountStatus =
  | 'pending_verification'
  | 'verified_active'
  | 'subscription_lapsed'
  | 'licence_expired'
  | 'suspended'
  | 'banned'

export type HostSubscriptionTier = 'basic' | 'standard' | 'premium'

export type HostCheckStatus = 'not_submitted' | 'pending' | 'verified' | 'rejected'

export interface HostAccountRow {
  id: string
  profile_id: string
  account_status: HostAccountStatus
  identity_document_url: string | null
  identity_document_type: 'national_id' | 'passport' | null
  identity_status: HostCheckStatus
  identity_verified_at: string | null
  identity_verified_by: string | null
  identity_rejection_note: string | null
  business_registration_url: string | null
  business_registration_expiry: string | null
  business_status: HostCheckStatus
  business_verified_at: string | null
  business_verified_by: string | null
  business_rejection_note: string | null
  tourism_licence_number: string | null
  tourism_licence_expiry: string | null
  licence_status: HostCheckStatus
  licence_verified_at: string | null
  licence_verified_by: string | null
  licence_rejection_note: string | null
  subscription_tier: HostSubscriptionTier
  subscription_amount: number | null
  subscription_currency: string
  subscription_paid_at: string | null
  subscription_renews_at: string | null
  subscription_payment_method: string | null
  subscription_status: HostCheckStatus
  approved_at: string | null
  approved_by: string | null
  admin_notes: string | null
  suspended_at: string | null
  suspended_by: string | null
  suspension_reason: string | null
  banned_at: string | null
  banned_by: string | null
  ban_reason: string | null
  licence_reminder_sent_at: string | null
  submitted_at: string
  created_at: string
  updated_at: string
}

export interface HostAccountSummary extends HostAccountRow {
  full_name: string | null
  email: string
  phone: string | null
  listing_count: number
  days_waiting: number
  licence_expires_in_days: number | null
  subscription_renews_in_days: number | null
  checklist_complete: boolean
  can_approve: boolean
}

export const HOST_ACCOUNT_STATUSES: HostAccountStatus[] = [
  'pending_verification',
  'verified_active',
  'subscription_lapsed',
  'licence_expired',
  'suspended',
  'banned',
]

export const HOST_SUBSCRIPTION_TIERS: HostSubscriptionTier[] = ['basic', 'standard', 'premium']

export const HOST_CHECK_STATUSES: HostCheckStatus[] = [
  'not_submitted',
  'pending',
  'verified',
  'rejected',
]

export function daysUntil(dateStr: string | null): number | null {
  if (!dateStr) return null
  const target = new Date(dateStr)
  const today = new Date()
  today.setHours(0, 0, 0, 0)
  target.setHours(0, 0, 0, 0)
  return Math.ceil((target.getTime() - today.getTime()) / (1000 * 60 * 60 * 24))
}

export function calendarDaysBetween(start: Date, end: Date): number {
  const ms = end.getTime() - start.getTime()
  return Math.max(0, Math.floor(ms / (1000 * 60 * 60 * 24)))
}

export function isChecklistComplete(row: HostAccountRow): boolean {
  return (
    row.identity_status === 'verified' &&
    row.licence_status === 'verified' &&
    row.subscription_status === 'verified' &&
    (row.business_registration_url == null || row.business_status === 'verified')
  )
}

export function canApproveAccount(row: HostAccountRow): boolean {
  return isChecklistComplete(row) && row.account_status === 'pending_verification'
}
