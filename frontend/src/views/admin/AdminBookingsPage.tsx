'use client'

import { useCallback, useState } from 'react'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import { useTranslation } from 'react-i18next'
import { useAuth } from '@/context/AuthContext'
import { useAdminRole } from '@/components/admin/AdminGate'
import { LoadingState } from '@/components/content/LoadingState'
import {
  approveCancellationRequest,
  exportBookingsCsv,
  fetchBookingDetail,
  fetchBookingQueue,
  fetchBookingSummary,
  logBookingCommunication,
  rejectCancellationRequest,
  updateBookingNotes,
  updateBookingStatus,
} from '@/lib/admin-bookings'
import { canEditModule } from '@/lib/admin-roles'
import type { BookingDetail, BookingLedgerItem, BookingStatus, BookingTab } from '@/types/booking-admin'

function formatDate(value: string | null): string {
  if (!value) return '—'
  return new Intl.DateTimeFormat('en-TZ', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  }).format(new Date(value))
}

function formatShortDate(value: string | null): string {
  if (!value) return '—'
  return new Intl.DateTimeFormat('en-TZ', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  }).format(new Date(value))
}

function formatMoney(amount: number, currency: string): string {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: currency || 'USD',
    maximumFractionDigits: 2,
  }).format(amount)
}

function StatusBadge({ status, tone }: { status: string; tone?: 'booking' | 'payment' }) {
  const bookingTone =
    status === 'confirmed' || status === 'completed' || status === 'paid'
      ? 'bg-emerald-100 text-emerald-800'
      : status === 'pending'
        ? 'bg-amber-100 text-amber-800'
        : status === 'cancelled' || status === 'failed'
          ? 'bg-red-100 text-red-800'
          : 'bg-slate-200 text-slate-700'

  const paymentTone =
    status === 'paid'
      ? 'bg-emerald-100 text-emerald-800'
      : status === 'pending'
        ? 'bg-amber-100 text-amber-800'
        : status === 'refunded'
          ? 'bg-slate-200 text-slate-700'
          : 'bg-red-100 text-red-800'

  return (
    <span
      className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase ${
        tone === 'payment' ? paymentTone : bookingTone
      }`}
    >
      {status}
    </span>
  )
}

function SummaryCard({ label, value, hint }: { label: string; value: string; hint?: string }) {
  return (
    <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
      <p className="text-xs font-bold uppercase tracking-wide text-slate-500">{label}</p>
      <p className="mt-2 text-2xl font-bold text-slate-900">{value}</p>
      {hint ? <p className="mt-1 text-xs text-slate-500">{hint}</p> : null}
    </div>
  )
}

function BookingTable({
  items,
  selectedId,
  onSelect,
}: {
  items: BookingLedgerItem[]
  selectedId: string | null
  onSelect: (id: string) => void
}) {
  const { t } = useTranslation()

  if (!items.length) {
    return (
      <p className="rounded-lg bg-slate-50 px-4 py-8 text-center text-sm text-slate-500">
        {t('admin.bookings.empty')}
      </p>
    )
  }

  return (
    <div className="overflow-x-auto">
      <table className="min-w-full divide-y divide-slate-200 text-left text-sm">
        <thead className="text-xs uppercase tracking-wide text-slate-500">
          <tr>
            <th className="py-3 pr-4">{t('admin.bookings.colBooking')}</th>
            <th className="px-4 py-3">{t('admin.bookings.colCustomer')}</th>
            <th className="px-4 py-3">{t('admin.bookings.colDates')}</th>
            <th className="px-4 py-3">{t('admin.bookings.colAmount')}</th>
            <th className="py-3 pl-4">{t('admin.bookings.colStatus')}</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-100">
          {items.map((item) => (
            <tr
              key={item.id}
              onClick={() => onSelect(item.id)}
              className={`cursor-pointer transition hover:bg-slate-50 ${
                selectedId === item.id ? 'bg-slate-100' : ''
              }`}
            >
              <td className="py-3 pr-4">
                <p className="font-medium text-slate-900">{item.booking_number}</p>
                <p className="text-xs capitalize text-slate-500">
                  {item.booking_type}
                  {item.resource_name ? ` · ${item.resource_name}` : ''}
                </p>
              </td>
              <td className="px-4 py-3 text-slate-700">
                {item.contact_name ?? item.profiles?.full_name ?? item.contact_email ?? '—'}
              </td>
              <td className="px-4 py-3 text-slate-600">
                {formatShortDate(item.start_date)}
                {item.end_date ? ` → ${formatShortDate(item.end_date)}` : ''}
              </td>
              <td className="px-4 py-3 font-medium text-slate-900">
                {formatMoney(item.total_price, item.currency)}
              </td>
              <td className="py-3 pl-4">
                <div className="flex flex-wrap items-center gap-1.5">
                  <StatusBadge status={item.status} />
                  <StatusBadge status={item.payment_status} tone="payment" />
                  {item.pending_cancellation ? (
                    <span className="rounded-full bg-orange-100 px-2 py-0.5 text-[10px] font-bold uppercase text-orange-800">
                      {t('admin.bookings.cancelRequested')}
                    </span>
                  ) : null}
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

function DetailPanel({
  booking,
  canEdit,
  onClose,
  onRefresh,
}: {
  booking: BookingDetail
  canEdit: boolean
  onClose: () => void
  onRefresh: () => void
}) {
  const { t } = useTranslation()
  const { session } = useAuth()
  const queryClient = useQueryClient()

  const [adminNotes, setAdminNotes] = useState(booking.admin_notes ?? '')
  const [statusNote, setStatusNote] = useState('')
  const [cancelNotes, setCancelNotes] = useState('')
  const [commChannel, setCommChannel] = useState<'email' | 'whatsapp'>('email')
  const [commSubject, setCommSubject] = useState('')
  const [commMessage, setCommMessage] = useState('')
  const [actionError, setActionError] = useState<string | null>(null)

  const token = session?.access_token ?? ''
  const pendingRequest = booking.cancellation_requests.find((request) => request.status === 'pending')

  const invalidate = useCallback(() => {
    void queryClient.invalidateQueries({ queryKey: ['admin', 'bookings'] })
    onRefresh()
  }, [queryClient, onRefresh])

  const run = async (action: () => Promise<unknown>) => {
    setActionError(null)
    try {
      await action()
      invalidate()
    } catch (error) {
      setActionError(error instanceof Error ? error.message : t('admin.bookings.actionError'))
    }
  }

  const setStatus = (status: BookingStatus) =>
    run(() => updateBookingStatus(token, booking.id, status, statusNote.trim() || undefined))

  return (
    <div className="flex h-full flex-col rounded-xl border border-slate-200 bg-white shadow-sm">
      <div className="flex items-start justify-between gap-3 border-b border-slate-200 px-5 py-4">
        <div>
          <p className="text-xs font-bold uppercase tracking-wide text-slate-500">
            {t('admin.bookings.detailTitle')}
          </p>
          <h2 className="mt-1 text-lg font-bold text-slate-900">{booking.booking_number}</h2>
          <div className="mt-2 flex flex-wrap items-center gap-2">
            <StatusBadge status={booking.status} />
            <StatusBadge status={booking.payment_status} tone="payment" />
          </div>
        </div>
        <button
          type="button"
          onClick={onClose}
          className="rounded-lg border border-slate-300 px-3 py-1.5 text-sm text-slate-700"
        >
          {t('admin.bookings.close')}
        </button>
      </div>

      <div className="flex-1 space-y-5 overflow-y-auto px-5 py-4 text-sm">
        <section>
          <h3 className="text-xs font-bold uppercase text-slate-500">{t('admin.bookings.bookingInfo')}</h3>
          <dl className="mt-2 grid gap-2 sm:grid-cols-2">
            <div>
              <dt className="text-slate-500">{t('admin.bookings.type')}</dt>
              <dd className="font-medium capitalize text-slate-900">{booking.booking_type}</dd>
            </div>
            <div>
              <dt className="text-slate-500">{t('admin.bookings.resource')}</dt>
              <dd className="font-medium text-slate-900">{booking.resource_name ?? '—'}</dd>
            </div>
            <div>
              <dt className="text-slate-500">{t('admin.bookings.dates')}</dt>
              <dd className="font-medium text-slate-900">
                {formatShortDate(booking.start_date)}
                {booking.end_date ? ` → ${formatShortDate(booking.end_date)}` : ''}
              </dd>
            </div>
            <div>
              <dt className="text-slate-500">{t('admin.bookings.guests')}</dt>
              <dd className="font-medium text-slate-900">
                {booking.guests} ({booking.adults} {t('admin.bookings.adults')}
                {booking.children ? `, ${booking.children} ${t('admin.bookings.children')}` : ''})
              </dd>
            </div>
            <div>
              <dt className="text-slate-500">{t('admin.bookings.amount')}</dt>
              <dd className="font-medium text-slate-900">
                {formatMoney(booking.total_price, booking.currency)}
              </dd>
            </div>
            <div>
              <dt className="text-slate-500">{t('admin.bookings.created')}</dt>
              <dd className="font-medium text-slate-900">{formatDate(booking.created_at)}</dd>
            </div>
          </dl>
          {booking.special_requests ? (
            <p className="mt-3 rounded-lg bg-slate-50 p-3 text-slate-700">
              <span className="font-semibold">{t('admin.bookings.specialRequests')}: </span>
              {booking.special_requests}
            </p>
          ) : null}
        </section>

        <section>
          <h3 className="text-xs font-bold uppercase text-slate-500">{t('admin.bookings.customer')}</h3>
          <dl className="mt-2 grid gap-2">
            <div>
              <dt className="text-slate-500">{t('admin.bookings.contactName')}</dt>
              <dd className="font-medium text-slate-900">{booking.contact_name ?? booking.profiles?.full_name ?? '—'}</dd>
            </div>
            <div>
              <dt className="text-slate-500">{t('admin.bookings.contactEmail')}</dt>
              <dd className="font-medium text-slate-900">{booking.contact_email ?? booking.profiles?.email ?? '—'}</dd>
            </div>
            <div>
              <dt className="text-slate-500">{t('admin.bookings.contactPhone')}</dt>
              <dd className="font-medium text-slate-900">{booking.contact_phone ?? booking.profiles?.phone ?? '—'}</dd>
            </div>
          </dl>
        </section>

        {booking.payments.length ? (
          <section>
            <h3 className="text-xs font-bold uppercase text-slate-500">{t('admin.bookings.payments')}</h3>
            <ul className="mt-2 space-y-2">
              {booking.payments.map((payment) => (
                <li key={payment.id} className="rounded-lg border border-slate-200 p-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="font-medium text-slate-900">
                      {formatMoney(payment.amount, payment.currency)}
                    </span>
                    <StatusBadge status={payment.status} tone="payment" />
                  </div>
                  <p className="mt-1 text-xs text-slate-500">
                    {payment.provider_label ?? payment.method}
                    {payment.paid_at ? ` · ${formatDate(payment.paid_at)}` : ''}
                  </p>
                </li>
              ))}
            </ul>
            <p className="mt-2 text-xs text-slate-500">{t('admin.bookings.paymentsHint')}</p>
          </section>
        ) : null}

        {pendingRequest ? (
          <section className="rounded-lg border border-orange-200 bg-orange-50 p-4">
            <h3 className="text-xs font-bold uppercase text-orange-800">{t('admin.bookings.cancellationTitle')}</h3>
            <p className="mt-2 text-sm text-orange-900">{pendingRequest.reason ?? t('admin.bookings.noReason')}</p>
            {canEdit ? (
              <div className="mt-3 space-y-2">
                <textarea
                  value={cancelNotes}
                  onChange={(e) => setCancelNotes(e.target.value)}
                  rows={2}
                  placeholder={t('admin.bookings.cancelNotesPlaceholder')}
                  className="w-full rounded-lg border border-orange-200 px-3 py-2 text-sm"
                />
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() =>
                      void run(() => approveCancellationRequest(token, pendingRequest.id, cancelNotes.trim() || undefined))
                    }
                    className="rounded-lg bg-orange-800 px-3 py-2 text-sm font-semibold text-white"
                  >
                    {t('admin.bookings.approveCancel')}
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      void run(() => rejectCancellationRequest(token, pendingRequest.id, cancelNotes.trim() || undefined))
                    }
                    className="rounded-lg border border-orange-300 px-3 py-2 text-sm font-semibold text-orange-900"
                  >
                    {t('admin.bookings.rejectCancel')}
                  </button>
                </div>
              </div>
            ) : null}
          </section>
        ) : null}

        <section>
          <h3 className="text-xs font-bold uppercase text-slate-500">{t('admin.bookings.adminNotes')}</h3>
          <textarea
            value={adminNotes}
            onChange={(e) => setAdminNotes(e.target.value)}
            rows={4}
            disabled={!canEdit}
            placeholder={t('admin.bookings.adminNotesPlaceholder')}
            className="mt-2 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm disabled:bg-slate-50"
          />
          {canEdit ? (
            <button
              type="button"
              onClick={() => void run(() => updateBookingNotes(token, booking.id, adminNotes))}
              className="mt-2 rounded-lg border border-slate-300 px-3 py-2 text-sm font-semibold text-slate-800"
            >
              {t('admin.bookings.saveNotes')}
            </button>
          ) : null}
        </section>

        {canEdit ? (
          <>
            <section>
              <h3 className="text-xs font-bold uppercase text-slate-500">{t('admin.bookings.statusActions')}</h3>
              <input
                value={statusNote}
                onChange={(e) => setStatusNote(e.target.value)}
                placeholder={t('admin.bookings.statusNotePlaceholder')}
                className="mt-2 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              />
              <div className="mt-2 grid grid-cols-2 gap-2">
                {booking.status === 'pending' ? (
                  <button
                    type="button"
                    onClick={() => void setStatus('confirmed')}
                    className="rounded-lg bg-emerald-700 px-3 py-2 text-sm font-semibold text-white"
                  >
                    {t('admin.bookings.confirm')}
                  </button>
                ) : null}
                {booking.status === 'confirmed' ? (
                  <button
                    type="button"
                    onClick={() => void setStatus('completed')}
                    className="rounded-lg bg-cynophel-navy px-3 py-2 text-sm font-semibold text-white"
                  >
                    {t('admin.bookings.complete')}
                  </button>
                ) : null}
                {['pending', 'confirmed'].includes(booking.status) ? (
                  <button
                    type="button"
                    onClick={() => void setStatus('cancelled')}
                    className="rounded-lg border border-red-300 px-3 py-2 text-sm font-semibold text-red-800"
                  >
                    {t('admin.bookings.cancel')}
                  </button>
                ) : null}
              </div>
            </section>

            <section>
              <h3 className="text-xs font-bold uppercase text-slate-500">{t('admin.bookings.communicateTitle')}</h3>
              <p className="mt-1 text-xs text-slate-500">{t('admin.bookings.communicateHint')}</p>
              <div className="mt-2 flex gap-2">
                {(['email', 'whatsapp'] as const).map((channel) => (
                  <button
                    key={channel}
                    type="button"
                    onClick={() => setCommChannel(channel)}
                    className={`rounded-full px-3 py-1 text-xs font-semibold capitalize ${
                      commChannel === channel ? 'bg-slate-900 text-white' : 'bg-slate-100 text-slate-700'
                    }`}
                  >
                    {channel}
                  </button>
                ))}
              </div>
              <input
                value={commSubject}
                onChange={(e) => setCommSubject(e.target.value)}
                placeholder={t('admin.bookings.commSubjectPlaceholder')}
                className="mt-2 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              />
              <textarea
                value={commMessage}
                onChange={(e) => setCommMessage(e.target.value)}
                rows={3}
                placeholder={t('admin.bookings.commMessagePlaceholder')}
                className="mt-2 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              />
              <button
                type="button"
                onClick={() =>
                  void run(() =>
                    logBookingCommunication(token, booking.id, {
                      channel: commChannel,
                      subject: commSubject.trim() || undefined,
                      message: commMessage,
                    }).then(() => {
                      setCommMessage('')
                      setCommSubject('')
                    }),
                  )
                }
                className="mt-2 rounded-lg bg-cynophel-navy px-3 py-2 text-sm font-semibold text-white"
              >
                {t('admin.bookings.logCommunication')}
              </button>
            </section>
          </>
        ) : (
          <div className="rounded-lg border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900">
            {t('admin.viewOnlyHint')}
          </div>
        )}

        {actionError ? <p className="text-sm text-red-600">{actionError}</p> : null}
      </div>
    </div>
  )
}

export function AdminBookingsPage() {
  const { t } = useTranslation()
  const { session } = useAuth()
  const adminRole = useAdminRole()
  const canEdit = canEditModule(adminRole, 'bookings')

  const [tab, setTab] = useState<BookingTab>('all')
  const [selectedId, setSelectedId] = useState<string | null>(null)
  const [search, setSearch] = useState('')
  const [fromDate, setFromDate] = useState('')
  const [toDate, setToDate] = useState('')
  const [exporting, setExporting] = useState(false)

  const filters = {
    tab,
    search: search.trim() || undefined,
    from: fromDate || undefined,
    to: toDate || undefined,
  }

  const summaryQuery = useQuery({
    queryKey: ['admin', 'bookings', 'summary'],
    enabled: Boolean(session?.access_token),
    queryFn: () => fetchBookingSummary(session!.access_token),
  })

  const queueQuery = useQuery({
    queryKey: ['admin', 'bookings', 'queue', filters],
    enabled: Boolean(session?.access_token),
    queryFn: () => fetchBookingQueue(session!.access_token, filters),
  })

  const detailQuery = useQuery({
    queryKey: ['admin', 'bookings', 'detail', selectedId],
    enabled: Boolean(session?.access_token && selectedId),
    queryFn: () => fetchBookingDetail(session!.access_token, selectedId!),
  })

  const summary = summaryQuery.data?.summary
  const items = queueQuery.data?.items ?? []

  const tabs: { key: BookingTab; label: string; count?: number }[] = [
    { key: 'all', label: t('admin.bookings.tabAll'), count: summary?.totalCount },
    { key: 'pending', label: t('admin.bookings.tabPending'), count: summary?.pendingCount },
    { key: 'confirmed', label: t('admin.bookings.tabConfirmed'), count: summary?.confirmedCount },
    { key: 'upcoming', label: t('admin.bookings.tabUpcoming'), count: summary?.upcomingCount },
    {
      key: 'cancellations',
      label: t('admin.bookings.tabCancellations'),
      count: summary?.cancellationRequestsPending,
    },
    { key: 'completed', label: t('admin.bookings.tabCompleted'), count: summary?.completedCount },
    { key: 'cancelled', label: t('admin.bookings.tabCancelled'), count: summary?.cancelledCount },
  ]

  const handleExport = async () => {
    if (!session?.access_token) return
    setExporting(true)
    try {
      const csv = await exportBookingsCsv(session.access_token, filters)
      const blob = new Blob([csv], { type: 'text/csv;charset=utf-8' })
      const url = URL.createObjectURL(blob)
      const link = document.createElement('a')
      link.href = url
      link.download = 'cynophel-bookings.csv'
      link.click()
      URL.revokeObjectURL(url)
    } finally {
      setExporting(false)
    }
  }

  return (
    <div className="space-y-6">
      <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <p className="text-xs font-bold uppercase tracking-widest text-slate-500">
              {t('admin.modules.bookings')}
            </p>
            <h1 className="mt-2 text-2xl font-bold text-slate-900">{t('admin.bookings.title')}</h1>
            <p className="mt-1 text-sm text-slate-600">{t('admin.bookings.subtitle')}</p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            {!canEdit ? (
              <span className="rounded-full bg-amber-100 px-3 py-1 text-xs font-bold uppercase text-amber-800">
                {t('admin.viewOnly')}
              </span>
            ) : null}
            <button
              type="button"
              disabled={exporting}
              onClick={() => void handleExport()}
              className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-semibold text-slate-800 disabled:opacity-50"
            >
              {exporting ? t('admin.bookings.exporting') : t('admin.bookings.exportCsv')}
            </button>
          </div>
        </div>
      </div>

      {summaryQuery.isLoading ? (
        <LoadingState />
      ) : summary ? (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <SummaryCard
            label={t('admin.bookings.statVolume')}
            value={formatMoney(summary.confirmedVolumeUsd, 'USD')}
            hint={t('admin.bookings.statVolumeHint')}
          />
          <SummaryCard label={t('admin.bookings.statPending')} value={String(summary.pendingCount)} />
          <SummaryCard
            label={t('admin.bookings.statCancellations')}
            value={String(summary.cancellationRequestsPending)}
            hint={t('admin.bookings.statCancellationsHint')}
          />
          <SummaryCard label={t('admin.bookings.statUpcoming')} value={String(summary.upcomingCount)} />
        </div>
      ) : null}

      <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_400px]">
        <section className="rounded-xl border border-slate-200 bg-white shadow-sm">
          <div className="flex flex-wrap gap-2 border-b border-slate-200 p-4">
            {tabs.map((item) => (
              <button
                key={item.key}
                type="button"
                onClick={() => {
                  setTab(item.key)
                  setSelectedId(null)
                }}
                className={`rounded-full px-4 py-2 text-sm font-semibold transition ${
                  tab === item.key
                    ? 'bg-slate-900 text-white'
                    : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                }`}
              >
                {item.label}
                {item.count != null ? ` (${item.count})` : ''}
              </button>
            ))}
          </div>

          <div className="flex flex-col gap-3 border-b border-slate-200 p-4 sm:flex-row">
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder={t('admin.bookings.searchPlaceholder')}
              className="flex-1 rounded-lg border border-slate-300 px-3 py-2 text-sm"
            />
            <input
              type="date"
              value={fromDate}
              onChange={(e) => setFromDate(e.target.value)}
              className="rounded-lg border border-slate-300 px-3 py-2 text-sm"
            />
            <input
              type="date"
              value={toDate}
              onChange={(e) => setToDate(e.target.value)}
              className="rounded-lg border border-slate-300 px-3 py-2 text-sm"
            />
          </div>

          <div className="p-4">
            {queueQuery.isLoading ? (
              <LoadingState />
            ) : queueQuery.isError ? (
              <p className="rounded-lg bg-red-50 p-4 text-sm text-red-700">{t('admin.bookings.loadError')}</p>
            ) : (
              <BookingTable items={items} selectedId={selectedId} onSelect={setSelectedId} />
            )}
          </div>
        </section>

        {selectedId && detailQuery.data?.item ? (
          <DetailPanel
            booking={detailQuery.data.item}
            canEdit={canEdit}
            onClose={() => setSelectedId(null)}
            onRefresh={() => {
              void detailQuery.refetch()
            }}
          />
        ) : (
          <div className="hidden rounded-xl border border-dashed border-slate-300 bg-slate-50 p-8 text-center text-sm text-slate-500 xl:flex xl:items-center xl:justify-center">
            {t('admin.bookings.selectHint')}
          </div>
        )}
      </div>
    </div>
  )
}
