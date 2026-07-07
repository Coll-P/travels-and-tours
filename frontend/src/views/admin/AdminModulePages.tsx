'use client'

import { useTranslation } from 'react-i18next'
import { useAdminRole } from '@/components/admin/AdminGate'
import {
  ADMIN_MODULE_LABELS,
  canAccessModule,
  isViewOnlyModule,
  type AdminModule,
} from '@/lib/admin-roles'
import { AdminHostVerificationPage as AdminHostVerificationPageView } from '@/views/admin/AdminHostVerificationPage'
import { AdminHostAccountsPage as AdminHostAccountsPageView } from '@/views/admin/AdminHostAccountsPage'
import { AdminPaymentsPage as AdminPaymentsPageView } from '@/views/admin/AdminPaymentsPage'
import { AdminUsersCynocashPage as AdminUsersCynocashPageView } from '@/views/admin/AdminUsersCynocashPage'
import { AdminContentPage as AdminContentPageView } from '@/views/admin/AdminContentPage'
import { AdminBookingsPage as AdminBookingsPageView } from '@/views/admin/AdminBookingsPage'
import { AdminAuditLogsPage as AdminAuditLogsPageView } from '@/views/admin/AdminAuditLogsPage'

function AdminModulePlaceholder({
  titleKey,
  bodyKey,
  viewOnly,
}: {
  titleKey: string
  bodyKey: string
  viewOnly: boolean
}) {
  const { t } = useTranslation()
  return (
    <div className="rounded-xl border border-slate-200 bg-white p-8 shadow-sm">
      <div className="flex flex-wrap items-center gap-3">
        <h1 className="text-2xl font-bold text-slate-900">{t(titleKey)}</h1>
        {viewOnly ? (
          <span className="rounded-full bg-amber-100 px-3 py-1 text-xs font-bold uppercase text-amber-800">
            {t('admin.viewOnly')}
          </span>
        ) : (
          <span className="rounded-full bg-emerald-100 px-3 py-1 text-xs font-bold uppercase text-emerald-800">
            {t('admin.fullAccess')}
          </span>
        )}
      </div>
      <p className="mt-2 text-sm text-slate-600">{t(bodyKey)}</p>
      {viewOnly ? (
        <p className="mt-4 rounded-lg bg-amber-50 px-4 py-3 text-sm text-amber-900">
          {t('admin.viewOnlyHint')}
        </p>
      ) : null}
    </div>
  )
}

function AdminModulePage({
  module,
  bodyKey,
}: {
  module: AdminModule
  bodyKey: string
}) {
  const role = useAdminRole()
  const { t } = useTranslation()
  const titleKey = ADMIN_MODULE_LABELS[module]

  if (!canAccessModule(role, module)) {
    return (
      <div className="rounded-xl border border-red-200 bg-red-50 p-6 text-sm text-red-800">
        {t('admin.accessDenied')}
      </div>
    )
  }

  return (
    <AdminModulePlaceholder
      titleKey={titleKey}
      bodyKey={bodyKey}
      viewOnly={isViewOnlyModule(role, module)}
    />
  )
}

export function AdminHostVerificationPage() {
  const role = useAdminRole()
  const { t } = useTranslation()

  if (!canAccessModule(role, 'host_verification')) {
    return (
      <div className="rounded-xl border border-red-200 bg-red-50 p-6 text-sm text-red-800">
        {t('admin.accessDenied')}
      </div>
    )
  }

  return <AdminHostVerificationPageView />
}

export function AdminHostAccountsPage() {
  const role = useAdminRole()
  const { t } = useTranslation()

  if (!canAccessModule(role, 'host_accounts')) {
    return (
      <div className="rounded-xl border border-red-200 bg-red-50 p-6 text-sm text-red-800">
        {t('admin.accessDenied')}
      </div>
    )
  }

  return <AdminHostAccountsPageView />
}

export function AdminPaymentsPage() {
  const role = useAdminRole()
  const { t } = useTranslation()

  if (!canAccessModule(role, 'payments')) {
    return (
      <div className="rounded-xl border border-red-200 bg-red-50 p-6 text-sm text-red-800">
        {t('admin.accessDenied')}
      </div>
    )
  }

  return <AdminPaymentsPageView />
}

export function AdminUsersCynocashPage() {
  const role = useAdminRole()
  const { t } = useTranslation()

  if (!canAccessModule(role, 'users_cynocash')) {
    return (
      <div className="rounded-xl border border-red-200 bg-red-50 p-6 text-sm text-red-800">
        {t('admin.accessDenied')}
      </div>
    )
  }

  return <AdminUsersCynocashPageView />
}

export function AdminContentPage() {
  const role = useAdminRole()
  const { t } = useTranslation()

  if (!canAccessModule(role, 'content')) {
    return (
      <div className="rounded-xl border border-red-200 bg-red-50 p-6 text-sm text-red-800">
        {t('admin.accessDenied')}
      </div>
    )
  }

  return <AdminContentPageView />
}

export function AdminBookingsPage() {
  const role = useAdminRole()
  const { t } = useTranslation()

  if (!canAccessModule(role, 'bookings')) {
    return (
      <div className="rounded-xl border border-red-200 bg-red-50 p-6 text-sm text-red-800">
        {t('admin.accessDenied')}
      </div>
    )
  }

  return <AdminBookingsPageView />
}

export function AdminAuditLogsPage() {
  const role = useAdminRole()
  const { t } = useTranslation()

  if (!canAccessModule(role, 'audit_logs')) {
    return (
      <div className="rounded-xl border border-red-200 bg-red-50 p-6 text-sm text-red-800">
        {t('admin.accessDenied')}
      </div>
    )
  }

  return <AdminAuditLogsPageView />
}
