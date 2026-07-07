export type AccountType = 'traveler' | 'host'
export type UserRole = 'tourist' | 'host' | 'admin'
export type AdminRole =
  | 'super_admin'
  | 'senior_admin'
  | 'content_admin'
  | 'finance_admin'
  | 'support_admin'

export interface Profile {
  id: string
  email: string
  full_name: string | null
  phone: string | null
  avatar_url: string | null
  account_type: AccountType
  role?: UserRole
  admin_role?: AdminRole | null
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
  city?: string | null
  start_date: string
  end_date: string | null
  image_url: string | null
  ticket_url: string | null
  source_url?: string | null
  latitude?: number | null
  longitude?: number | null
  featured: boolean
  published: boolean
}

export type TourType = 'city' | 'day_trip' | 'week_trip'

export interface ItineraryStop {
  time: string
  title: string
  description?: string
}

export interface TourItem {
  id: string
  slug: string
  title: string
  title_sw: string | null
  description: string
  description_sw: string | null
  duration: string
  duration_hours?: number | null
  tour_type?: TourType | null
  meeting_point: string
  location: string
  group_size: string
  guide_languages: string[]
  inclusions: string[]
  highlights?: string[] | null
  itinerary?: ItineraryStop[] | null
  price_display: string
  price?: number | null
  currency?: string | null
  latitude?: number | null
  longitude?: number | null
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
  destination_key?: SafariDestinationKey | null
  duration_days: number
  difficulty: string
  best_season: string
  price_display: string
  price?: number | null
  currency?: string | null
  group_size?: string | null
  max_group_size?: number | null
  packing_list?: string[] | null
  highlights?: string[] | null
  itinerary?: ItineraryStop[] | null
  route_stops?: RouteStop[] | null
  map_center_lat?: number | null
  map_center_lng?: number | null
  images?: string[] | null
  image_url: string | null
  fixed_departure?: boolean | null
  featured: boolean
  published: boolean
}

export type SafariDestinationKey = 'mafia' | 'serengeti' | 'kilimanjaro' | 'manyara'

export interface RouteStop {
  lng: number
  lat: number
  label: string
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
