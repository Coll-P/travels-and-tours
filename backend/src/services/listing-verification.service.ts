import type { SupabaseClient } from '@supabase/supabase-js'
import { getSupabaseAdmin } from '../lib/supabase.js'
import {
  calendarDaysBetween,
  computePriority,
  listingTypeLabel,
  QUEUE_STATUSES,
  type ListingRejectionReason,
  type ListingVerificationDetail,
  type ListingVerificationRow,
  type ListingVerificationSummary,
  type VerifiableListingType,
  workingDaysBetween,
} from '../types/listing-verification.js'
import { notifyListingApproved, notifyListingRejected, notifyListingInfoRequested, notifyVerificationEscalation } from './notification.service.js'

interface ListingSnapshot {
  listing_name: string
  listing_slug: string
  host_id: string | null
  city: string | null
  location: string | null
  description: string | null
  description_sw: string | null
  latitude: number | null
  longitude: number | null
  price_display: string | null
  images: string[]
  amenities: string[]
  extra: Record<string, unknown>
}

async function fetchHostProfile(
  client: SupabaseClient,
  hostId: string | null,
): Promise<{ host_name: string | null; host_email: string | null; host_phone: string | null }> {
  if (!hostId) return { host_name: null, host_email: null, host_phone: null }

  const { data } = await client
    .from('profiles')
    .select('full_name, email, phone')
    .eq('id', hostId)
    .maybeSingle()

  return {
    host_name: data?.full_name ?? null,
    host_email: data?.email ?? null,
    host_phone: data?.phone ?? null,
  }
}

async function fetchReviewerName(
  client: SupabaseClient,
  reviewerId: string | null,
): Promise<string | null> {
  if (!reviewerId) return null
  const { data } = await client
    .from('profiles')
    .select('full_name, email')
    .eq('id', reviewerId)
    .maybeSingle()
  return data?.full_name ?? data?.email ?? null
}

async function fetchListingSnapshot(
  client: SupabaseClient,
  listingType: VerifiableListingType,
  listingId: string,
): Promise<ListingSnapshot | null> {
  switch (listingType) {
    case 'property': {
      const { data } = await client
        .from('properties')
        .select(
          'slug, name, host_id, city, location, description, description_sw, latitude, longitude, price_per_night, currency, price_display, images, amenities',
        )
        .eq('id', listingId)
        .maybeSingle()
      if (!data) return null
      const amenitiesRaw = data.amenities
      const amenities = Array.isArray(amenitiesRaw)
        ? amenitiesRaw.map(String)
        : []
      return {
        listing_name: data.name,
        listing_slug: data.slug,
        host_id: data.host_id,
        city: data.city,
        location: data.location,
        description: data.description,
        description_sw: data.description_sw,
        latitude: data.latitude != null ? Number(data.latitude) : null,
        longitude: data.longitude != null ? Number(data.longitude) : null,
        price_display:
          data.price_display ??
          (data.price_per_night != null
            ? `${data.currency ?? 'USD'} ${data.price_per_night} / night`
            : null),
        images: data.images ?? [],
        amenities,
        extra: {
          property_type: 'bnb',
          price_per_night: data.price_per_night,
          currency: data.currency,
        },
      }
    }
    case 'tour': {
      const { data } = await client
        .from('tours')
        .select(
          'slug, title, host_id, location, description, description_sw, latitude, longitude, price_display, image_url, duration, meeting_point, group_size',
        )
        .eq('id', listingId)
        .maybeSingle()
      if (!data) return null
      return {
        listing_name: data.title,
        listing_slug: data.slug,
        host_id: data.host_id ?? null,
        city: null,
        location: data.location,
        description: data.description,
        description_sw: data.description_sw,
        latitude: data.latitude != null ? Number(data.latitude) : null,
        longitude: data.longitude != null ? Number(data.longitude) : null,
        price_display: data.price_display,
        images: data.image_url ? [data.image_url] : [],
        amenities: [],
        extra: {
          duration: data.duration,
          meeting_point: data.meeting_point,
          group_size: data.group_size,
        },
      }
    }
    case 'safari': {
      const { data } = await client
        .from('safaris')
        .select(
          'slug, title, host_id, destination, description, description_sw, price_display, image_url, duration_days, difficulty, best_season, map_center_lat, map_center_lng',
        )
        .eq('id', listingId)
        .maybeSingle()
      if (!data) return null
      return {
        listing_name: data.title,
        listing_slug: data.slug,
        host_id: data.host_id ?? null,
        city: data.destination,
        location: data.destination,
        description: data.description,
        description_sw: data.description_sw,
        latitude: data.map_center_lat != null ? Number(data.map_center_lat) : null,
        longitude: data.map_center_lng != null ? Number(data.map_center_lng) : null,
        price_display: data.price_display,
        images: data.image_url ? [data.image_url] : [],
        amenities: [],
        extra: {
          duration_days: data.duration_days,
          difficulty: data.difficulty,
          best_season: data.best_season,
        },
      }
    }
    case 'event': {
      const { data } = await client
        .from('events')
        .select(
          'slug, title, host_id, location, venue, description, description_sw, latitude, longitude, image_url, start_date, end_date, category',
        )
        .eq('id', listingId)
        .maybeSingle()
      if (!data) return null
      return {
        listing_name: data.title,
        listing_slug: data.slug,
        host_id: data.host_id ?? null,
        city: null,
        location: data.location,
        description: data.description,
        description_sw: data.description_sw,
        latitude: data.latitude != null ? Number(data.latitude) : null,
        longitude: data.longitude != null ? Number(data.longitude) : null,
        price_display: null,
        images: data.image_url ? [data.image_url] : [],
        amenities: [],
        extra: {
          venue: data.venue,
          start_date: data.start_date,
          end_date: data.end_date,
          category: data.category,
        },
      }
    }
    case 'package': {
      const { data } = await client
        .from('packages')
        .select(
          'slug, title, host_id, description, description_sw, image_url, price_per_person, package_type, duration',
        )
        .eq('id', listingId)
        .maybeSingle()
      if (!data) return null
      return {
        listing_name: data.title,
        listing_slug: data.slug,
        host_id: data.host_id ?? null,
        city: null,
        location: null,
        description: data.description,
        description_sw: data.description_sw,
        latitude: null,
        longitude: null,
        price_display: data.price_per_person,
        images: data.image_url ? [data.image_url] : [],
        amenities: [],
        extra: {
          package_type: data.package_type,
          duration: data.duration,
        },
      }
    }
    default:
      return null
  }
}

function enrichSummary(
  row: ListingVerificationRow,
  snapshot: ListingSnapshot,
  host: { host_name: string | null; host_email: string | null; host_phone: string | null },
): ListingVerificationSummary {
  const submittedAt = new Date(row.submitted_at)
  const now = new Date()
  const workingDays = workingDaysBetween(submittedAt, now)

  return {
    ...row,
    listing_name: snapshot.listing_name,
    listing_slug: snapshot.listing_slug,
    host_id: snapshot.host_id,
    host_name: host.host_name,
    host_email: host.host_email,
    host_phone: host.host_phone,
    city: snapshot.city,
    listing_type_label: listingTypeLabel(row.listing_type),
    days_waiting: calendarDaysBetween(submittedAt, now),
    working_days_waiting: workingDays,
    priority: computePriority(workingDays),
  }
}

async function loadSummaries(
  rows: ListingVerificationRow[],
): Promise<ListingVerificationSummary[]> {
  const client = getSupabaseAdmin()
  const summaries: ListingVerificationSummary[] = []

  for (const row of rows) {
    const snapshot = await fetchListingSnapshot(client, row.listing_type, row.listing_id)
    if (!snapshot) continue
    const host = await fetchHostProfile(client, snapshot.host_id)
    summaries.push(enrichSummary(row, snapshot, host))
  }

  return summaries
}

export async function listVerificationQueue(): Promise<ListingVerificationSummary[]> {
  const client = getSupabaseAdmin()
  const { data, error } = await client
    .from('listing_verifications')
    .select('*')
    .in('status', QUEUE_STATUSES)
    .order('submitted_at', { ascending: true })

  if (error) throw new Error(error.message)
  return loadSummaries((data ?? []) as ListingVerificationRow[])
}

export async function listApprovedVerifications(search?: string): Promise<ListingVerificationSummary[]> {
  const client = getSupabaseAdmin()
  const { data, error } = await client
    .from('listing_verifications')
    .select('*')
    .in('status', ['approved_live', 'approved_hidden'])
    .order('reviewed_at', { ascending: false })

  if (error) throw new Error(error.message)
  const summaries = await loadSummaries((data ?? []) as ListingVerificationRow[])
  if (!search?.trim()) return summaries

  const q = search.trim().toLowerCase()
  return summaries.filter(
    (item) =>
      item.listing_name.toLowerCase().includes(q) ||
      (item.host_name?.toLowerCase().includes(q) ?? false) ||
      (item.city?.toLowerCase().includes(q) ?? false),
  )
}

export async function listRejectedVerifications(search?: string): Promise<ListingVerificationSummary[]> {
  const client = getSupabaseAdmin()
  const { data, error } = await client
    .from('listing_verifications')
    .select('*')
    .eq('status', 'rejected')
    .order('reviewed_at', { ascending: false })

  if (error) throw new Error(error.message)
  const summaries = await loadSummaries((data ?? []) as ListingVerificationRow[])
  if (!search?.trim()) return summaries

  const q = search.trim().toLowerCase()
  return summaries.filter(
    (item) =>
      item.listing_name.toLowerCase().includes(q) ||
      (item.host_name?.toLowerCase().includes(q) ?? false) ||
      (item.rejection_reason?.toLowerCase().includes(q) ?? false),
  )
}

export async function getVerificationDetail(id: string): Promise<ListingVerificationDetail | null> {
  const client = getSupabaseAdmin()
  const { data, error } = await client.from('listing_verifications').select('*').eq('id', id).maybeSingle()
  if (error) throw new Error(error.message)
  if (!data) return null

  const row = data as ListingVerificationRow
  const snapshot = await fetchListingSnapshot(client, row.listing_type, row.listing_id)
  if (!snapshot) return null

  const host = await fetchHostProfile(client, snapshot.host_id)
  const reviewer_name = await fetchReviewerName(client, row.reviewed_by)
  const summary = enrichSummary(row, snapshot, host)

  const latitude = row.corrected_latitude ?? snapshot.latitude
  const longitude = row.corrected_longitude ?? snapshot.longitude

  return {
    ...summary,
    description: snapshot.description,
    description_sw: snapshot.description_sw,
    location: snapshot.location,
    latitude,
    longitude,
    price_display: snapshot.price_display,
    images: snapshot.images,
    amenities: snapshot.amenities,
    extra: snapshot.extra,
    reviewer_name,
  }
}

async function updateListingPublished(
  listingType: VerifiableListingType,
  listingId: string,
  published: boolean,
  latitude?: number | null,
  longitude?: number | null,
  images?: string[],
): Promise<void> {
  const client = getSupabaseAdmin()

  if (listingType === 'property') {
    const patch: Record<string, unknown> = { published }
    if (latitude != null) patch.latitude = latitude
    if (longitude != null) patch.longitude = longitude
    if (images) patch.images = images
    const { error } = await client.from('properties').update(patch).eq('id', listingId)
    if (error) throw new Error(error.message)
    return
  }

  const patch: Record<string, unknown> = { published }
  if (latitude != null && longitude != null) {
    if (listingType === 'safari') {
      patch.map_center_lat = latitude
      patch.map_center_lng = longitude
    } else if (listingType === 'tour' || listingType === 'event') {
      patch.latitude = latitude
      patch.longitude = longitude
    }
  }
  if (images?.length) {
    patch.image_url = images[0]
  }

  const table =
    listingType === 'tour'
      ? 'tours'
      : listingType === 'safari'
        ? 'safaris'
        : listingType === 'event'
          ? 'events'
          : 'packages'

  const { error } = await client.from(table).update(patch).eq('id', listingId)
  if (error) throw new Error(error.message)
}

export async function openVerificationForReview(id: string, adminId: string): Promise<ListingVerificationDetail> {
  const client = getSupabaseAdmin()
  const { data, error } = await client
    .from('listing_verifications')
    .update({
      status: 'under_review',
      under_review_at: new Date().toISOString(),
      reviewed_by: adminId,
    })
    .eq('id', id)
    .in('status', ['pending_review', 'info_requested'])
    .select('*')
    .maybeSingle()

  if (error) throw new Error(error.message)
  if (!data) {
    const existing = await getVerificationDetail(id)
    if (!existing) throw new Error('Verification record not found')
    return existing
  }

  const detail = await getVerificationDetail(id)
  if (!detail) throw new Error('Verification record not found')
  return detail
}

export async function approveVerification(
  id: string,
  adminId: string,
  input: {
    admin_notes?: string
    latitude?: number | null
    longitude?: number | null
    removed_image_urls?: string[]
  },
): Promise<ListingVerificationDetail> {
  const client = getSupabaseAdmin()
  const current = await getVerificationDetail(id)
  if (!current) throw new Error('Verification record not found')

  const snapshot = await fetchListingSnapshot(client, current.listing_type, current.listing_id)
  if (!snapshot) throw new Error('Listing not found')

  const removed = input.removed_image_urls ?? current.removed_image_urls
  const keptImages = snapshot.images.filter((url) => !removed.includes(url))
  const latitude = input.latitude ?? current.latitude
  const longitude = input.longitude ?? current.longitude

  const { error: verificationError } = await client
    .from('listing_verifications')
    .update({
      status: 'approved_live',
      reviewed_at: new Date().toISOString(),
      reviewed_by: adminId,
      admin_notes: input.admin_notes ?? current.admin_notes,
      removed_image_urls: removed,
      corrected_latitude: latitude,
      corrected_longitude: longitude,
    })
    .eq('id', id)

  if (verificationError) throw new Error(verificationError.message)

  await updateListingPublished(
    current.listing_type,
    current.listing_id,
    true,
    latitude,
    longitude,
    keptImages.length ? keptImages : snapshot.images,
  )

  const detail = await getVerificationDetail(id)
  if (!detail) throw new Error('Verification record not found')

  if (detail.host_email) {
    void notifyListingApproved({
      hostEmail: detail.host_email,
      hostPhone: detail.host_phone,
      listingTitle: detail.listing_name,
    })
  }

  return detail
}

export async function rejectVerification(
  id: string,
  adminId: string,
  input: { rejection_reason: ListingRejectionReason; rejection_note?: string },
): Promise<ListingVerificationDetail> {
  const client = getSupabaseAdmin()
  const current = await getVerificationDetail(id)
  if (!current) throw new Error('Verification record not found')

  const { error } = await client
    .from('listing_verifications')
    .update({
      status: 'rejected',
      reviewed_at: new Date().toISOString(),
      reviewed_by: adminId,
      rejection_reason: input.rejection_reason,
      rejection_note: input.rejection_note ?? null,
    })
    .eq('id', id)

  if (error) throw new Error(error.message)
  await updateListingPublished(current.listing_type, current.listing_id, false)

  const detail = await getVerificationDetail(id)
  if (!detail) throw new Error('Verification record not found')

  if (detail.host_email) {
    void notifyListingRejected({
      hostEmail: detail.host_email,
      hostPhone: detail.host_phone,
      listingTitle: detail.listing_name,
      note: input.rejection_note ?? null,
    })
  }

  return detail
}

export async function requestVerificationInfo(
  id: string,
  adminId: string,
  message: string,
): Promise<ListingVerificationDetail> {
  const client = getSupabaseAdmin()
  const { error } = await client
    .from('listing_verifications')
    .update({
      status: 'info_requested',
      reviewed_by: adminId,
      info_request_message: message,
    })
    .eq('id', id)

  if (error) throw new Error(error.message)

  const detail = await getVerificationDetail(id)
  if (!detail) throw new Error('Verification record not found')

  if (detail.host_email) {
    void notifyListingInfoRequested({
      hostEmail: detail.host_email,
      hostPhone: detail.host_phone,
      listingTitle: detail.listing_name,
      message,
    })
  }

  return detail
}

export async function updateVerificationPhotos(
  id: string,
  removed_image_urls: string[],
): Promise<ListingVerificationDetail> {
  const client = getSupabaseAdmin()
  const { error } = await client
    .from('listing_verifications')
    .update({ removed_image_urls })
    .eq('id', id)

  if (error) throw new Error(error.message)

  const detail = await getVerificationDetail(id)
  if (!detail) throw new Error('Verification record not found')
  return detail
}

export async function updateVerificationLocation(
  id: string,
  latitude: number,
  longitude: number,
): Promise<ListingVerificationDetail> {
  const client = getSupabaseAdmin()
  const { error } = await client
    .from('listing_verifications')
    .update({
      corrected_latitude: latitude,
      corrected_longitude: longitude,
    })
    .eq('id', id)

  if (error) throw new Error(error.message)

  const detail = await getVerificationDetail(id)
  if (!detail) throw new Error('Verification record not found')
  return detail
}

export async function flagEscalationsIfNeeded(): Promise<number> {
  const queue = await listVerificationQueue()
  const overdue = queue.filter((item) => item.priority === 'red' && !item.escalation_sent_at)
  if (!overdue.length) return 0

  const client = getSupabaseAdmin()
  const now = new Date().toISOString()

  for (const item of overdue) {
    await client
      .from('listing_verifications')
      .update({ escalation_sent_at: now })
      .eq('id', item.id)

    void notifyVerificationEscalation({
      listingTitle: item.listing_name,
      hostName: item.host_name ?? 'Unknown host',
      daysWaiting: item.days_waiting,
    })
  }

  return overdue.length
}
