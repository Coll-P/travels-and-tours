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

export interface ListingVerificationRow {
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
  created_at: string
  updated_at: string
}

export interface ListingVerificationSummary extends ListingVerificationRow {
  listing_name: string
  listing_slug: string
  host_id: string | null
  host_name: string | null
  host_email: string | null
  host_phone: string | null
  city: string | null
  listing_type_label: string
  days_waiting: number
  working_days_waiting: number
  priority: 'normal' | 'amber' | 'red'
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

export const QUEUE_STATUSES: ListingVerificationStatus[] = [
  'pending_review',
  'under_review',
  'info_requested',
]

export const REJECTION_REASONS: ListingRejectionReason[] = [
  'poor_photo_quality',
  'inaccurate_location',
  'incomplete_description',
  'suspected_fake',
  'policy_violation',
  'other',
]

export function workingDaysBetween(start: Date, end: Date): number {
  let count = 0
  const cursor = new Date(start)
  cursor.setHours(0, 0, 0, 0)
  const endDay = new Date(end)
  endDay.setHours(0, 0, 0, 0)

  while (cursor < endDay) {
    cursor.setDate(cursor.getDate() + 1)
    const day = cursor.getDay()
    if (day !== 0 && day !== 6) count += 1
  }

  return count
}

export function calendarDaysBetween(start: Date, end: Date): number {
  const ms = end.getTime() - start.getTime()
  return Math.max(0, Math.floor(ms / (1000 * 60 * 60 * 24)))
}

export function computePriority(workingDays: number): 'normal' | 'amber' | 'red' {
  if (workingDays >= 3) return 'red'
  if (workingDays >= 2) return 'amber'
  return 'normal'
}

export function listingTypeLabel(type: VerifiableListingType): string {
  switch (type) {
    case 'property':
      return 'B&B'
    case 'tour':
      return 'Tour'
    case 'safari':
      return 'Safari'
    case 'event':
      return 'Event'
    case 'package':
      return 'Package'
    default:
      return type
  }
}
