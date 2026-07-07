'use client'

import { useCallback, useState } from 'react'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import { useTranslation } from 'react-i18next'
import { useAuth } from '@/context/AuthContext'
import { useAdminRole } from '@/components/admin/AdminGate'
import { LoadingState } from '@/components/content/LoadingState'
import {
  exportPaymentsCsv,
  fetchPaymentDetail,
  fetchPaymentLedger,
  fetchPaymentSummary,
  reconcilePayment,
  refundPayment,
  updatePaymentNotes,
} from '@/lib/admin-payments'
import { canEditModule } from '@/lib/admin-roles'
import type { PaymentDetail, PaymentLedgerItem, PaymentTab } from '@/types/payment-admin'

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

function formatMoney(amount: number, currency: string): string {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: currency || 'USD',
    maximumFractionDigits: 2,
  }).format(amount)
}

function PaymentStatusBadge({ status }: { status: string }) {
  const tone =
    status === 'paid'
      ? 'bg-emerald-100 text-emerald-800'
      : status === 'pending'
        ? 'bg-amber-100 text-amber-800'
        : status === 'refunded'
          ? 'bg-slate-200 text-slate-700'
          : 'bg-red-100 text-red-800'

  return (
    <span className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase ${tone}`}>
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

function PaymentTable({
  items,
  selectedId,
  onSelect,
}: {
  items: PaymentLedgerItem[]
  selectedId: string | null
  onSelect: (id: string) => void
}) {
  const { t } = useTranslation()

  if (!items.length) {
    return (
      <p className="rounded-lg bg-slate-50 px-4 py-8 text-center text-sm text-slate-500">
        {t('admin.payments.empty')}
      </p>
    )
  }

  return (
    <div className="overflow-x-auto">
      <table className="min-w-full divide-y divide-slate-200 text-left text-sm">
        <thead className="text-xs uppercase tracking-wide text-slate-500">
          <tr>
            <th className="py-3 pr-4">{t('admin.payments.colDate')}</th>
            <th className="px-4 py-3">{t('admin.payments.colBooking')}</th>
            <th className="px-4 py-3">{t('admin.payments.colCustomer')}</th>
            <th className="px-4 py-3">{t('admin.payments.colAmount')}</th>
            <th className="px-4 py-3">{t('admin.payments.colMethod')}</th>
            <th className="py-3 pl-4">{t('admin.payments.colStatus')}</th>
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
              <td className="py-3 pr-4 text-slate-600">{formatDate(item.created_at)}</td>
              <td className="px-4 py-3 font-medium text-slate-900">
                {item.bookings?.booking_number ?? '—'}
              </td>
              <td className="px-4 py-3 text-slate-700">
                {item.bookings?.contact_name ?? item.bookings?.contact_email ?? '—'}
              </td>
              <td className="px-4 py-3 font-medium text-slate-900">
                {formatMoney(item.amount, item.currency)}
              </td>
              <td className="px-4 py-3 capitalize text-slate-600">
                {item.provider_label ?? item.method}
              </td>
              <td className="py-3 pl-4">
                <div className="flex flex-wrap items-center gap-1.5">
                  <PaymentStatusBadge status={item.status} />
                  {item.status === 'paid' && !item.reconciled_at ? (
                    <span className="rounded-full bg-amber-50 px-2 py-0.5 text-[10px] font-bold uppercase text-amber-800">
                      {t('admin.payments.unreconciled')}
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
  payment,
  canEdit,
  onClose,
  onRefresh,
}: {
  payment: PaymentDetail
  canEdit: boolean
  onClose: () => void
  onRefresh: () => void
}) {
  const { t } = useTranslation()
  const { session } = useAuth()
  const queryClient = useQueryClient()
  const [adminNotes, setAdminNotes] = useState(payment.admin_notes ?? '')
  const [refundReason, setRefundReason] = useState('')
  const [actionError, setActionError] = useState<string | null>(null)

  const token = session?.access_token ?? ''
  const id = payment.id

  const invalidate = useCallback(() => {
    void queryClient.invalidateQueries({ queryKey: ['admin', 'payments'] })
    onRefresh()
  }, [queryClient, onRefresh])

  const run = async (action: () => Promise<unknown>) => {
    setActionError(null)
    try {
      await action()
      invalidate()
    } catch (error) {
      setActionError(error instanceof Error ? error.message : t('admin.payments.actionError'))
    }
  }

  return (
    <div className="flex h-full flex-col rounded-xl border border-slate-200 bg-white shadow-sm">
      <div className="flex items-start justify-between gap-3 border-b border-slate-200 px-5 py-4">
        <div>
          <p className="text-xs font-bold uppercase tracking-wide text-slate-500">
            {t('admin.payments.detailTitle')}
          </p>
          <h2 className="mt-1 text-lg font-bold text-slate-900">
            {payment.bookings?.booking_number ?? payment.id.slice(0, 8)}
          </h2>
          <div className="mt-2 flex flex-wrap items-center gap-2">
            <PaymentStatusBadge status={payment.status} />
            {payment.reconciled_at ? (
              <span className="rounded-full bg-emerald-50 px-2.5 py-0.5 text-[10px] font-bold uppercase text-emerald-800">
                {t('admin.payments.reconciled')}
              </span>
            ) : null}
          </div>
        </div>
        <button
          type="button"
          onClick={onClose}
          className="rounded-lg border border-slate-300 px-3 py-1.5 text-sm text-slate-700"
        >
          {t('admin.payments.close')}
        </button>
      </div>

      <div className="flex-1 space-y-5 overflow-y-auto px-5 py-4">
        <div className="grid gap-3 sm:grid-cols-2">
          <div>
            <p className="text-xs font-semibold uppercase text-slate-500">{t('admin.payments.amount')}</p>
            <p className="mt-1 font-semibold text-slate-900">
              {formatMoney(payment.amount, payment.currency)}
            </p>
          </div>
          <div>
            <p className="text-xs font-semibold uppercase text-slate-500">{t('admin.payments.method')}</p>
            <p className="mt-1 capitalize text-slate-900">{payment.provider_label ?? payment.method}</p>
          </div>
          <div>
            <p className="text-xs font-semibold uppercase text-slate-500">{t('admin.payments.paidAt')}</p>
            <p className="mt-1 text-slate-900">{formatDate(payment.paid_at)}</p>
          </div>
          <div>
            <p className="text-xs font-semibold uppercase text-slate-500">{t('admin.payments.createdAt')}</p>
            <p className="mt-1 text-slate-900">{formatDate(payment.created_at)}</p>
          </div>
        </div>

        <div className="rounded-lg border border-slate-200 bg-slate-50 p-4">
          <p className="text-sm font-semibold text-slate-900">{t('admin.payments.bookingInfo')}</p>
          <dl className="mt-3 space-y-2 text-sm">
            <div className="flex justify-between gap-4">
              <dt className="text-slate-500">{t('admin.payments.customer')}</dt>
              <dd className="text-right text-slate-900">
                {payment.bookings?.contact_name ?? '—'}
                {payment.bookings?.contact_email ? (
                  <span className="block text-xs text-slate-500">{payment.bookings.contact_email}</span>
                ) : null}
              </dd>
            </div>
            <div className="flex justify-between gap-4">
              <dt className="text-slate-500">{t('admin.payments.bookingType')}</dt>
              <dd className="capitalize text-slate-900">{payment.bookings?.booking_type ?? '—'}</dd>
            </div>
            <div className="flex justify-between gap-4">
              <dt className="text-slate-500">{t('admin.payments.bookingStatus')}</dt>
              <dd className="capitalize text-slate-900">{payment.bookings?.status ?? '—'}</dd>
            </div>
          </dl>
        </div>

        <div className="rounded-lg border border-slate-200 p-4">
          <p className="text-sm font-semibold text-slate-900">{t('admin.payments.providerRefs')}</p>
          <dl className="mt-3 space-y-2 text-sm">
            <div>
              <dt className="text-slate-500">{t('admin.payments.transactionId')}</dt>
              <dd className="break-all font-mono text-xs text-slate-800">{payment.transaction_id ?? '—'}</dd>
            </div>
            <div>
              <dt className="text-slate-500">{t('admin.payments.azampayId')}</dt>
              <dd className="break-all font-mono text-xs text-slate-800">
                {payment.azampay_transaction_id ?? '—'}
              </dd>
            </div>
            <div>
              <dt className="text-slate-500">{t('admin.payments.externalId')}</dt>
              <dd className="break-all font-mono text-xs text-slate-800">{payment.external_id ?? '—'}</dd>
            </div>
          </dl>
        </div>

        {payment.refund_reason ? (
          <div className="rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-900">
            <p className="font-semibold">{t('admin.payments.refundReason')}</p>
            <p className="mt-1">{payment.refund_reason}</p>
            <p className="mt-2 text-xs text-red-700">{formatDate(payment.refunded_at)}</p>
          </div>
        ) : null}

        <div>
          <label className="text-sm font-semibold text-slate-900">{t('admin.payments.adminNotes')}</label>
          <textarea
            value={adminNotes}
            onChange={(e) => setAdminNotes(e.target.value)}
            rows={3}
            disabled={!canEdit}
            className="mt-2 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm disabled:bg-slate-50"
            placeholder={t('admin.payments.adminNotesPlaceholder')}
          />
          {canEdit ? (
            <button
              type="button"
              onClick={() => void run(() => updatePaymentNotes(token, id, adminNotes))}
              className="mt-2 rounded-lg border border-slate-300 px-4 py-2 text-sm font-semibold text-slate-800"
            >
              {t('admin.payments.saveNotes')}
            </button>
          ) : null}
        </div>

        {Object.keys(payment.provider_response).length ? (
          <details className="rounded-lg border border-slate-200 p-4">
            <summary className="cursor-pointer text-sm font-semibold text-slate-900">
              {t('admin.payments.providerResponse')}
            </summary>
            <pre className="mt-3 max-h-48 overflow-auto rounded bg-slate-900 p-3 text-xs text-slate-100">
              {JSON.stringify(payment.provider_response, null, 2)}
            </pre>
          </details>
        ) : null}

        {actionError ? <p className="text-sm text-red-600">{actionError}</p> : null}
      </div>

      {canEdit ? (
        <div className="space-y-3 border-t border-slate-200 px-5 py-4">
          {payment.status === 'paid' && !payment.reconciled_at ? (
            <button
              type="button"
              onClick={() => void run(() => reconcilePayment(token, id, adminNotes))}
              className="w-full rounded-lg bg-emerald-600 px-4 py-2.5 text-sm font-semibold text-white"
            >
              {t('admin.payments.reconcile')}
            </button>
          ) : null}

          {payment.status === 'paid' ? (
            <div className="rounded-lg border border-slate-200 bg-white p-4">
              <p className="text-sm font-semibold text-slate-900">{t('admin.payments.refundTitle')}</p>
              <input
                value={refundReason}
                onChange={(e) => setRefundReason(e.target.value)}
                className="mt-2 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                placeholder={t('admin.payments.refundReasonPlaceholder')}
              />
              <button
                type="button"
                disabled={!refundReason.trim()}
                onClick={() => void run(() => refundPayment(token, id, refundReason.trim()))}
                className="mt-2 rounded-lg bg-red-700 px-4 py-2 text-sm font-semibold text-white disabled:opacity-50"
              >
                {t('admin.payments.refundSubmit')}
              </button>
            </div>
          ) : null}
        </div>
      ) : (
        <div className="border-t border-amber-200 bg-amber-50 px-5 py-4 text-sm text-amber-900">
          {t('admin.viewOnlyHint')}
        </div>
      )}
    </div>
  )
}

export function AdminPaymentsPage() {
  const { t } = useTranslation()
  const { session } = useAuth()
  const adminRole = useAdminRole()
  const canEdit = canEditModule(adminRole, 'payments')

  const [tab, setTab] = useState<PaymentTab>('all')
  const [selectedId, setSelectedId] = useState<string | null>(null)
  const [search, setSearch] = useState('')
  const [fromDate, setFromDate] = useState('')
  const [toDate, setToDate] = useState('')
  const [exporting, setExporting] = useState(false)

  const filters = {
    tab,
    search: search.trim() || undefined,
    from: fromDate ? `${fromDate}T00:00:00.000Z` : undefined,
    to: toDate ? `${toDate}T23:59:59.999Z` : undefined,
  }

  const summaryQuery = useQuery({
    queryKey: ['admin', 'payments', 'summary'],
    enabled: Boolean(session?.access_token),
    queryFn: () => fetchPaymentSummary(session!.access_token),
  })

  const ledgerQuery = useQuery({
    queryKey: ['admin', 'payments', 'ledger', filters],
    enabled: Boolean(session?.access_token),
    queryFn: () => fetchPaymentLedger(session!.access_token, filters),
  })

  const detailQuery = useQuery({
    queryKey: ['admin', 'payments', 'detail', selectedId],
    enabled: Boolean(session?.access_token && selectedId),
    queryFn: () => fetchPaymentDetail(session!.access_token, selectedId!),
  })

  const summary = summaryQuery.data?.summary
  const items = ledgerQuery.data?.items ?? []

  const tabs: { key: PaymentTab; label: string; count?: number }[] = [
    { key: 'all', label: t('admin.payments.tabAll'), count: summary?.totalCount },
    { key: 'pending', label: t('admin.payments.tabPending'), count: summary?.pendingCount },
    { key: 'paid', label: t('admin.payments.tabPaid'), count: summary?.paidCount },
    { key: 'unreconciled', label: t('admin.payments.tabUnreconciled'), count: summary?.unreconciledCount },
    { key: 'failed', label: t('admin.payments.tabFailed'), count: summary?.failedCount },
    { key: 'refunded', label: t('admin.payments.tabRefunded'), count: summary?.refundedCount },
  ]

  const handleExport = async () => {
    if (!session?.access_token) return
    setExporting(true)
    try {
      const csv = await exportPaymentsCsv(session.access_token, filters)
      const blob = new Blob([csv], { type: 'text/csv;charset=utf-8' })
      const url = URL.createObjectURL(blob)
      const link = document.createElement('a')
      link.href = url
      link.download = 'cynophel-payments.csv'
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
              {t('admin.modules.payments')}
            </p>
            <h1 className="mt-2 text-2xl font-bold text-slate-900">{t('admin.payments.title')}</h1>
            <p className="mt-1 text-sm text-slate-600">{t('admin.payments.subtitle')}</p>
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
              {exporting ? t('admin.payments.exporting') : t('admin.payments.exportCsv')}
            </button>
          </div>
        </div>
      </div>

      {summaryQuery.isLoading ? (
        <LoadingState />
      ) : summary ? (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <SummaryCard
            label={t('admin.payments.statPaidVolume')}
            value={formatMoney(summary.paidVolumeUsd, 'USD')}
            hint={t('admin.payments.statPaidVolumeHint')}
          />
          <SummaryCard
            label={t('admin.payments.statPending')}
            value={String(summary.pendingCount)}
          />
          <SummaryCard
            label={t('admin.payments.statUnreconciled')}
            value={String(summary.unreconciledCount)}
            hint={t('admin.payments.statUnreconciledHint')}
          />
          <SummaryCard
            label={t('admin.payments.statFailed')}
            value={String(summary.failedCount)}
          />
        </div>
      ) : null}

      <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_380px]">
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
              placeholder={t('admin.payments.searchPlaceholder')}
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
            {ledgerQuery.isLoading ? (
              <LoadingState />
            ) : ledgerQuery.isError ? (
              <p className="rounded-lg bg-red-50 p-4 text-sm text-red-700">{t('admin.payments.loadError')}</p>
            ) : (
              <PaymentTable
                items={items}
                selectedId={selectedId}
                onSelect={setSelectedId}
              />
            )}
          </div>
        </section>

        {selectedId && detailQuery.data?.item ? (
          <DetailPanel
            payment={detailQuery.data.item}
            canEdit={canEdit}
            onClose={() => setSelectedId(null)}
            onRefresh={() => {
              void detailQuery.refetch()
            }}
          />
        ) : (
          <div className="hidden rounded-xl border border-dashed border-slate-300 bg-slate-50 p-8 text-center text-sm text-slate-500 xl:flex xl:items-center xl:justify-center">
            {t('admin.payments.selectHint')}
          </div>
        )}
      </div>
    </div>
  )
}
