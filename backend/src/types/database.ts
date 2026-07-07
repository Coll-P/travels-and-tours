/**
 * Cynophel database types — mirrors PostgreSQL schema in backend/supabase/migrations/
 * Use with Supabase client: Database['public']['Tables']['bookings']['Row']
 */

export type UserRole = 'tourist' | 'host' | 'admin'
export type AccountType = 'traveler' | 'host'
export type PropertyType = 'bnb' | 'hotel' | 'villa' | 'apartment' | 'lodge' | 'guesthouse'
export type PackageType = 'honeymoon' | 'family' | 'office' | 'individual'
export type SafariDestination =
  | 'serengeti'
  | 'mafia'
  | 'kilimanjaro'
  | 'manyara'
  | 'ngorongoro'
  | 'tarangire'
  | 'other'
export type TourType = 'city' | 'day_trip' | 'week_trip'
export type BookingType =
  | 'property'
  | 'package'
  | 'safari'
  | 'tour'
  | 'flight'
  | 'event'
  | 'restaurant'
export type BookingStatus =
  | 'draft'
  | 'pending'
  | 'confirmed'
  | 'cancelled'
  | 'completed'
  | 'refunded'
export type PaymentStatus = 'pending' | 'paid' | 'failed' | 'refunded' | 'partial'
export type PaymentMethod = 'mpesa' | 'stripe' | 'card' | 'bank_transfer' | 'cash'

export interface Profile {
  id: string
  email: string
  full_name: string | null
  phone: string | null
  avatar_url: string | null
  role: UserRole
  account_type: AccountType
  locale: string
  country_code: string | null
  email_verified: boolean
  last_sign_in_at: string | null
  is_active: boolean
  created_at: string
  updated_at: string
}

export interface Property {
  id: string
  host_id: string | null
  slug: string
  name: string
  name_sw: string | null
  property_type: PropertyType
  location: string
  city: string
  region: string | null
  country: string
  latitude: number | null
  longitude: number | null
  description: string
  description_sw: string | null
  price_per_night: number
  currency: string
  price_display: string | null
  amenities: string[]
  images: string[]
  max_guests: number
  bedrooms: number | null
  bathrooms: number | null
  room_types: string | null
  check_in_time: string | null
  check_out_time: string | null
  available: boolean
  featured: boolean
  published: boolean
  created_at: string
  updated_at: string
}

export interface Package {
  id: string
  slug: string
  title: string
  title_sw: string | null
  description: string
  description_sw: string | null
  package_type: string
  duration: string
  duration_days: number | null
  inclusions: string[]
  exclusions: string[]
  price_per_person: string
  price: number | null
  currency: string
  images: string[]
  image_url: string | null
  active: boolean
  featured: boolean
  published: boolean
  max_group_size: number | null
  created_at: string
  updated_at: string
}

export interface Safari {
  id: string
  slug: string
  title: string
  title_sw: string | null
  description: string
  description_sw: string | null
  destination: string
  destination_key: SafariDestination | null
  duration_days: number
  difficulty: string
  best_season: string
  price_display: string
  price: number | null
  currency: string
  highlights: string[]
  images: string[]
  image_url: string | null
  featured: boolean
  published: boolean
  max_group_size: number | null
  created_at: string
  updated_at: string
}

export interface Event {
  id: string
  slug: string
  title: string
  title_sw: string | null
  description: string
  description_sw: string | null
  category: string
  venue: string
  location: string
  city: string | null
  start_date: string
  end_date: string | null
  image_url: string | null
  images: string[]
  ticket_url: string | null
  source_url: string | null
  featured: boolean
  published: boolean
  created_at: string
  updated_at: string
}

export interface Tour {
  id: string
  slug: string
  title: string
  title_sw: string | null
  description: string
  description_sw: string | null
  tour_type: TourType | null
  duration: string
  duration_hours: number | null
  meeting_point: string
  location: string
  group_size: string
  guide_languages: string[]
  inclusions: string[]
  highlights: string[]
  price_display: string
  price: number | null
  currency: string
  images: string[]
  image_url: string | null
  featured: boolean
  published: boolean
  created_at: string
  updated_at: string
}

export interface Flight {
  id: string
  slug: string
  airline: string
  flight_number: string | null
  origin_code: string
  origin_city: string
  destination_code: string
  destination_city: string
  departure_at: string
  arrival_at: string
  price: number
  currency: string
  seats_available: number
  baggage_allowance: Record<string, unknown>
  active: boolean
  created_at: string
  updated_at: string
}

export interface Booking {
  id: string
  booking_number: string
  user_id: string
  booking_type: BookingType
  reference_id: string
  start_date: string
  end_date: string | null
  guests: number
  total_price: number
  currency: string
  status: BookingStatus
  payment_status: PaymentStatus
  contact_name: string | null
  contact_email: string | null
  contact_phone: string | null
  special_requests: string | null
  metadata: Record<string, unknown>
  cancelled_at: string | null
  confirmed_at: string | null
  created_at: string
  updated_at: string
}

export interface Payment {
  id: string
  booking_id: string
  amount: number
  currency: string
  method: PaymentMethod
  transaction_id: string | null
  provider_reference: string | null
  status: PaymentStatus
  provider_response: Record<string, unknown>
  paid_at: string | null
  created_at: string
  updated_at: string
}

export interface Restaurant {
  id: string
  host_id: string | null
  slug: string
  name: string
  name_sw: string | null
  cuisine: string
  description: string
  description_sw: string | null
  location: string
  city: string
  latitude: number | null
  longitude: number | null
  price_range: string
  features: string[]
  lunch_hours: string | null
  images: string[]
  accepts_reservations: boolean
  accepts_online_orders: boolean
  active: boolean
  featured: boolean
  created_at: string
  updated_at: string
}

export interface Review {
  id: string
  user_id: string
  booking_id: string | null
  reviewable_type: BookingType
  reviewable_id: string
  rating: number
  title: string | null
  comment: string | null
  published: boolean
  created_at: string
  updated_at: string
}

export interface Favorite {
  id: string
  user_id: string
  item_type: BookingType
  item_id: string
  created_at: string
}

export interface CynocashEntry {
  id: string
  user_id: string
  points: number
  reason: string
  booking_id: string | null
  created_at: string
}
