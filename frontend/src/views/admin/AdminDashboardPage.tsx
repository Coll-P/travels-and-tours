'use client'

import { useQuery } from '@tanstack/react-query'
import Link from 'next/link'
import { useTranslation } from 'react-i18next'
import { useAuth } from '@/context/AuthContext'
import { useAdminRole } from '@/components/admin/AdminGate'
import { LoadingState } from '@/components/content/LoadingState'
import { createClient, isSupabaseConfigured } from '@/lib/supabase/client'
import { apiFetch } from '@/lib/api'
import {
  ADMIN_MODULE_LABELS,
  ADMIN_NAV_MODULES,
  ADMIN_ROLES,
  canAccessModule,
  canEditModule,
  getModuleAccess,
  type AdminAccessLevel,
  type AdminModule,
} from '@/lib/admin-roles'

interface PackageEnquiry {
  id: string
  package_title: string | null
  full_name: string
  email: string
  status: string
  created_at: string
}

interface PaymentRow {
  id: string
  amount: number
  currency: string
  status: string
  method: string
  provider_label: string | null
  created_at: string
  bookings?: { booking_number?: string; contact_name?: string }
}

function formatDate(value: string | null): string {
  if (!value) return '-'
  return new Intl.DateTimeFormat('en-TZ', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  }).format(new Date(value))
}

function statusBadge(status: string) {
  const tone =
    status === 'paid' || status === 'confirmed'
      ? 'bg-emerald-100 text-emerald-800'
      : status === 'pending'
        ? 'bg-amber-100 text-amber-800'
        : 'bg-red-100 text-red-800'
  return (
    <span className={`rounded-full px-3 py-1 text-xs font-bold uppercase ${tone}`}>{status}</span>
  )
}

function accessBadge(level: AdminAccessLevel, t: (key: string) => string) {
  if (level === 'full') {
    return (
      <span className="font-semibold text-emerald-700">{t('admin.accessFull')}</span>
    )
  }
  if (level === 'view_only') {
    return (
      <span className="font-semibold text-amber-700">{t('admin.accessViewOnly')}</span>
    )
  }
  return <span className="text-slate-400">{t('admin.accessNone')}</span>
}

function AdminAccessMatrix() {
  const { t } = useTranslation()
  const role = useAdminRole()
  if (!role) return null

  const rows: AdminModule[] = ADMIN_NAV_MODULES

  return (
    <section className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm sm:p-6">
      <h2 className="text-lg font-bold text-slate-900">{t('admin.accessMatrixTitle')}</h2>
      <p className="mt-1 text-sm text-slate-500">{t('admin.accessMatrixSubtitle')}</p>
      <div className="mt-4 overflow-x-auto">
        <table className="min-w-full text-left text-sm">
          <thead>
            <tr className="border-b border-slate-200 text-xs uppercase tracking-wide text-slate-500">
              <th className="py-2 pr-4">{t('admin.moduleColumn')}</th>
              <th className="py-2">{t('admin.yourAccess')}</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {rows.map((module) => (
              <tr key={module}>
                <td className="py-2.5 pr-4 font-medium text-slate-800">
                  {t(ADMIN_MODULE_LABELS[module])}
                </td>
                <td className="py-2.5">{accessBadge(getModuleAccess(role, module), t)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  )
}

export function AdminDashboardPage() {
  const { t } = useTranslation()
  const { session } = useAuth()
  const adminRole = useAdminRole()
  const roleDef = ADMIN_ROLES.find((r) => r.key === adminRole)

  const showPayments = canAccessModule(adminRole, 'payments')
  const showBookings = canAccessModule(adminRole, 'bookings')
  const paymentsReadOnly = showPayments && !canEditModule(adminRole, 'payments')

  const enquiries = useQuery({
    queryKey: ['admin', 'package-enquiries'],
    enabled: Boolean(showBookings && isSupabaseConfigured()),
    queryFn: async () => {
      const { data, error } = await createClient()
        .from('package_enquiries')
        .select('id, package_title, full_name, email, status, created_at')
        .order('created_at', { ascending: false })
        .limit(20)

      if (error) throw error
      return (data ?? []) as PackageEnquiry[]
    },
  })

  const payments = useQuery({
    queryKey: ['admin', 'payments'],
    enabled: Boolean(showPayments && session?.access_token),
    queryFn: () =>
      apiFetch<{ payments: PaymentRow[] }>('/api/v1/payments/ledger', {
        accessToken: session!.access_token,
      }),
  })

  const paymentRows = payments.data?.payments ?? []

  return (
    <div className="space-y-6">
      <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
        <p className="text-xs font-bold uppercase tracking-widest text-slate-500">
          {t('admin.modules.dashboard')}
        </p>
        <h1 className="mt-2 text-2xl font-bold text-slate-900">{t('admin.dashboardTitle')}</h1>
        {roleDef ? (
          <p className="mt-1 text-sm text-slate-600">
            {t(roleDef.labelKey)} — {t(roleDef.descriptionKey)}
          </p>
        ) : null}
      </div>

      <AdminAccessMatrix />

      <section className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-lg font-bold text-slate-900">{t('admin.analytics.title')}</h2>
            <p className="mt-1 text-sm text-slate-500">{t('admin.analytics.dashboardHint')}</p>
          </div>
          <Link
            href="/admin/analytics"
            className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-semibold text-slate-800"
          >
            {t('admin.analytics.viewDetails')}
          </Link>
          <Link
            href="/admin/reviews"
            className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-semibold text-slate-800"
          >
            {t('admin.reviews.title')}
          </Link>
        </div>
      </section>

      {showPayments ? (
        <section className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm sm:p-6">
          <div className="mb-5 flex flex-col justify-between gap-2 sm:flex-row sm:items-center">
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="text-lg font-bold text-slate-900">{t('admin.modules.payments')}</h2>
                {paymentsReadOnly ? (
                  <span className="rounded-full bg-amber-100 px-2.5 py-0.5 text-[10px] font-bold uppercase text-amber-800">
                    {t('admin.viewOnly')}
                  </span>
                ) : null}
              </div>
              <p className="text-sm text-slate-500">{t('admin.paymentsSubtitle')}</p>
            </div>
            <span className="rounded-full bg-slate-100 px-3 py-1 text-sm font-semibold text-slate-700">
              {paymentRows.length}
            </span>
          </div>

          {payments.isLoading ? (
            <LoadingState />
          ) : payments.isError ? (
            <p className="rounded-lg bg-red-50 p-4 text-sm text-red-700">{t('admin.paymentsError')}</p>
          ) : !paymentRows.length ? (
            <p className="rounded-lg bg-slate-50 p-4 text-sm text-slate-500">{t('admin.paymentsEmpty')}</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-slate-200 text-left text-sm">
                <thead className="text-xs uppercase tracking-wide text-slate-500">
                  <tr>
                    <th className="py-3 pr-4">Date</th>
                    <th className="px-4 py-3">Booking</th>
                    <th className="px-4 py-3">Amount</th>
                    <th className="py-3 pl-4">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {paymentRows.slice(0, 10).map((row) => (
                    <tr key={row.id}>
                      <td className="py-3 pr-4 text-slate-500">{formatDate(row.created_at)}</td>
                      <td className="px-4 py-3 font-medium text-slate-900">
                        {row.bookings?.booking_number ?? '-'}
                      </td>
                      <td className="px-4 py-3">
                        {row.currency} {row.amount}
                      </td>
                      <td className="py-3 pl-4">{statusBadge(row.status)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      ) : null}

      {showBookings ? (
        <section className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm sm:p-6">
          <div className="mb-5 flex flex-col justify-between gap-2 sm:flex-row sm:items-center">
            <div>
              <h2 className="text-lg font-bold text-slate-900">{t('admin.enquiriesTitle')}</h2>
              <p className="text-sm text-slate-500">{t('admin.enquiriesSubtitle')}</p>
            </div>
            <span className="rounded-full bg-slate-100 px-3 py-1 text-sm font-semibold text-slate-700">
              {enquiries.data?.length ?? 0}
            </span>
          </div>

          {enquiries.isLoading ? (
            <LoadingState />
          ) : enquiries.isError ? (
            <p className="rounded-lg bg-red-50 p-4 text-sm text-red-700">{t('admin.enquiriesError')}</p>
          ) : !enquiries.data?.length ? (
            <p className="rounded-lg bg-slate-50 p-4 text-sm text-slate-500">{t('admin.enquiriesEmpty')}</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-slate-200 text-left text-sm">
                <thead className="text-xs uppercase tracking-wide text-slate-500">
                  <tr>
                    <th className="py-3 pr-4">Date</th>
                    <th className="px-4 py-3">Package</th>
                    <th className="px-4 py-3">Traveller</th>
                    <th className="py-3 pl-4">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {enquiries.data.map((item) => (
                    <tr key={item.id}>
                      <td className="py-3 pr-4 text-slate-500">{formatDate(item.created_at)}</td>
                      <td className="px-4 py-3 font-medium text-slate-900">
                        {item.package_title ?? '-'}
                      </td>
                      <td className="px-4 py-3">
                        <p className="font-medium text-slate-900">{item.full_name}</p>
                        <p className="text-slate-500">{item.email}</p>
                      </td>
                      <td className="py-3 pl-4">{statusBadge(item.status)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      ) : null}
    </div>
  )
}
