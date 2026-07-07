import { apiFetch } from '@/lib/api'

export interface ReviewSummary {
  reviewableType: string
  reviewableId: string
  average: number
  count: number
}

export interface PublicReview {
  id: string
  rating: number
  title: string | null
  comment: string | null
  created_at: string
  author_name: string | null
}

export async function fetchReviewSummaries(type: string, ids: string[]) {
  if (!ids.length) return {} as Record<string, ReviewSummary>
  const res = await apiFetch<{ summaries: Record<string, ReviewSummary> }>(
    `/api/v1/reviews/summary?type=${encodeURIComponent(type)}&ids=${ids.join(',')}`,
  )
  return res.summaries ?? {}
}

export async function fetchPublishedReviews(type: string, id: string, limit = 10) {
  return apiFetch<{ items: PublicReview[] }>(
    `/api/v1/reviews?type=${encodeURIComponent(type)}&id=${encodeURIComponent(id)}&limit=${limit}`,
  )
}

export async function checkUserReviewed(accessToken: string, type: string, id: string) {
  return apiFetch<{ reviewed: boolean }>(
    `/api/v1/reviews/mine/check?type=${encodeURIComponent(type)}&id=${encodeURIComponent(id)}`,
    { accessToken },
  )
}
