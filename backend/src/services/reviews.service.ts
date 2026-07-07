import { getSupabaseAdmin } from '../lib/supabase.js'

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

export async function getReviewSummaries(
  reviewableType: string,
  ids: string[],
): Promise<Record<string, ReviewSummary>> {
  if (!ids.length) return {}

  const supabase = getSupabaseAdmin()
  const { data, error } = await supabase
    .from('reviews')
    .select('reviewable_id, rating')
    .eq('reviewable_type', reviewableType)
    .eq('published', true)
    .in('reviewable_id', ids)

  if (error) throw error

  const map: Record<string, { total: number; count: number }> = {}
  for (const row of data ?? []) {
    const id = String(row.reviewable_id)
    if (!map[id]) map[id] = { total: 0, count: 0 }
    map[id].total += Number(row.rating)
    map[id].count += 1
  }

  return Object.fromEntries(
    Object.entries(map).map(([reviewableId, { total, count }]) => [
      reviewableId,
      {
        reviewableType,
        reviewableId,
        average: total / count,
        count,
      },
    ]),
  )
}

export async function listPublishedReviews(
  reviewableType: string,
  reviewableId: string,
  limit = 20,
): Promise<PublicReview[]> {
  const supabase = getSupabaseAdmin()
  const { data, error } = await supabase
    .from('reviews')
    .select('id, rating, title, comment, created_at, profiles!reviews_user_id_fkey(full_name)')
    .eq('reviewable_type', reviewableType)
    .eq('reviewable_id', reviewableId)
    .eq('published', true)
    .order('created_at', { ascending: false })
    .limit(limit)

  if (error) throw error

  return (data ?? []).map((row) => {
    const profile = Array.isArray(row.profiles) ? row.profiles[0] : row.profiles
    return {
      id: String(row.id),
      rating: Number(row.rating),
      title: (row.title as string | null) ?? null,
      comment: (row.comment as string | null) ?? null,
      created_at: String(row.created_at),
      author_name: (profile?.full_name as string | null) ?? null,
    }
  })
}

export async function userHasReviewed(
  userId: string,
  reviewableType: string,
  reviewableId: string,
): Promise<boolean> {
  const supabase = getSupabaseAdmin()
  const { data, error } = await supabase
    .from('reviews')
    .select('id')
    .eq('user_id', userId)
    .eq('reviewable_type', reviewableType)
    .eq('reviewable_id', reviewableId)
    .maybeSingle()

  if (error) throw error
  return Boolean(data)
}

export async function listPendingReviews(limit = 50) {
  const supabase = getSupabaseAdmin()
  const { data, error } = await supabase
    .from('reviews')
    .select(
      'id, rating, title, comment, reviewable_type, reviewable_id, created_at, published, profiles!reviews_user_id_fkey(email, full_name)',
    )
    .eq('published', false)
    .order('created_at', { ascending: false })
    .limit(limit)

  if (error) throw error
  return data ?? []
}

export async function setReviewPublished(reviewId: string, published: boolean) {
  const supabase = getSupabaseAdmin()
  const { data, error } = await supabase
    .from('reviews')
    .update({ published })
    .eq('id', reviewId)
    .select('*')
    .single()

  if (error) throw error
  return data
}
