'use client'

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { useAuth } from '@/context/AuthContext'
import { apiFetch } from '@/lib/api'
import { LoadingState } from '@/components/content/LoadingState'
import { Button } from '@/components/ui/Button'

function ReviewForm({
  booking,
  disabled,
  done,
  pending,
  onSubmit,
}: {
  booking: BookingRow
  disabled: boolean
  done: boolean
  pending?: boolean
  onSubmit: (rating: number, comment: string) => void
}) {
  const { t } = useTranslation()
  const [rating, setRating] = useState(5)
  const [comment, setComment] = useState('')

  if (done) {
    return <p className="mt-4 text-sm text-cynophel-green-dark">{t('booking.reviewThanks')}</p>
  }

  if (pending) {
    return <p className="mt-4 text-sm text-amber-800">{t('booking.reviewPending')}</p>
  }

  return (
    <div className="mt-4 space-y-2 rounded-xl bg-cynophel-surface p-3">
      <p className="text-sm font-semibold text-cynophel-navy">{t('booking.leaveReview')}</p>
      <select
        value={rating}
        onChange={(e) => setRating(Number(e.target.value))}
        className="rounded-lg border border-cynophel-navy/15 px-2 py-1 text-sm"
      >
        {[5, 4, 3, 2, 1].map((value) => (
          <option key={value} value={value}>{value} ★</option>
        ))}
      </select>
      <textarea
        value={comment}
        onChange={(e) => setComment(e.target.value)}
        rows={2}
        placeholder={t('booking.reviewPlaceholder')}
        className="w-full rounded-lg border border-cynophel-navy/15 px-3 py-2 text-sm"
      />
      <Button type="button" variant="outline" disabled={disabled} onClick={() => onSubmit(rating, comment)}>
        {t('booking.submitReview')}
      </Button>
    </div>
  )
}

interface BookingRow {
  id: string
  booking_number: string
  booking_type: string
  reference_id: string
  start_date: string
  end_date: string | null
  total_price: number
  currency: string
  status: string
  payment_status: string
  metadata?: { resource_name?: string }
}

export function MyBookingsList() {
  const { t } = useTranslation()
  const { session } = useAuth()
  const queryClient = useQueryClient()

  const bookings = useQuery({
    queryKey: ['my-bookings'],
    enabled: Boolean(session?.access_token),
    queryFn: () =>
      apiFetch<{ bookings: BookingRow[] }>('/api/v1/bookings/mine', {
        accessToken: session!.access_token,
      }),
  })

  const cancelRequest = useMutation({
    mutationFn: (bookingId: string) =>
      apiFetch('/api/v1/bookings/' + bookingId + '/cancel-request', {
        method: 'POST',
        accessToken: session!.access_token,
        body: JSON.stringify({ reason: 'Requested by traveller' }),
      }),
    onSuccess: () => void queryClient.invalidateQueries({ queryKey: ['my-bookings'] }),
  })

  const [reviewedIds, setReviewedIds] = useState<Set<string>>(new Set())

  const submitReview = useMutation({
    mutationFn: (input: { booking: BookingRow; rating: number; comment: string }) =>
      apiFetch<{ cynocashEarned: number }>('/api/v1/reviews', {
        method: 'POST',
        accessToken: session!.access_token,
        body: JSON.stringify({
          reviewableType: input.booking.booking_type,
          reviewableId: input.booking.reference_id,
          bookingId: input.booking.id,
          rating: input.rating,
          body: input.comment,
        }),
      }),
    onSuccess: (_data, variables) => {
      setReviewedIds((prev) => new Set(prev).add(variables.booking.id))
      void queryClient.invalidateQueries({ queryKey: ['my-bookings'] })
    },
  })

  if (bookings.isLoading) return <LoadingState />

  const rows = bookings.data?.bookings ?? []

  if (!rows.length) {
    return (
      <p className="rounded-2xl bg-cynophel-surface p-4 text-sm text-cynophel-muted">
        {t('booking.noBookings')}
      </p>
    )
  }

  return (
    <div className="space-y-4">
      {rows.map((booking) => (
        <article
          key={booking.id}
          className="rounded-2xl border border-cynophel-navy/10 bg-white p-4 shadow-sm"
        >
          <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-start">
            <div>
              <p className="font-bold text-cynophel-navy">{booking.booking_number}</p>
              <p className="text-sm text-cynophel-muted">
                {booking.metadata?.resource_name ?? booking.booking_type}
              </p>
              <p className="mt-1 text-sm text-cynophel-muted">
                {booking.start_date}
                {booking.end_date ? ` → ${booking.end_date}` : ''}
              </p>
            </div>
            <div className="text-sm">
              <p className="font-semibold text-cynophel-green-dark">
                {booking.currency} {booking.total_price}
              </p>
              <p className="mt-1 capitalize text-cynophel-muted">
                {booking.status} · {booking.payment_status}
              </p>
            </div>
          </div>

          {booking.status === 'confirmed' ? (
            <Button
              type="button"
              variant="outline"
              className="mt-4"
              disabled={cancelRequest.isPending}
              onClick={() => cancelRequest.mutate(booking.id)}
            >
              {t('booking.requestCancellation')}
            </Button>
          ) : null}

          {booking.status === 'completed' ? (
            <ReviewForm
              booking={booking}
              disabled={submitReview.isPending}
              done={false}
              pending={reviewedIds.has(booking.id)}
              onSubmit={(rating, comment) => submitReview.mutate({ booking, rating, comment })}
            />
          ) : null}
        </article>
      ))}
    </div>
  )
}
