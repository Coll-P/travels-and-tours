'use client'

import { useTranslation } from 'react-i18next'
import type { ListingVerificationStatus } from '@/types/listing-verification'

const STATUS_STYLES: Record<ListingVerificationStatus, string> = {
  pending_review: 'bg-slate-100 text-slate-700',
  under_review: 'bg-blue-100 text-blue-800',
  info_requested: 'bg-amber-100 text-amber-900',
  approved_live: 'bg-emerald-100 text-emerald-800',
  approved_hidden: 'bg-emerald-50 text-emerald-800 ring-1 ring-emerald-300',
  rejected: 'bg-red-100 text-red-800',
  suspended: 'bg-red-200 text-red-950',
}

export function VerificationStatusBadge({ status }: { status: ListingVerificationStatus }) {
  const { t } = useTranslation()
  return (
    <span
      className={`inline-flex rounded-full px-2.5 py-0.5 text-[11px] font-bold uppercase tracking-wide ${STATUS_STYLES[status]}`}
    >
      {t(`admin.hostVerification.status.${status}`)}
    </span>
  )
}

export function VerificationPriorityBadge({
  priority,
  workingDays,
}: {
  priority: 'normal' | 'amber' | 'red'
  workingDays: number
}) {
  const { t } = useTranslation()
  if (priority === 'normal') {
    return (
      <span className="text-xs text-slate-500">
        {t('admin.hostVerification.daysWaiting', { count: workingDays })}
      </span>
    )
  }

  const tone =
    priority === 'red'
      ? 'bg-red-100 text-red-800 ring-1 ring-red-300'
      : 'bg-amber-100 text-amber-900 ring-1 ring-amber-300'

  return (
    <span className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-bold uppercase ${tone}`}>
      {priority === 'red' ? t('admin.hostVerification.overdueAlert') : t('admin.hostVerification.priorityAmber')}
      <span className="font-normal normal-case">({workingDays}d)</span>
    </span>
  )
}
