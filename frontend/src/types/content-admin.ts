export type ContentType =
  | 'property'
  | 'event'
  | 'tour'
  | 'safari'
  | 'package'
  | 'restaurant'

export type ContentStatusFilter = 'all' | 'live' | 'draft' | 'featured'

export interface ContentSummary {
  propertyCount: number
  eventCount: number
  tourCount: number
  safariCount: number
  packageCount: number
  restaurantCount: number
  liveCount: number
  draftCount: number
}

export interface ContentListItem {
  id: string
  type: ContentType
  slug: string
  title: string
  city: string | null
  is_live: boolean
  featured: boolean
  created_at: string
  updated_at: string | null
  meta: string | null
}

export interface ContentDetail {
  id: string
  type: ContentType
  slug: string
  title: string
  title_sw: string | null
  description: string
  description_sw: string | null
  city: string | null
  location: string | null
  is_live: boolean
  featured: boolean
  price: number | null
  currency: string | null
  image_url: string | null
  images: string[]
  created_at: string
  updated_at: string | null
  extra: Record<string, unknown>
}

export interface ContentUpsertInput {
  slug?: string
  title: string
  title_sw?: string | null
  description: string
  description_sw?: string | null
  city?: string | null
  location?: string | null
  is_live?: boolean
  featured?: boolean
  price?: number | null
  currency?: string | null
  image_url?: string | null
  images?: string[]
  extra?: Record<string, unknown>
}

export interface PropertyAvailabilityBlock {
  id: string
  start_date: string
  end_date: string
  block_reason: string
  booking_id: string | null
  notes: string | null
  created_at: string
}

export interface ContentListFilters {
  type: ContentType
  status?: ContentStatusFilter
  search?: string
}
