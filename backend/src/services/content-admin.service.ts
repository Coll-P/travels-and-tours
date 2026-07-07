import { getSupabaseAdmin } from '../lib/supabase.js'
import type {
  ContentDetail,
  ContentListFilters,
  ContentListItem,
  ContentSummary,
  ContentType,
  ContentUpsertInput,
} from '../types/content-admin.js'

const CONTENT_TYPES: ContentType[] = [
  'property',
  'event',
  'tour',
  'safari',
  'package',
  'restaurant',
]

function slugify(value: string): string {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 80)
}

function normalizeStringArray(value: unknown): string[] {
  if (Array.isArray(value)) return value.map(String).filter(Boolean)
  return []
}

function normalizeImages(input: ContentUpsertInput): string[] {
  if (input.images?.length) {
    return input.images.map((u) => u.trim()).filter(Boolean)
  }
  if (input.image_url?.trim()) return [input.image_url.trim()]
  return []
}

function tableFor(type: ContentType): string {
  const map: Record<ContentType, string> = {
    property: 'properties',
    event: 'events',
    tour: 'tours',
    safari: 'safaris',
    package: 'packages',
    restaurant: 'restaurants',
  }
  return map[type]
}

function titleField(type: ContentType): 'name' | 'title' {
  return type === 'property' || type === 'restaurant' ? 'name' : 'title'
}

function titleSwField(type: ContentType): 'name_sw' | 'title_sw' {
  return type === 'property' || type === 'restaurant' ? 'name_sw' : 'title_sw'
}

function isLiveFromRow(type: ContentType, row: Record<string, unknown>): boolean {
  if (type === 'restaurant') return row.active === true
  if (type === 'package') return row.published === true && row.active !== false
  return row.published === true
}

function liveField(type: ContentType): 'published' | 'active' {
  return type === 'restaurant' ? 'active' : 'published'
}

function mapListItem(type: ContentType, row: Record<string, unknown>): ContentListItem {
  const titleKey = titleField(type)
  const price =
    row.price_per_night != null
      ? Number(row.price_per_night)
      : row.price != null
        ? Number(row.price)
        : null

  return {
    id: String(row.id),
    type,
    slug: String(row.slug),
    title: String(row[titleKey] ?? ''),
    city: (row.city as string | null) ?? null,
    is_live: isLiveFromRow(type, row),
    featured: row.featured === true,
    created_at: String(row.created_at),
    updated_at: (row.updated_at as string | null) ?? null,
    meta: price != null ? `${row.currency ?? 'USD'} ${price}` : (row.price_display as string | null) ?? null,
  }
}

function mapDetail(type: ContentType, row: Record<string, unknown>): ContentDetail {
  const titleKey = titleField(type)
  const titleSwKey = titleSwField(type)
  const images = Array.isArray(row.images) ? (row.images as string[]) : []
  const imageUrl =
    (row.image_url as string | null) ??
    (images.length > 0 ? images[0] : null)

  const price =
    row.price_per_night != null
      ? Number(row.price_per_night)
      : row.price != null
        ? Number(row.price)
        : null

  const extra: Record<string, unknown> = {}
  if (type === 'property') {
    extra.property_type = row.property_type
    extra.available = row.available
    extra.amenities = normalizeStringArray(row.amenities)
    extra.max_guests = row.max_guests
  }
  if (type === 'event') {
    extra.category = row.category
    extra.venue = row.venue
    extra.start_date = row.start_date
    extra.end_date = row.end_date
    extra.source_url = row.source_url
  }
  if (type === 'tour') {
    extra.tour_type = row.tour_type
    extra.duration = row.duration
    extra.meeting_point = row.meeting_point
    extra.group_size = row.group_size
    extra.inclusions = normalizeStringArray(row.inclusions)
    extra.itinerary = Array.isArray(row.itinerary) ? row.itinerary : []
  }
  if (type === 'safari') {
    extra.destination = row.destination
    extra.duration = row.duration
    extra.difficulty = row.difficulty
    extra.itinerary = Array.isArray(row.itinerary) ? row.itinerary : []
    extra.route_stops = Array.isArray(row.route_stops) ? row.route_stops : []
  }
  if (type === 'package') {
    extra.package_type = row.package_type
    extra.duration = row.duration
    extra.active = row.active
    extra.inclusions = normalizeStringArray(row.inclusions)
    extra.exclusions = normalizeStringArray(row.exclusions)
  }
  if (type === 'restaurant') {
    extra.cuisine = row.cuisine
    extra.price_range = row.price_range
  }

  return {
    id: String(row.id),
    type,
    slug: String(row.slug),
    title: String(row[titleKey] ?? ''),
    title_sw: (row[titleSwKey] as string | null) ?? null,
    description: String(row.description ?? ''),
    description_sw: (row.description_sw as string | null) ?? null,
    city: (row.city as string | null) ?? null,
    location: (row.location as string | null) ?? null,
    is_live: isLiveFromRow(type, row),
    featured: row.featured === true,
    price,
    currency: (row.currency as string | null) ?? null,
    image_url: imageUrl,
    images,
    created_at: String(row.created_at),
    updated_at: (row.updated_at as string | null) ?? null,
    extra,
  }
}

function buildUpsertPayload(type: ContentType, input: ContentUpsertInput): Record<string, unknown> {
  const titleKey = titleField(type)
  const titleSwKey = titleSwField(type)
  const slug = input.slug?.trim() || slugify(input.title)
  const liveKey = liveField(type)
  const images = normalizeImages(input)
  const coverImage = images[0] ?? input.image_url?.trim() ?? null

  const payload: Record<string, unknown> = {
    slug,
    [titleKey]: input.title.trim(),
    [titleSwKey]: input.title_sw?.trim() || null,
    description: input.description.trim(),
    description_sw: input.description_sw?.trim() || null,
    city: input.city?.trim() || null,
    location: input.location?.trim() || null,
    featured: input.featured ?? false,
    [liveKey]: input.is_live ?? false,
    image_url: coverImage,
    images,
  }

  if (type === 'property') {
    payload.price_per_night = input.price ?? 0
    payload.currency = input.currency ?? 'USD'
    payload.available = input.extra?.available ?? true
    payload.property_type = input.extra?.property_type ?? 'bnb'
    payload.max_guests = Number(input.extra?.max_guests ?? 2)
    const amenities = normalizeStringArray(input.extra?.amenities)
    payload.amenities = amenities
  }

  if (type === 'event') {
    payload.category = input.extra?.category ?? 'Culture'
    payload.venue = input.extra?.venue ?? input.location ?? 'TBA'
    payload.start_date = input.extra?.start_date ?? new Date().toISOString()
    payload.end_date = input.extra?.end_date ?? null
    payload.source_url = input.extra?.source_url ?? null
  }

  if (type === 'tour') {
    payload.price = input.price ?? 0
    payload.currency = input.currency ?? 'USD'
    payload.price_display = input.price != null ? `From $${input.price}` : 'Contact us'
    payload.duration = input.extra?.duration ?? '1 day'
    payload.meeting_point = input.extra?.meeting_point ?? input.location ?? 'TBA'
    payload.group_size = input.extra?.group_size ?? '2–12 guests'
    payload.tour_type = input.extra?.tour_type ?? 'day_trip'
    payload.inclusions = normalizeStringArray(input.extra?.inclusions)
    payload.itinerary = Array.isArray(input.extra?.itinerary) ? input.extra.itinerary : []
  }

  if (type === 'safari') {
    payload.price = input.price ?? 0
    payload.currency = input.currency ?? 'USD'
    payload.price_display = input.price != null ? `From $${input.price}` : 'Contact us'
    payload.destination = input.extra?.destination ?? 'Serengeti'
    payload.duration = input.extra?.duration ?? '3 days'
    payload.difficulty = input.extra?.difficulty ?? 'Moderate'
    payload.itinerary = Array.isArray(input.extra?.itinerary) ? input.extra.itinerary : []
    payload.route_stops = Array.isArray(input.extra?.route_stops) ? input.extra.route_stops : []
  }

  if (type === 'package') {
    payload.price = input.price ?? 0
    payload.currency = input.currency ?? 'USD'
    payload.price_per_person = input.price != null ? `From $${input.price}` : 'Contact us'
    payload.package_type = input.extra?.package_type ?? 'individual'
    payload.duration = input.extra?.duration ?? '5 days'
    payload.active = input.extra?.active ?? true
    payload.inclusions = normalizeStringArray(input.extra?.inclusions)
    payload.exclusions = normalizeStringArray(input.extra?.exclusions)
  }

  if (type === 'restaurant') {
    payload.cuisine = input.extra?.cuisine ?? 'Swahili'
    payload.price_range = input.extra?.price_range ?? '$$'
  }

  return payload
}

export async function getContentSummary(): Promise<ContentSummary> {
  const client = getSupabaseAdmin()
  const counts = await Promise.all(
    CONTENT_TYPES.map(async (type) => {
      const { count, error } = await client.from(tableFor(type)).select('id', { count: 'exact', head: true })
      if (error) throw error
      return { type, count: count ?? 0 }
    }),
  )

  const byType = Object.fromEntries(counts.map((c) => [c.type, c.count])) as Record<ContentType, number>

  let liveCount = 0
  let draftCount = 0
  for (const type of CONTENT_TYPES) {
    const items = await listContent({ type, limit: 500 })
    liveCount += items.filter((i) => i.is_live).length
    draftCount += items.filter((i) => !i.is_live).length
  }

  return {
    propertyCount: byType.property ?? 0,
    eventCount: byType.event ?? 0,
    tourCount: byType.tour ?? 0,
    safariCount: byType.safari ?? 0,
    packageCount: byType.package ?? 0,
    restaurantCount: byType.restaurant ?? 0,
    liveCount,
    draftCount,
  }
}

export async function listContent(filters: ContentListFilters): Promise<ContentListItem[]> {
  const client = getSupabaseAdmin()
  const table = tableFor(filters.type)
  const limit = filters.limit ?? 200

  const { data, error } = await client
    .from(table)
    .select('*')
    .order('created_at', { ascending: false })
    .limit(limit)

  if (error) throw error

  let items = (data ?? []).map((row) => mapListItem(filters.type, row as Record<string, unknown>))

  if (filters.status === 'live') items = items.filter((i) => i.is_live)
  if (filters.status === 'draft') items = items.filter((i) => !i.is_live)
  if (filters.status === 'featured') items = items.filter((i) => i.featured)

  if (filters.search?.trim()) {
    const needle = filters.search.trim().toLowerCase()
    items = items.filter((item) =>
      [item.title, item.slug, item.city, item.meta].filter(Boolean).join(' ').toLowerCase().includes(needle),
    )
  }

  return items
}

export async function getContentDetail(type: ContentType, id: string): Promise<ContentDetail> {
  const client = getSupabaseAdmin()
  const { data, error } = await client.from(tableFor(type)).select('*').eq('id', id).maybeSingle()
  if (error) throw error
  if (!data) throw new Error('Content item not found')
  return mapDetail(type, data as Record<string, unknown>)
}

export async function createContent(type: ContentType, input: ContentUpsertInput): Promise<ContentDetail> {
  const client = getSupabaseAdmin()
  const payload = buildUpsertPayload(type, input)
  const { data, error } = await client.from(tableFor(type)).insert(payload).select('*').single()
  if (error) throw error
  return mapDetail(type, data as Record<string, unknown>)
}

export async function updateContent(
  type: ContentType,
  id: string,
  input: ContentUpsertInput,
): Promise<ContentDetail> {
  const client = getSupabaseAdmin()
  const payload = buildUpsertPayload(type, input)
  const { data, error } = await client.from(tableFor(type)).update(payload).eq('id', id).select('*').single()
  if (error) throw error
  return mapDetail(type, data as Record<string, unknown>)
}

export async function toggleContentLive(type: ContentType, id: string): Promise<ContentDetail> {
  const detail = await getContentDetail(type, id)
  const client = getSupabaseAdmin()
  const liveKey = liveField(type)
  const { data, error } = await client
    .from(tableFor(type))
    .update({ [liveKey]: !detail.is_live })
    .eq('id', id)
    .select('*')
    .single()

  if (error) throw error
  return mapDetail(type, data as Record<string, unknown>)
}

export async function toggleContentFeatured(type: ContentType, id: string): Promise<ContentDetail> {
  const detail = await getContentDetail(type, id)
  const client = getSupabaseAdmin()
  const { data, error } = await client
    .from(tableFor(type))
    .update({ featured: !detail.featured })
    .eq('id', id)
    .select('*')
    .single()

  if (error) throw error
  return mapDetail(type, data as Record<string, unknown>)
}

export async function deleteContent(type: ContentType, id: string): Promise<{ id: string; title: string }> {
  const detail = await getContentDetail(type, id)
  const client = getSupabaseAdmin()
  const { error } = await client.from(tableFor(type)).delete().eq('id', id)
  if (error) {
    if (error.code === '23503') {
      throw new Error('Cannot delete: this item has linked bookings or records. Unpublish instead.')
    }
    throw error
  }
  return { id, title: detail.title }
}

export function contentTypes(): ContentType[] {
  return [...CONTENT_TYPES]
}
