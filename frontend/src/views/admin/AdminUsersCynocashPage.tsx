'use client'

import { useCallback, useState } from 'react'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import { useTranslation } from 'react-i18next'
import { useAuth } from '@/context/AuthContext'
import { useAdminRole } from '@/components/admin/AdminGate'
import { LoadingState } from '@/components/content/LoadingState'
import {
  adjustUserCynocash,
  emailUser,
  exportUsersCsv,
  fetchRecentCynocashLedger,
  fetchUserDetail,
  fetchUsers,
  fetchUsersSummary,
  toggleUserActive,
} from '@/lib/admin-users-cynocash'
import { canEditModule } from '@/lib/admin-roles'
import type { UserDetail, UserListItem, UsersTab } from '@/types/users-cynocash'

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

function RoleBadge({ role }: { role: string }) {
  const tone =
    role === 'admin'
      ? 'bg-violet-100 text-violet-800'
      : role === 'host'
        ? 'bg-blue-100 text-blue-800'
        : 'bg-slate-100 text-slate-800'

  return (
    <span className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase ${tone}`}>
      {role}
    </span>
  )
}

function ActiveBadge({ active }: { active: boolean }) {
  return (
    <span
      className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase ${
        active ? 'bg-emerald-100 text-emerald-800' : 'bg-red-100 text-red-800'
      }`}
    >
      {active ? 'active' : 'inactive'}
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

function UserTable({
  items,
  selectedId,
  onSelect,
}: {
  items: UserListItem[]
  selectedId: string | null
  onSelect: (id: string) => void
}) {
  const { t } = useTranslation()

  if (!items.length) {
    return (
      <p className="rounded-lg bg-slate-50 px-4 py-8 text-center text-sm text-slate-500">
        {t('admin.usersCynocash.empty')}
      </p>
    )
  }

  return (
    <div className="overflow-x-auto">
      <table className="min-w-full divide-y divide-slate-200 text-left text-sm">
        <thead className="text-xs uppercase tracking-wide text-slate-500">
          <tr>
            <th className="py-3 pr-4">{t('admin.usersCynocash.colUser')}</th>
            <th className="px-4 py-3">{t('admin.usersCynocash.colRole')}</th>
            <th className="px-4 py-3">{t('admin.usersCynocash.colCynocash')}</th>
            <th className="px-4 py-3">{t('admin.usersCynocash.colBookings')}</th>
            <th className="px-4 py-3">{t('admin.usersCynocash.colSpent')}</th>
            <th className="py-3 pl-4">{t('admin.usersCynocash.colStatus')}</th>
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
                <p className="font-medium text-slate-900">{item.full_name ?? item.email}</p>
                <p className="text-xs text-slate-500">{item.email}</p>
              </td>
              <td className="px-4 py-3">
                <RoleBadge role={item.role} />
              </td>
              <td className="px-4 py-3 font-semibold text-cynophel-navy">
                {item.cynocash_eligible ? `${item.cynocash_balance} CC` : '—'}
              </td>
              <td className="px-4 py-3 text-slate-700">{item.booking_count}</td>
              <td className="px-4 py-3 font-medium text-slate-800">
                {item.total_spent > 0
                  ? `${item.total_spent_currency} ${item.total_spent.toLocaleString()}`
                  : '—'}
              </td>
              <td className="py-3 pl-4">
                <ActiveBadge active={item.is_active} />
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

function DetailPanel({
  user,
  canEdit,
  onClose,
  onRefresh,
}: {
  user: UserDetail
  canEdit: boolean
  onClose: () => void
  onRefresh: () => void
}) {
  const { t } = useTranslation()
  const { session } = useAuth()
  const queryClient = useQueryClient()
  const [adjustPoints, setAdjustPoints] = useState('')
  const [adjustReason, setAdjustReason] = useState('')
  const [adjustNote, setAdjustNote] = useState('')
  const [emailSubject, setEmailSubject] = useState('')
  const [emailMessage, setEmailMessage] = useState('')
  const [emailSent, setEmailSent] = useState(false)
  const [actionError, setActionError] = useState<string | null>(null)

  const token = session?.access_token ?? ''
  const id = user.id

  const invalidate = useCallback(() => {
    void queryClient.invalidateQueries({ queryKey: ['admin', 'users-cynocash'] })
    onRefresh()
  }, [queryClient, onRefresh])

  const run = async (action: () => Promise<unknown>) => {
    setActionError(null)
    try {
      await action()
      invalidate()
    } catch (error) {
      setActionError(error instanceof Error ? error.message : t('admin.usersCynocash.actionError'))
    }
  }

  return (
    <div className="flex h-full flex-col rounded-xl border border-slate-200 bg-white shadow-sm">
      <div className="flex items-start justify-between gap-3 border-b border-slate-200 px-5 py-4">
        <div>
          <p className="text-xs font-bold uppercase tracking-wide text-slate-500">
            {t('admin.usersCynocash.detailTitle')}
          </p>
          <h2 className="mt-1 text-lg font-bold text-slate-900">{user.full_name ?? user.email}</h2>
          <div className="mt-2 flex flex-wrap items-center gap-2">
            <RoleBadge role={user.role} />
            <ActiveBadge active={user.is_active} />
          </div>
        </div>
        <button
          type="button"
          onClick={onClose}
          className="rounded-lg border border-slate-300 px-3 py-1.5 text-sm text-slate-700"
        >
          {t('admin.usersCynocash.close')}
        </button>
      </div>

      <div className="flex-1 space-y-5 overflow-y-auto px-5 py-4">
        {user.cynocash_eligible ? (
          <div className="rounded-lg border border-cynophel-green/30 bg-cynophel-green/5 p-4">
            <p className="text-xs font-bold uppercase text-slate-500">{t('admin.usersCynocash.balance')}</p>
            <p className="mt-1 text-3xl font-bold text-cynophel-navy">{user.cynocash_balance} CC</p>
            <p className="mt-1 text-xs text-slate-600">
              {t('admin.usersCynocash.txCount', { count: user.cynocash_tx_count })}
            </p>
          </div>
        ) : (
          <div className="rounded-lg border border-slate-200 bg-slate-50 p-4 text-sm text-slate-600">
            {t('admin.usersCynocash.notEligible')}
          </div>
        )}

        <dl className="grid gap-3 text-sm sm:grid-cols-2">
          <div>
            <dt className="text-slate-500">{t('admin.usersCynocash.email')}</dt>
            <dd className="font-medium text-slate-900">{user.email}</dd>
          </div>
          <div>
            <dt className="text-slate-500">{t('admin.usersCynocash.phone')}</dt>
            <dd className="text-slate-900">{user.phone ?? '—'}</dd>
          </div>
          <div>
            <dt className="text-slate-500">{t('admin.usersCynocash.totalSpent')}</dt>
            <dd className="font-medium text-slate-900">
              {user.total_spent > 0
                ? `${user.total_spent_currency} ${user.total_spent.toLocaleString()}`
                : '—'}
            </dd>
          </div>
          <div>
            <dt className="text-slate-500">{t('admin.usersCynocash.joined')}</dt>
            <dd className="text-slate-900">{formatDate(user.created_at)}</dd>
          </div>
          <div>
            <dt className="text-slate-500">{t('admin.usersCynocash.lastSignIn')}</dt>
            <dd className="text-slate-900">{formatDate(user.last_sign_in_at)}</dd>
          </div>
        </dl>

        {user.recent_bookings.length ? (
          <div>
            <p className="text-sm font-semibold text-slate-900">{t('admin.usersCynocash.recentBookings')}</p>
            <ul className="mt-2 space-y-2">
              {user.recent_bookings.map((b) => (
                <li key={b.id} className="rounded-lg border border-slate-200 px-3 py-2 text-sm">
                  <span className="font-medium">{b.booking_number}</span>
                  <span className="ml-2 capitalize text-slate-500">{b.booking_type}</span>
                  <span className="ml-2 text-slate-600">
                    {b.currency} {b.total_price}
                  </span>
                </li>
              ))}
            </ul>
          </div>
        ) : null}

        {user.cynocash_eligible ? (
          <div>
            <p className="text-sm font-semibold text-slate-900">{t('admin.usersCynocash.ledgerTitle')}</p>
            {!user.cynocash_ledger.length ? (
              <p className="mt-2 text-sm text-slate-500">{t('admin.usersCynocash.ledgerEmpty')}</p>
            ) : (
              <ul className="mt-2 max-h-48 space-y-2 overflow-y-auto">
                {user.cynocash_ledger.map((entry) => (
                  <li key={entry.id} className="rounded-lg bg-slate-50 px-3 py-2 text-sm">
                    <div className="flex items-center justify-between gap-2">
                      <span className={`font-bold ${entry.points >= 0 ? 'text-emerald-700' : 'text-red-700'}`}>
                        {entry.points >= 0 ? '+' : ''}
                        {entry.points} CC
                      </span>
                      <span className="text-xs text-slate-500">{formatDate(entry.created_at)}</span>
                    </div>
                    <p className="mt-1 text-slate-700">{entry.reason}</p>
                    {entry.admin_note ? (
                      <p className="mt-1 text-xs text-slate-500">{entry.admin_note}</p>
                    ) : null}
                  </li>
                ))}
              </ul>
            )}
          </div>
        ) : null}

        {actionError ? <p className="text-sm text-red-600">{actionError}</p> : null}
      </div>

      {canEdit ? (
        <div className="space-y-3 border-t border-slate-200 px-5 py-4">
          {!user.admin_role ? (
            <button
              type="button"
              onClick={() => void run(() => toggleUserActive(token, id))}
              className={`w-full rounded-lg px-4 py-2.5 text-sm font-semibold text-white ${
                user.is_active ? 'bg-red-700' : 'bg-emerald-600'
              }`}
            >
              {user.is_active
                ? t('admin.usersCynocash.deactivate')
                : t('admin.usersCynocash.reactivate')}
            </button>
          ) : null}

          {user.cynocash_eligible ? (
            <div className="rounded-lg border border-slate-200 p-4">
              <p className="text-sm font-semibold text-slate-900">{t('admin.usersCynocash.adjustTitle')}</p>
              <input
                type="number"
                value={adjustPoints}
                onChange={(e) => setAdjustPoints(e.target.value)}
                placeholder={t('admin.usersCynocash.adjustPointsPlaceholder')}
                className="mt-2 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              />
              <input
                value={adjustReason}
                onChange={(e) => setAdjustReason(e.target.value)}
                placeholder={t('admin.usersCynocash.adjustReasonPlaceholder')}
                className="mt-2 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              />
              <input
                value={adjustNote}
                onChange={(e) => setAdjustNote(e.target.value)}
                placeholder={t('admin.usersCynocash.adjustNotePlaceholder')}
                className="mt-2 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              />
              <button
                type="button"
                disabled={!adjustPoints || !adjustReason.trim()}
                onClick={() =>
                  void run(() =>
                    adjustUserCynocash(token, id, {
                      points: Number(adjustPoints),
                      reason: adjustReason.trim(),
                      admin_note: adjustNote.trim() || undefined,
                    }),
                  )
                }
                className="mt-2 rounded-lg bg-cynophel-navy px-4 py-2 text-sm font-semibold text-white disabled:opacity-50"
              >
                {t('admin.usersCynocash.adjustSubmit')}
              </button>
            </div>
          ) : null}

          <div className="rounded-lg border border-slate-200 p-4">
            <p className="text-sm font-semibold text-slate-900">{t('admin.usersCynocash.emailTitle')}</p>
            <p className="mt-1 text-xs text-slate-500">{t('admin.usersCynocash.emailHint', { email: user.email })}</p>
            <input
              value={emailSubject}
              onChange={(e) => setEmailSubject(e.target.value)}
              placeholder={t('admin.usersCynocash.emailSubjectPlaceholder')}
              className="mt-2 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
            />
            <textarea
              value={emailMessage}
              onChange={(e) => setEmailMessage(e.target.value)}
              rows={4}
              placeholder={t('admin.usersCynocash.emailMessagePlaceholder')}
              className="mt-2 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
            />
            <button
              type="button"
              disabled={!emailSubject.trim() || !emailMessage.trim()}
              onClick={() =>
                void run(async () => {
                  await emailUser(token, id, {
                    subject: emailSubject.trim(),
                    message: emailMessage.trim(),
                  })
                  setEmailSent(true)
                  setEmailSubject('')
                  setEmailMessage('')
                })
              }
              className="mt-2 rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-slate-800 disabled:opacity-50"
            >
              {t('admin.usersCynocash.emailSend')}
            </button>
            {emailSent ? (
              <p className="mt-2 text-xs text-emerald-700">{t('admin.usersCynocash.emailSent')}</p>
            ) : null}
          </div>
        </div>
      ) : (
        <div className="border-t border-amber-200 bg-amber-50 px-5 py-4 text-sm text-amber-900">
          {t('admin.viewOnlyHint')}
        </div>
      )}
    </div>
  )
}

export function AdminUsersCynocashPage() {
  const { t } = useTranslation()
  const { session } = useAuth()
  const adminRole = useAdminRole()
  const canEdit = canEditModule(adminRole, 'users_cynocash')

  const [tab, setTab] = useState<UsersTab>('all')
  const [selectedId, setSelectedId] = useState<string | null>(null)
  const [search, setSearch] = useState('')
  const [exporting, setExporting] = useState(false)

  const filters = { tab, search: search.trim() || undefined }

  const summaryQuery = useQuery({
    queryKey: ['admin', 'users-cynocash', 'summary'],
    enabled: Boolean(session?.access_token),
    queryFn: () => fetchUsersSummary(session!.access_token),
  })

  const usersQuery = useQuery({
    queryKey: ['admin', 'users-cynocash', 'users', filters],
    enabled: Boolean(session?.access_token),
    queryFn: () => fetchUsers(session!.access_token, filters),
  })

  const ledgerQuery = useQuery({
    queryKey: ['admin', 'users-cynocash', 'ledger'],
    enabled: Boolean(session?.access_token),
    queryFn: () => fetchRecentCynocashLedger(session!.access_token),
  })

  const detailQuery = useQuery({
    queryKey: ['admin', 'users-cynocash', 'detail', selectedId],
    enabled: Boolean(session?.access_token && selectedId),
    queryFn: () => fetchUserDetail(session!.access_token, selectedId!),
  })

  const summary = summaryQuery.data?.summary
  const items = usersQuery.data?.items ?? []

  const tabs: { key: UsersTab; label: string; count?: number }[] = [
    { key: 'all', label: t('admin.usersCynocash.tabAll'), count: summary?.totalUsers },
    { key: 'tourists', label: t('admin.usersCynocash.tabTourists'), count: summary?.touristCount },
    { key: 'hosts', label: t('admin.usersCynocash.tabHosts'), count: summary?.hostCount },
    { key: 'cynocash', label: t('admin.usersCynocash.tabCynocash'), count: summary?.cynocashHolders },
    { key: 'inactive', label: t('admin.usersCynocash.tabInactive') },
  ]

  const handleExport = async () => {
    if (!session?.access_token) return
    setExporting(true)
    try {
      const csv = await exportUsersCsv(session.access_token, filters)
      const blob = new Blob([csv], { type: 'text/csv;charset=utf-8' })
      const url = URL.createObjectURL(blob)
      const link = document.createElement('a')
      link.href = url
      link.download = 'cynophel-users.csv'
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
              {t('admin.modules.usersCynocash')}
            </p>
            <h1 className="mt-2 text-2xl font-bold text-slate-900">{t('admin.usersCynocash.title')}</h1>
            <p className="mt-1 text-sm text-slate-600">{t('admin.usersCynocash.subtitle')}</p>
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
              {exporting ? t('admin.usersCynocash.exporting') : t('admin.usersCynocash.exportCsv')}
            </button>
          </div>
        </div>
      </div>

      {summaryQuery.isLoading ? (
        <LoadingState />
      ) : summary ? (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <SummaryCard label={t('admin.usersCynocash.statUsers')} value={String(summary.totalUsers)} />
          <SummaryCard
            label={t('admin.usersCynocash.statActive')}
            value={String(summary.activeUsers)}
          />
          <SummaryCard
            label={t('admin.usersCynocash.statCynocash')}
            value={`${summary.totalCynocashBalance} CC`}
            hint={t('admin.usersCynocash.statCynocashHint', { count: summary.cynocashHolders })}
          />
          <SummaryCard
            label={t('admin.usersCynocash.statRecentActivity')}
            value={String(summary.recentLedgerCount)}
            hint={t('admin.usersCynocash.statRecentActivityHint')}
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

          <div className="border-b border-slate-200 p-4">
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder={t('admin.usersCynocash.searchPlaceholder')}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
            />
          </div>

          <div className="p-4">
            {usersQuery.isLoading ? (
              <LoadingState />
            ) : usersQuery.isError ? (
              <p className="rounded-lg bg-red-50 p-4 text-sm text-red-700">
                {t('admin.usersCynocash.loadError')}
              </p>
            ) : (
              <UserTable items={items} selectedId={selectedId} onSelect={setSelectedId} />
            )}
          </div>
        </section>

        {selectedId && detailQuery.data?.item ? (
          <DetailPanel
            user={detailQuery.data.item}
            canEdit={canEdit}
            onClose={() => setSelectedId(null)}
            onRefresh={() => {
              void detailQuery.refetch()
            }}
          />
        ) : (
          <div className="hidden rounded-xl border border-dashed border-slate-300 bg-slate-50 p-8 text-center text-sm text-slate-500 xl:flex xl:items-center xl:justify-center">
            {t('admin.usersCynocash.selectHint')}
          </div>
        )}
      </div>

      <section className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm sm:p-6">
        <h2 className="text-lg font-bold text-slate-900">{t('admin.usersCynocash.recentLedgerTitle')}</h2>
        <p className="mt-1 text-sm text-slate-500">{t('admin.usersCynocash.recentLedgerSubtitle')}</p>
        {ledgerQuery.isLoading ? (
          <div className="mt-4">
            <LoadingState />
          </div>
        ) : !ledgerQuery.data?.items.length ? (
          <p className="mt-4 text-sm text-slate-500">{t('admin.usersCynocash.ledgerEmpty')}</p>
        ) : (
          <div className="mt-4 overflow-x-auto">
            <table className="min-w-full divide-y divide-slate-200 text-left text-sm">
              <thead className="text-xs uppercase tracking-wide text-slate-500">
                <tr>
                  <th className="py-3 pr-4">{t('admin.usersCynocash.colDate')}</th>
                  <th className="px-4 py-3">{t('admin.usersCynocash.colUser')}</th>
                  <th className="px-4 py-3">{t('admin.usersCynocash.colPoints')}</th>
                  <th className="py-3 pl-4">{t('admin.usersCynocash.colReason')}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {ledgerQuery.data.items.map((row) => {
                  const profile = Array.isArray(row.profiles) ? row.profiles[0] : row.profiles
                  return (
                    <tr key={row.id}>
                      <td className="py-3 pr-4 text-slate-600">{formatDate(row.created_at)}</td>
                      <td className="px-4 py-3 text-slate-900">
                        {profile?.full_name ?? profile?.email ?? row.user_id.slice(0, 8)}
                      </td>
                      <td
                        className={`px-4 py-3 font-semibold ${
                          row.points >= 0 ? 'text-emerald-700' : 'text-red-700'
                        }`}
                      >
                        {row.points >= 0 ? '+' : ''}
                        {row.points}
                      </td>
                      <td className="py-3 pl-4 text-slate-700">{row.reason}</td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  )
}
