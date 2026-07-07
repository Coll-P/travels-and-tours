'use client'

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useTranslation } from 'react-i18next'
import { useAuth } from '@/context/AuthContext'
import { apiFetch } from '@/lib/api'
import { LoadingState } from '@/components/content/LoadingState'
import { StarRating } from '@/components/properties/StarRating'

interface PendingReview {
  id: string
  rating: number
  title: string | null
  comment: string | null
  reviewable_type: string
  reviewable_id: string
  created_at: string
  profiles?: { email?: string; full_name?: string | null } | { email?: string; full_name?: string | null }[]
}

export function AdminReviewsPage() {
  const { t } = useTranslation()
  const { session } = useAuth()
  const queryClient = useQueryClient()
  const token = session?.access_token ?? ''

  const query = useQuery({
    queryKey: ['admin', 'reviews', 'pending'],
    enabled: Boolean(token),
    queryFn: () => apiFetch<{ items: PendingReview[] }>('/api/v1/admin/reviews/pending', { accessToken: token }),
  })

  const publish = useMutation({
    mutationFn: (id: string) =>
      apiFetch(`/api/v1/admin/reviews/${id}/publish`, { accessToken: token, method: 'POST' }),
    onSuccess: () => void queryClient.invalidateQueries({ queryKey: ['admin', 'reviews'] }),
  })

  const reject = useMutation({
    mutationFn: (id: string) =>
      apiFetch(`/api/v1/admin/reviews/${id}/reject`, { accessToken: token, method: 'POST' }),
    onSuccess: () => void queryClient.invalidateQueries({ queryKey: ['admin', 'reviews'] }),
  })

  const items = query.data?.items ?? []

  return (
    <div className="space-y-6">
      <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
        <h1 className="text-2xl font-bold text-slate-900">{t('admin.reviews.title')}</h1>
        <p className="mt-1 text-sm text-slate-600">{t('admin.reviews.subtitle')}</p>
      </div>

      <section className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm sm:p-6">
        {query.isLoading ? (
          <LoadingState />
        ) : !items.length ? (
          <p className="text-sm text-slate-500">{t('admin.reviews.empty')}</p>
        ) : (
          <ul className="space-y-4">
            {items.map((item) => {
              const profile = Array.isArray(item.profiles) ? item.profiles[0] : item.profiles
              return (
                <li key={item.id} className="rounded-lg border border-slate-200 p-4">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <StarRating rating={item.rating} />
                      <p className="mt-2 font-medium text-slate-900">
                        {profile?.full_name ?? profile?.email ?? 'Traveller'}
                      </p>
                      <p className="text-xs text-slate-500">
                        {item.reviewable_type} · {new Date(item.created_at).toLocaleString()}
                      </p>
                    </div>
                    <div className="flex gap-2">
                      <button
                        type="button"
                        onClick={() => publish.mutate(item.id)}
                        className="rounded-lg bg-emerald-600 px-3 py-1.5 text-sm font-semibold text-white"
                      >
                        {t('admin.reviews.approve')}
                      </button>
                      <button
                        type="button"
                        onClick={() => reject.mutate(item.id)}
                        className="rounded-lg border border-red-200 bg-red-50 px-3 py-1.5 text-sm font-semibold text-red-700"
                      >
                        {t('admin.reviews.reject')}
                      </button>
                    </div>
                  </div>
                  {item.title ? <p className="mt-2 font-semibold text-slate-800">{item.title}</p> : null}
                  {item.comment ? <p className="mt-1 text-sm text-slate-700">{item.comment}</p> : null}
                </li>
              )
            })}
          </ul>
        )}
      </section>
    </div>
  )
}
