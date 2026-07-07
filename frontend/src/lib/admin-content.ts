import { apiFetch } from '@/lib/api'
import type {
  ContentDetail,
  ContentListFilters,
  ContentListItem,
  ContentSummary,
  ContentType,
  ContentUpsertInput,
  PropertyAvailabilityBlock,
} from '@/types/content-admin'

const BASE = '/api/v1/admin/content'

function buildQuery(filters: ContentListFilters): string {
  const params = new URLSearchParams()
  if (filters.status && filters.status !== 'all') params.set('status', filters.status)
  if (filters.search?.trim()) params.set('search', filters.search.trim())
  const query = params.toString()
  return query ? `?${query}` : ''
}

export async function fetchContentSummary(accessToken: string) {
  return apiFetch<{ summary: ContentSummary }>(`${BASE}/summary`, { accessToken })
}

export async function fetchContentList(accessToken: string, filters: ContentListFilters) {
  return apiFetch<{ items: ContentListItem[] }>(`${BASE}/${filters.type}${buildQuery(filters)}`, {
    accessToken,
  })
}

export async function fetchContentDetail(accessToken: string, type: ContentType, id: string) {
  return apiFetch<{ item: ContentDetail }>(`${BASE}/${type}/${id}`, { accessToken })
}

export async function createContent(accessToken: string, type: ContentType, body: ContentUpsertInput) {
  return apiFetch<{ item: ContentDetail }>(`${BASE}/${type}`, {
    accessToken,
    method: 'POST',
    body: JSON.stringify(body),
  })
}

export async function updateContent(
  accessToken: string,
  type: ContentType,
  id: string,
  body: ContentUpsertInput,
) {
  return apiFetch<{ item: ContentDetail }>(`${BASE}/${type}/${id}`, {
    accessToken,
    method: 'PATCH',
    body: JSON.stringify(body),
  })
}

export async function toggleContentLive(accessToken: string, type: ContentType, id: string) {
  return apiFetch<{ item: ContentDetail }>(`${BASE}/${type}/${id}/toggle-live`, {
    accessToken,
    method: 'POST',
  })
}

export async function toggleContentFeatured(accessToken: string, type: ContentType, id: string) {
  return apiFetch<{ item: ContentDetail }>(`${BASE}/${type}/${id}/toggle-featured`, {
    accessToken,
    method: 'POST',
  })
}

export async function deleteContent(accessToken: string, type: ContentType, id: string) {
  return apiFetch<{ ok: boolean; deleted: { id: string; title: string } }>(`${BASE}/${type}/${id}`, {
    accessToken,
    method: 'DELETE',
  })
}

export async function fetchPropertyAvailability(
  accessToken: string,
  propertyId: string,
  from?: string,
  to?: string,
) {
  const params = new URLSearchParams()
  if (from) params.set('from', from)
  if (to) params.set('to', to)
  const query = params.toString()
  return apiFetch<{ blocks: PropertyAvailabilityBlock[] }>(
    `${BASE}/property/${propertyId}/availability${query ? `?${query}` : ''}`,
    { accessToken },
  )
}

export async function createPropertyAvailabilityBlock(
  accessToken: string,
  propertyId: string,
  body: {
    startDate: string
    endDate: string
    blockReason?: 'maintenance' | 'admin_hold' | 'private'
    notes?: string
  },
) {
  return apiFetch<{ block: PropertyAvailabilityBlock }>(`${BASE}/property/${propertyId}/availability`, {
    accessToken,
    method: 'POST',
    body: JSON.stringify(body),
  })
}

export async function deletePropertyAvailabilityBlock(
  accessToken: string,
  propertyId: string,
  blockId: string,
) {
  return apiFetch<{ ok: boolean }>(`${BASE}/property/${propertyId}/availability/${blockId}`, {
    accessToken,
    method: 'DELETE',
  })
}
