export interface PropertyItem {
  id: string
  slug: string
  name: string
  name_sw: string | null
  description: string
  description_sw: string | null
  city: string
  location: string
  region: string | null
  amenities: string[]
  room_types: string | null
  price_per_night: number
  currency: string
  price_display: string | null
  images: string[]
  latitude: number | null
  longitude: number | null
  available: boolean
  featured: boolean
  published: boolean
  max_guests: number
  bedrooms: number | null
  bathrooms: number | null
}

export interface PropertyRating {
  propertyId: string
  average: number
  count: number
}

export interface CynocashBalance {
  balance: number
  transactionCount: number
}
