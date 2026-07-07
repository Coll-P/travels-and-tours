import type { BnbItem } from '@/types/content'
import type { PropertyItem } from '@/types/property'

export const FILTER_CITIES = [
  { key: 'mafia', label: 'Mafia', match: ['mafia'] },
  { key: 'nyamba', label: 'Nyamba', match: ['nyamba'] },
  { key: 'lindi', label: 'Lindi', match: ['lindi'] },
  { key: 'dar', label: 'Dar es Salaam', match: ['dar es salaam', 'dar'] },
] as const

export const PRICE_RANGES = [
  { key: 'any', labelKey: 'properties.priceAny', min: 0, max: Infinity },
  { key: 'under50', labelKey: 'properties.priceUnder50', min: 0, max: 50 },
  { key: '50to100', labelKey: 'properties.price50to100', min: 50, max: 100 },
  { key: 'over100', labelKey: 'properties.priceOver100', min: 100, max: Infinity },
] as const

export const CITY_COORDS: Record<string, { lat: number; lng: number }> = {
  'Mafia Island': { lat: -7.915, lng: 39.663 },
  Mafia: { lat: -7.915, lng: 39.663 },
  Nyamba: { lat: -10.316, lng: 39.283 },
  Lindi: { lat: -9.996, lng: 39.716 },
  'Dar es Salaam': { lat: -6.792, lng: 39.208 },
}

export function parsePriceLabel(label: string): number {
  const match = label.replace(/,/g, '').match(/(\d+(?:\.\d+)?)/)
  return match ? Number(match[1]) : 0
}

export function formatPrice(amount: number, currency = 'USD'): string {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency,
    maximumFractionDigits: 0,
  }).format(amount)
}

function amenitiesFromJson(value: unknown): string[] {
  if (Array.isArray(value)) {
    return value.map(String)
  }
  if (typeof value === 'string') {
    try {
      const parsed = JSON.parse(value) as unknown
      if (Array.isArray(parsed)) return parsed.map(String)
    } catch {
      return []
    }
  }
  return []
}

export function mapDbProperty(row: Record<string, unknown>): PropertyItem {
  const amenities = amenitiesFromJson(row.amenities)
  const images = Array.isArray(row.images)
    ? (row.images as string[])
  : row.image_url
      ? [String(row.image_url)]
      : []

  return {
    id: String(row.id),
    slug: String(row.slug),
    name: String(row.name ?? row.title ?? ''),
    name_sw: (row.name_sw as string | null) ?? (row.title_sw as string | null) ?? null,
    description: String(row.description),
    description_sw: (row.description_sw as string | null) ?? null,
    city: String(row.city),
    location: String(row.location),
    region: (row.region as string | null) ?? null,
    amenities,
    room_types: (row.room_types as string | null) ?? null,
    price_per_night: Number(row.price_per_night) || parsePriceLabel(String(row.price_display ?? row.price_per_night ?? '0')),
    currency: String(row.currency ?? 'USD'),
    price_display: (row.price_display as string | null) ?? null,
    images,
    latitude: row.latitude != null ? Number(row.latitude) : (CITY_COORDS[String(row.city)]?.lat ?? null),
    longitude: row.longitude != null ? Number(row.longitude) : (CITY_COORDS[String(row.city)]?.lng ?? null),
    available: row.available !== false,
    featured: Boolean(row.featured),
    published: row.published !== false,
    max_guests: Number(row.max_guests) || 2,
    bedrooms: row.bedrooms != null ? Number(row.bedrooms) : null,
    bathrooms: row.bathrooms != null ? Number(row.bathrooms) : null,
  }
}

export function bnbToProperty(item: BnbItem): PropertyItem {
  const price = parsePriceLabel(item.price_per_night)
  const coords = CITY_COORDS[item.city]

  return {
    id: item.id,
    slug: item.slug,
    name: item.title,
    name_sw: item.title_sw,
    description: item.description,
    description_sw: item.description_sw,
    city: item.city,
    location: item.location,
    region: null,
    amenities: item.amenities,
    room_types: item.room_types,
    price_per_night: price,
    currency: 'USD',
    price_display: item.price_per_night,
    images: item.image_url ? [item.image_url] : [],
    latitude: coords?.lat ?? null,
    longitude: coords?.lng ?? null,
    available: true,
    featured: item.featured,
    published: item.published,
    max_guests: 2,
    bedrooms: null,
    bathrooms: null,
  }
}

export function propertyDisplayPrice(property: PropertyItem): string {
  return property.price_display ?? `From ${formatPrice(property.price_per_night, property.currency)} / night`
}

export function cityMatchesFilter(city: string, filterKey: string): boolean {
  if (filterKey === 'all') return true
  const entry = FILTER_CITIES.find((c) => c.key === filterKey)
  if (!entry) return true
  const normalized = city.toLowerCase()
  return entry.match.some((part) => normalized.includes(part))
}

export interface PropertyFilters {
  search: string
  city: string
  priceRange: string
  checkIn: string
  checkOut: string
}

export function filterProperties(list: PropertyItem[], filters: PropertyFilters): PropertyItem[] {
  return list.filter((property) => {
    if (!property.available) return false

    if (filters.city !== 'all' && !cityMatchesFilter(property.city, filters.city)) {
      return false
    }

    const range = PRICE_RANGES.find((r) => r.key === filters.priceRange) ?? PRICE_RANGES[0]
    if (property.price_per_night < range.min || property.price_per_night > range.max) {
      return false
    }

    if (filters.search.trim()) {
      const q = filters.search.trim().toLowerCase()
      const haystack = [property.name, property.name_sw, property.city, property.location, property.description]
        .filter(Boolean)
        .join(' ')
        .toLowerCase()
      if (!haystack.includes(q)) return false
    }

    if (filters.checkIn && filters.checkOut) {
      const checkIn = new Date(filters.checkIn)
      const checkOut = new Date(filters.checkOut)
      if (!Number.isNaN(checkIn.getTime()) && !Number.isNaN(checkOut.getTime()) && checkOut <= checkIn) {
        return false
      }
    }

    return true
  })
}
