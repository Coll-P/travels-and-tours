import { apiFetch } from '@/lib/api'
import type {
  ListingRejectionReason,
  ListingVerificationDetail,
  ListingVerificationSummary,
} from '@/types/listing-verification'

const BASE = '/api/v1/admin/listing-verifications'

export async function fetchVerificationQueue(accessToken: string) {
  return apiFetch<{ items: ListingVerificationSummary[]; escalated: number }>(`${BASE}/queue`, {
    accessToken,
  })
}

export async function fetchApprovedVerifications(accessToken: string, search?: string) {
  const query = search?.trim() ? `?search=${encodeURIComponent(search.trim())}` : ''
  return apiFetch<{ items: ListingVerificationSummary[] }>(`${BASE}/approved${query}`, {
    accessToken,
  })
}

export async function fetchRejectedVerifications(accessToken: string, search?: string) {
  const query = search?.trim() ? `?search=${encodeURIComponent(search.trim())}` : ''
  return apiFetch<{ items: ListingVerificationSummary[] }>(`${BASE}/rejected${query}`, {
    accessToken,
  })
}

export async function fetchVerificationDetail(accessToken: string, id: string) {
  return apiFetch<{ item: ListingVerificationDetail }>(`${BASE}/${id}`, { accessToken })
}

export async function fetchVerificationMeta(accessToken: string) {
  return apiFetch<{ rejectionReasons: ListingRejectionReason[] }>(`${BASE}/meta`, { accessToken })
}

export async function openVerificationReview(accessToken: string, id: string) {
  return apiFetch<{ item: ListingVerificationDetail }>(`${BASE}/${id}/open`, {
    accessToken,
    method: 'POST',
  })
}

export async function approveVerification(
  accessToken: string,
  id: string,
  body: {
    admin_notes?: string
    latitude?: number | null
    longitude?: number | null
    removed_image_urls?: string[]
  },
) {
  return apiFetch<{ item: ListingVerificationDetail }>(`${BASE}/${id}/approve`, {
    accessToken,
    method: 'POST',
    body: JSON.stringify(body),
  })
}

export async function rejectVerification(
  accessToken: string,
  id: string,
  body: { rejection_reason: ListingRejectionReason; rejection_note?: string },
) {
  return apiFetch<{ item: ListingVerificationDetail }>(`${BASE}/${id}/reject`, {
    accessToken,
    method: 'POST',
    body: JSON.stringify(body),
  })
}

export async function requestVerificationInfo(accessToken: string, id: string, message: string) {
  return apiFetch<{ item: ListingVerificationDetail }>(`${BASE}/${id}/request-info`, {
    accessToken,
    method: 'POST',
    body: JSON.stringify({ message }),
  })
}

export async function updateVerificationPhotos(
  accessToken: string,
  id: string,
  removed_image_urls: string[],
) {
  return apiFetch<{ item: ListingVerificationDetail }>(`${BASE}/${id}/photos`, {
    accessToken,
    method: 'PATCH',
    body: JSON.stringify({ removed_image_urls }),
  })
}

export async function updateVerificationLocation(
  accessToken: string,
  id: string,
  latitude: number,
  longitude: number,
) {
  return apiFetch<{ item: ListingVerificationDetail }>(`${BASE}/${id}/location`, {
    accessToken,
    method: 'PATCH',
    body: JSON.stringify({ latitude, longitude }),
  })
}

export function exportVerificationsCsv(
  items: ListingVerificationSummary[],
  columns: 'approved' | 'rejected',
): void {
  const headers =
    columns === 'approved'
      ? ['Listing', 'Type', 'Host', 'City', 'Approved at', 'Reviewer notes']
      : ['Listing', 'Type', 'Host', 'Reason', 'Rejected at', 'Resubmitted', 'Note']

  const rows = items.map((item) => {
    if (columns === 'approved') {
      return [
        item.listing_name,
        item.listing_type_label,
        item.host_name ?? '',
        item.city ?? '',
        item.reviewed_at ?? '',
        item.admin_notes ?? '',
      ]
    }
    return [
      item.listing_name,
      item.listing_type_label,
      item.host_name ?? '',
      item.rejection_reason ?? '',
      item.reviewed_at ?? '',
      item.host_resubmitted ? 'yes' : 'no',
      item.rejection_note ?? '',
    ]
  })

  const csv = [headers, ...rows]
    .map((row) => row.map((cell) => `"${String(cell).replace(/"/g, '""')}"`).join(','))
    .join('\n')

  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' })
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = `cynophel-listing-${columns}-${new Date().toISOString().slice(0, 10)}.csv`
  link.click()
  URL.revokeObjectURL(url)
}
