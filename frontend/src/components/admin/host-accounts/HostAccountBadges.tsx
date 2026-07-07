'use client'

import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import type { HostAccountStatus, HostCheckStatus } from '@/types/host-account'

const STATUS_STYLES: Record<HostAccountStatus, string> = {
  pending_verification: 'bg-slate-100 text-slate-700',
  verified_active: 'bg-emerald-100 text-emerald-800',
  subscription_lapsed: 'bg-amber-100 text-amber-900',
  licence_expired: 'bg-orange-100 text-orange-900',
  suspended: 'bg-red-100 text-red-800',
  banned: 'bg-red-200 text-red-950',
}

const CHECK_STYLES: Record<HostCheckStatus, string> = {
  not_submitted: 'bg-slate-100 text-slate-500',
  pending: 'bg-blue-100 text-blue-800',
  verified: 'bg-emerald-100 text-emerald-800',
  rejected: 'bg-red-100 text-red-800',
}

export function HostAccountStatusBadge({ status }: { status: HostAccountStatus }) {
  const { t } = useTranslation()
  return (
    <span
      className={`inline-flex rounded-full px-2.5 py-0.5 text-[11px] font-bold uppercase tracking-wide ${STATUS_STYLES[status]}`}
    >
      {t(`admin.hostAccounts.status.${status}`)}
    </span>
  )
}

export function HostCheckStatusBadge({ status }: { status: HostCheckStatus }) {
  const { t } = useTranslation()
  return (
    <span
      className={`inline-flex rounded-full px-2 py-0.5 text-[10px] font-bold uppercase ${CHECK_STYLES[status]}`}
    >
      {t(`admin.hostAccounts.check.${status}`)}
    </span>
  )
}

export function ChecklistItem({
  title,
  status,
  children,
  canEdit,
  onVerify,
  onReject,
}: {
  title: string
  status: HostCheckStatus
  children: React.ReactNode
  canEdit: boolean
  onVerify: () => void
  onReject: () => void
}) {
  const { t } = useTranslation()
  const [rejectNote, setRejectNote] = useState('')

  return (
    <div className="rounded-lg border border-slate-200 p-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h4 className="font-semibold text-slate-900">{title}</h4>
        <HostCheckStatusBadge status={status} />
      </div>
      <div className="mt-3 text-sm text-slate-600">{children}</div>
      {canEdit && status !== 'not_submitted' ? (
        <div className="mt-4 flex flex-wrap gap-2">
          <button
            type="button"
            onClick={onVerify}
            className="rounded-lg bg-emerald-700 px-3 py-1.5 text-xs font-semibold text-white"
          >
            {t('admin.hostAccounts.verify')}
          </button>
          <input
            type="text"
            value={rejectNote}
            onChange={(e) => setRejectNote(e.target.value)}
            placeholder={t('admin.hostAccounts.rejectNotePlaceholder')}
            className="min-w-[160px] flex-1 rounded-lg border border-slate-300 px-2 py-1.5 text-xs"
          />
          <button
            type="button"
            onClick={() => onReject()}
            className="rounded-lg bg-red-700 px-3 py-1.5 text-xs font-semibold text-white"
          >
            {t('admin.hostAccounts.reject')}
          </button>
        </div>
      ) : null}
    </div>
  )
}
