export type HostAccountStatus =
  | 'pending_verification'
  | 'verified_active'
  | 'subscription_lapsed'
  | 'licence_expired'
  | 'suspended'
  | 'banned'

export type HostSubscriptionTier = 'basic' | 'standard' | 'premium'

export type HostCheckStatus = 'not_submitted' | 'pending' | 'verified' | 'rejected'

export interface HostAccountSummary {
  id: string
  profile_id: string
  account_status: HostAccountStatus
  identity_document_url: string | null
  identity_document_type: 'national_id' | 'passport' | null
  identity_status: HostCheckStatus
  identity_rejection_note: string | null
  business_registration_url: string | null
  business_registration_expiry: string | null
  business_status: HostCheckStatus
  business_rejection_note: string | null
  tourism_licence_number: string | null
  tourism_licence_expiry: string | null
  licence_status: HostCheckStatus
  licence_rejection_note: string | null
  subscription_tier: HostSubscriptionTier
  subscription_amount: number | null
  subscription_currency: string
  subscription_paid_at: string | null
  subscription_renews_at: string | null
  subscription_payment_method: string | null
  subscription_status: HostCheckStatus
  approved_at: string | null
  admin_notes: string | null
  suspension_reason: string | null
  ban_reason: string | null
  submitted_at: string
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

export interface HostAccountAlerts {
  licenceExpiring: HostAccountSummary[]
  subscriptionRenewing: HostAccountSummary[]
  subscriptionOverdue: HostAccountSummary[]
}
