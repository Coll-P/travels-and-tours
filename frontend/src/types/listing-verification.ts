export type VerifiableListingType = 'property' | 'tour' | 'safari' | 'event' | 'package'

export type ListingVerificationStatus =
  | 'pending_review'
  | 'under_review'
  | 'info_requested'
  | 'approved_live'
  | 'approved_hidden'
  | 'rejected'
  | 'suspended'

export type ListingRejectionReason =
  | 'poor_photo_quality'
  | 'inaccurate_location'
  | 'incomplete_description'
  | 'suspected_fake'
  | 'policy_violation'
  | 'other'

export type VerificationPriority = 'normal' | 'amber' | 'red'

export interface ListingVerificationSummary {
  id: string
  listing_type: VerifiableListingType
  listing_id: string
  status: ListingVerificationStatus
  submitted_at: string
  under_review_at: string | null
  reviewed_at: string | null
  reviewed_by: string | null
  rejection_reason: ListingRejectionReason | null
  rejection_note: string | null
  info_request_message: string | null
  admin_notes: string | null
  removed_image_urls: string[]
  corrected_latitude: number | null
  corrected_longitude: number | null
  host_resubmitted: boolean
  escalation_sent_at: string | null
  listing_name: string
  listing_slug: string
  host_id: string | null
  host_name: string | null
  host_email: string | null
  city: string | null
  listing_type_label: string
  days_waiting: number
  working_days_waiting: number
  priority: VerificationPriority
}

export interface ListingVerificationDetail extends ListingVerificationSummary {
  description: string | null
  description_sw: string | null
  location: string | null
  latitude: number | null
  longitude: number | null
  price_display: string | null
  images: string[]
  amenities: string[]
  extra: Record<string, unknown>
  reviewer_name: string | null
}
