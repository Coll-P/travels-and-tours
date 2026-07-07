import type { ItineraryStop, RouteStop, SafariDestinationKey, SafariItem } from '@/types/content'

export const TANZANIA_MAP_CENTER = { lng: 34.888, lat: -6.369, zoom: 5.2 }

export interface SafariDestinationPin {
  key: SafariDestinationKey
  slug: string
  label: string
  tagline: string
  lng: number
  lat: number
}

export const SAFARI_DESTINATION_PINS: SafariDestinationPin[] = [
  {
    key: 'mafia',
    slug: 'mafia-hippo-safari',
    label: 'Mafia Island',
    tagline: 'Hippo boat safaris & mangroves',
    lng: 39.663,
    lat: -7.915,
  },
  {
    key: 'serengeti',
    slug: 'serengeti-great-migration',
    label: 'Serengeti',
    tagline: 'Great Migration & Big Five',
    lng: 34.833,
    lat: -2.333,
  },
  {
    key: 'kilimanjaro',
    slug: 'kilimanjaro-machame-route',
    label: 'Kilimanjaro',
    tagline: 'Machame, Lemosho & Marangu routes',
    lng: 37.355,
    lat: -3.067,
  },
  {
    key: 'manyara',
    slug: 'lake-manyara-day-safari',
    label: 'Lake Manyara',
    tagline: 'Tree-climbing lions & flamingos',
    lng: 35.815,
    lat: -3.548,
  },
]

export function safariImages(safari: SafariItem): string[] {
  if (safari.images?.length) return safari.images
  return safari.image_url ? [safari.image_url] : []
}

export function safariItinerary(safari: SafariItem): ItineraryStop[] {
  if (Array.isArray(safari.itinerary) && safari.itinerary.length > 0) {
    return safari.itinerary
  }

  return Array.from({ length: safari.duration_days }, (_, i) => ({
    time: `Day ${i + 1}`,
    title: i === 0 ? 'Depart' : i === safari.duration_days - 1 ? 'Return' : 'On safari',
    description: `Day ${i + 1} exploring ${safari.destination} with your Cynophel guide.`,
  }))
}

export function safariRouteStops(safari: SafariItem): RouteStop[] {
  if (Array.isArray(safari.route_stops) && safari.route_stops.length > 0) {
    return safari.route_stops
  }

  const pin = SAFARI_DESTINATION_PINS.find((p) => p.key === safari.destination_key)
  if (pin) {
    return [{ lng: pin.lng, lat: pin.lat, label: pin.label }]
  }

  return []
}

export function difficultyLevel(difficulty: string): 1 | 2 | 3 {
  const value = difficulty.toLowerCase()
  if (value.includes('challeng') || value.includes('hard')) return 3
  if (value.includes('moderate') || value.includes('medium')) return 2
  return 1
}

export function addDays(isoDate: string, days: number): string {
  const date = new Date(isoDate)
  date.setDate(date.getDate() + days)
  return date.toISOString().slice(0, 10)
}
