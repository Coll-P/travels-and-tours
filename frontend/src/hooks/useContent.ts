import { useQuery } from '@tanstack/react-query'
import {
  SEED_BNB,
  SEED_EVENTS,
  SEED_FLIGHT_ROUTES,
  SEED_PACKAGES,
  SEED_SAFARIS,
  SEED_TOURS,
  findBySlug,
} from '@/data/seed'
import { bnbToProperty, mapDbProperty } from '@/lib/properties'
import { isSupabaseConfigured, requireSupabase } from '@/lib/supabase'
import { apiFetch } from '@/lib/api'
import { fetchReviewSummaries } from '@/lib/reviews'
import type {
  BnbItem,
  EventItem,
  FlightRouteItem,
  PackageItem,
  SafariItem,
  TourItem,
} from '@/types/content'
import type { PropertyItem, PropertyRating } from '@/types/property'

async function fetchTable<T>(table: string, orderBy?: string): Promise<T[]> {
  if (!isSupabaseConfigured()) {
    return []
  }

  let query = requireSupabase().from(table).select('*').eq('published', true)
  if (orderBy) {
    query = query.order(orderBy, { ascending: true })
  }
  const { data, error } = await query
  if (error) throw error
  return (data ?? []) as T[]
}

async function fetchBySlug<T>(table: string, slug: string): Promise<T | null> {
  if (!isSupabaseConfigured()) {
    return null
  }

  const { data, error } = await requireSupabase()
    .from(table)
    .select('*')
    .eq('slug', slug)
    .eq('published', true)
    .maybeSingle()

  if (error) throw error
  return data as T | null
}

export function useEvents() {
  return useQuery({
    queryKey: ['events'],
    staleTime: 30 * 60 * 1000,
    queryFn: async () => {
      try {
        const res = await apiFetch<{ items: EventItem[] }>('/api/v1/content/events')
        if (res.items?.length) return res.items
      } catch {
        // Fall back to direct Supabase / seed when API unavailable
      }
      const remote = await fetchTable<EventItem>('events', 'start_date')
      return remote.length > 0 ? remote : SEED_EVENTS
    },
  })
}

export function useEvent(slug: string) {
  return useQuery({
    queryKey: ['events', slug],
    queryFn: async () => {
      const remote = await fetchBySlug<EventItem>('events', slug)
      return remote ?? findBySlug(SEED_EVENTS, slug) ?? null
    },
    enabled: Boolean(slug),
  })
}

export function useTours() {
  return useQuery({
    queryKey: ['tours'],
    queryFn: async () => {
      const remote = await fetchTable<TourItem>('tours', 'title')
      return remote.length > 0 ? remote : SEED_TOURS
    },
  })
}

export function useTour(slug: string) {
  return useQuery({
    queryKey: ['tours', slug],
    queryFn: async () => {
      const remote = await fetchBySlug<TourItem>('tours', slug)
      return remote ?? findBySlug(SEED_TOURS, slug) ?? null
    },
    enabled: Boolean(slug),
  })
}

export function useSafaris() {
  return useQuery({
    queryKey: ['safaris'],
    queryFn: async () => {
      const remote = await fetchTable<SafariItem>('safaris', 'title')
      return remote.length > 0 ? remote : SEED_SAFARIS
    },
  })
}

export function useSafari(slug: string) {
  return useQuery({
    queryKey: ['safaris', slug],
    queryFn: async () => {
      const remote = await fetchBySlug<SafariItem>('safaris', slug)
      return remote ?? findBySlug(SEED_SAFARIS, slug) ?? null
    },
    enabled: Boolean(slug),
  })
}

export function useBnbListings() {
  return useQuery({
    queryKey: ['bnb'],
    queryFn: async () => {
      const remote = await fetchTable<BnbItem>('bnb_listings', 'title')
      return remote.length > 0 ? remote : SEED_BNB
    },
  })
}

export function useBnbListing(slug: string) {
  return useQuery({
    queryKey: ['bnb', slug],
    queryFn: async () => {
      const remote = await fetchBySlug<BnbItem>('bnb_listings', slug)
      return remote ?? findBySlug(SEED_BNB, slug) ?? null
    },
    enabled: Boolean(slug),
  })
}

async function fetchProperties(): Promise<PropertyItem[]> {
  if (!isSupabaseConfigured()) {
    return SEED_BNB.map(bnbToProperty)
  }

  const { data, error } = await requireSupabase()
    .from('properties')
    .select('*')
    .eq('published', true)
    .eq('property_type', 'bnb')
    .order('name', { ascending: true })

  if (error) {
    const fallback = await fetchTable<BnbItem>('bnb_listings', 'title')
    if (fallback.length > 0) {
      return fallback.map(bnbToProperty)
    }
    throw error
  }

  if (!data?.length) {
    return SEED_BNB.map(bnbToProperty)
  }

  return data.map((row) => mapDbProperty(row as Record<string, unknown>))
}

async function fetchPropertyBySlug(slug: string): Promise<PropertyItem | null> {
  if (!isSupabaseConfigured()) {
    const seed = findBySlug(SEED_BNB, slug)
    return seed ? bnbToProperty(seed) : null
  }

  const { data, error } = await requireSupabase()
    .from('properties')
    .select('*')
    .eq('slug', slug)
    .eq('published', true)
    .maybeSingle()

  if (error) throw error
  if (data) return mapDbProperty(data as Record<string, unknown>)

  const legacy = await fetchBySlug<BnbItem>('bnb_listings', slug)
  if (legacy) return bnbToProperty(legacy)

  const seed = findBySlug(SEED_BNB, slug)
  return seed ? bnbToProperty(seed) : null
}

async function fetchPropertyRatings(): Promise<Record<string, PropertyRating>> {
  if (!isSupabaseConfigured()) return {}

  const { data, error } = await requireSupabase()
    .from('reviews')
    .select('reviewable_id, rating')
    .eq('reviewable_type', 'property')
    .eq('published', true)

  if (error || !data?.length) return {}

  const map: Record<string, { total: number; count: number }> = {}
  for (const row of data) {
    const id = row.reviewable_id as string
    if (!map[id]) map[id] = { total: 0, count: 0 }
    map[id].total += row.rating as number
    map[id].count += 1
  }

  return Object.fromEntries(
    Object.entries(map).map(([propertyId, { total, count }]) => [
      propertyId,
      { propertyId, average: total / count, count },
    ]),
  )
}

export function useProperties() {
  return useQuery({
    queryKey: ['properties'],
    queryFn: fetchProperties,
  })
}

export function useProperty(slug: string) {
  return useQuery({
    queryKey: ['properties', slug],
    queryFn: () => fetchPropertyBySlug(slug),
    enabled: Boolean(slug),
  })
}

export function usePropertyRatings() {
  return useQuery({
    queryKey: ['property-ratings'],
    queryFn: fetchPropertyRatings,
  })
}

export function usePackages() {
  return useQuery({
    queryKey: ['packages'],
    staleTime: 30 * 60 * 1000,
    queryFn: async () => {
      try {
        const res = await apiFetch<{ items: PackageItem[] }>('/api/v1/content/packages')
        if (res.items?.length) return res.items
      } catch {
        // Fall back when API unavailable
      }
      const remote = await fetchTable<PackageItem>('packages', 'title')
      return remote.length > 0 ? remote : SEED_PACKAGES
    },
  })
}

export function useReviewSummaries(type: string, ids: string[]) {
  return useQuery({
    queryKey: ['review-summaries', type, ids.sort().join(',')],
    enabled: ids.length > 0,
    staleTime: 5 * 60 * 1000,
    queryFn: async () => {
      const summaries = await fetchReviewSummaries(type, ids)
      return Object.fromEntries(
        Object.entries(summaries).map(([id, s]) => [
          id,
          { propertyId: id, average: s.average, count: s.count },
        ]),
      ) as Record<string, PropertyRating>
    },
  })
}

export function usePackage(slug: string) {
  return useQuery({
    queryKey: ['packages', slug],
    queryFn: async () => {
      const remote = await fetchBySlug<PackageItem>('packages', slug)
      return remote ?? findBySlug(SEED_PACKAGES, slug) ?? null
    },
    enabled: Boolean(slug),
  })
}

export function useFlightRoutes() {
  return useQuery({
    queryKey: ['flight-routes'],
    queryFn: async () => {
      const remote = await fetchTable<FlightRouteItem>('flight_routes', 'title')
      return remote.length > 0 ? remote : SEED_FLIGHT_ROUTES
    },
  })
}
