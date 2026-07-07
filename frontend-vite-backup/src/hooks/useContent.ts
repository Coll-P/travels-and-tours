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
import { isSupabaseConfigured, requireSupabase } from '@/lib/supabase'
import type {
  BnbItem,
  EventItem,
  FlightRouteItem,
  PackageItem,
  SafariItem,
  TourItem,
} from '@/types/content'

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
    queryFn: async () => {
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

export function usePackages() {
  return useQuery({
    queryKey: ['packages'],
    queryFn: async () => {
      const remote = await fetchTable<PackageItem>('packages', 'title')
      return remote.length > 0 ? remote : SEED_PACKAGES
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
