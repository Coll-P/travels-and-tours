export type AccountType = 'traveler' | 'host'

export interface Profile {
  id: string
  email: string
  full_name: string | null
  phone: string | null
  avatar_url: string | null
  account_type: AccountType
  created_at: string
  updated_at: string
}

export interface EventItem {
  id: string
  slug: string
  title: string
  title_sw: string | null
  description: string
  description_sw: string | null
  category: string
  venue: string
  location: string
  start_date: string
  end_date: string | null
  image_url: string | null
  ticket_url: string | null
  featured: boolean
  published: boolean
}

export interface TourItem {
  id: string
  slug: string
  title: string
  title_sw: string | null
  description: string
  description_sw: string | null
  duration: string
  meeting_point: string
  location: string
  group_size: string
  guide_languages: string[]
  inclusions: string[]
  price_display: string
  image_url: string | null
  featured: boolean
  published: boolean
}

export interface SafariItem {
  id: string
  slug: string
  title: string
  title_sw: string | null
  description: string
  description_sw: string | null
  destination: string
  duration_days: number
  difficulty: string
  best_season: string
  price_display: string
  image_url: string | null
  featured: boolean
  published: boolean
}

export interface BnbItem {
  id: string
  slug: string
  title: string
  title_sw: string | null
  description: string
  description_sw: string | null
  city: string
  location: string
  amenities: string[]
  room_types: string
  price_per_night: string
  image_url: string | null
  featured: boolean
  published: boolean
}

export interface PackageItem {
  id: string
  slug: string
  title: string
  title_sw: string | null
  description: string
  description_sw: string | null
  package_type: string
  duration: string
  inclusions: string[]
  exclusions: string[]
  price_per_person: string
  image_url: string | null
  featured: boolean
  published: boolean
}

export interface FlightRouteItem {
  id: string
  slug: string
  title: string
  description: string
  origin: string
  destination: string
  airlines: string[]
  image_url: string | null
  published: boolean
}

export type ContentItem =
  | EventItem
  | TourItem
  | SafariItem
  | BnbItem
  | PackageItem
