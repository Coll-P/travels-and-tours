'use client'

import { useCallback, useState } from 'react'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import { useTranslation } from 'react-i18next'
import { useAuth } from '@/context/AuthContext'
import { useAdminRole } from '@/components/admin/AdminGate'
import { LoadingState } from '@/components/content/LoadingState'
import {
  ChecklistItem,
  HostAccountStatusBadge,
} from '@/components/admin/host-accounts/HostAccountBadges'
import {
  approveHostAccount,
  banHostAccount,
  exportHostAccountsCsv,
  fetchActiveHostAccounts,
  fetchHostAccountAlerts,
  fetchHostAccountDetail,
  fetchPendingHostAccounts,
  fetchRestrictedHostAccounts,
  rejectHostBusiness,
  rejectHostIdentity,
  rejectHostLicence,
  sendLicenceReminder,
  suspendHostAccount,
  verifyHostBusiness,
  verifyHostIdentity,
  verifyHostLicence,
  verifyHostSubscription,
  markHostSubscriptionUnpaid,
} from '@/lib/admin-host-accounts'
import { DEFAULT_HOST_SUBSCRIPTION_PAYMENT_METHOD } from '@/lib/payment-providers'
import { canEditModule } from '@/lib/admin-roles'
import type { HostAccountSummary, HostSubscriptionTier } from '@/types/host-account'

type TabKey = 'pending' | 'active' | 'restricted' | 'alerts'

function formatDate(value: string | null): string {
  if (!value) return '—'
  return new Intl.DateTimeFormat('en-TZ', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  }).format(new Date(value))
}

function HostTable({
  items,
  selectedId,
  onSelect,
}: {
  items: HostAccountSummary[]
  selectedId: string | null
  onSelect: (id: string) => void
}) {
  const { t } = useTranslation()

  if (!items.length) {
    return (
      <p className="rounded-lg bg-slate-50 px-4 py-8 text-center text-sm text-slate-500">
        {t('admin.hostAccounts.empty')}
      </p>
    )
  }

  return (
    <div className="overflow-x-auto">
      <table className="min-w-full divide-y divide-slate-200 text-left text-sm">
        <thead className="text-xs uppercase tracking-wide text-slate-500">
          <tr>
            <th className="py-3 pr-4">{t('admin.hostAccounts.colHost')}</th>
            <th className="px-4 py-3">{t('admin.hostAccounts.colTier')}</th>
            <th className="px-4 py-3">{t('admin.hostAccounts.colLicence')}</th>
            <th className="px-4 py-3">{t('admin.hostAccounts.colSubmitted')}</th>
            <th className="py-3 pl-4">{t('admin.hostAccounts.colStatus')}</th>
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
              <td className="px-4 py-3 capitalize text-slate-700">{item.subscription_tier}</td>
              <td className="px-4 py-3 text-slate-700">
                {item.tourism_licence_number ?? '—'}
                {item.licence_expires_in_days != null && item.licence_expires_in_days <= 30 ? (
                  <span className="ml-1 text-[10px] font-bold uppercase text-amber-700">
                    ({item.licence_expires_in_days}d)
                  </span>
                ) : null}
              </td>
              <td className="px-4 py-3 text-slate-600">{formatDate(item.submitted_at)}</td>
              <td className="py-3 pl-4">
                <HostAccountStatusBadge status={item.account_status} />
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

function DetailPanel({
  host,
  canEdit,
  onClose,
  onRefresh,
}: {
  host: HostAccountSummary
  canEdit: boolean
  onClose: () => void
  onRefresh: () => void
}) {
  const { t } = useTranslation()
  const { session } = useAuth()
  const queryClient = useQueryClient()
  const [adminNotes, setAdminNotes] = useState(host.admin_notes ?? '')
  const [licenceNumber, setLicenceNumber] = useState(host.tourism_licence_number ?? '')
  const [licenceExpiry, setLicenceExpiry] = useState(host.tourism_licence_expiry ?? '')
  const [subTier, setSubTier] = useState<HostSubscriptionTier>(host.subscription_tier)
  const [subAmount, setSubAmount] = useState(host.subscription_amount?.toString() ?? '')
  const [subRenews, setSubRenews] = useState(host.subscription_renews_at ?? '')
  const [suspendReason, setSuspendReason] = useState('')
  const [banReason, setBanReason] = useState('')
  const [actionError, setActionError] = useState<string | null>(null)

  const invalidate = useCallback(() => {
    void queryClient.invalidateQueries({ queryKey: ['admin', 'host-accounts'] })
    onRefresh()
  }, [queryClient, onRefresh])

  const run = async (action: () => Promise<unknown>) => {
    setActionError(null)
    try {
      await action()
      invalidate()
    } catch (error) {
      setActionError(error instanceof Error ? error.message : t('admin.hostAccounts.actionError'))
    }
  }

  const token = session!.access_token
  const id = host.id

  return (
    <div className="rounded-xl border border-slate-200 bg-white shadow-sm">
      <div className="flex items-start justify-between gap-4 border-b border-slate-200 px-5 py-4">
        <div>
          <p className="text-xs font-bold uppercase tracking-widest text-slate-500">
            {t('admin.hostAccounts.reviewTitle')}
          </p>
          <h2 className="mt-1 text-xl font-bold text-slate-900">{host.full_name ?? host.email}</h2>
          <div className="mt-2 flex flex-wrap items-center gap-2">
            <HostAccountStatusBadge status={host.account_status} />
            <span className="text-xs text-slate-500">
              {t('admin.hostAccounts.listingCount', { count: host.listing_count })}
            </span>
          </div>
        </div>
        <button
          type="button"
          onClick={onClose}
          className="rounded-lg px-3 py-1.5 text-sm text-slate-500 hover:bg-slate-100"
        >
          {t('admin.hostAccounts.close')}
        </button>
      </div>

      <div className="grid gap-4 p-5 lg:grid-cols-2">
        <ChecklistItem
          title={t('admin.hostAccounts.identity')}
          status={host.identity_status}
          canEdit={canEdit}
          onVerify={() => void run(() => verifyHostIdentity(token, id))}
          onReject={() => void run(() => rejectHostIdentity(token, id))}
        >
          {host.identity_document_url ? (
            <a
              href={host.identity_document_url}
              target="_blank"
              rel="noreferrer"
              className="font-medium text-blue-700 underline"
            >
              {t('admin.hostAccounts.viewDocument')} ({host.identity_document_type ?? 'id'})
            </a>
          ) : (
            <p>{t('admin.hostAccounts.notSubmitted')}</p>
          )}
          {host.identity_rejection_note ? (
            <p className="mt-1 text-red-700">{host.identity_rejection_note}</p>
          ) : null}
        </ChecklistItem>

        <ChecklistItem
          title={t('admin.hostAccounts.business')}
          status={host.business_status}
          canEdit={canEdit}
          onVerify={() => void run(() => verifyHostBusiness(token, id))}
          onReject={() => void run(() => rejectHostBusiness(token, id))}
        >
          {host.business_registration_url ? (
            <a
              href={host.business_registration_url}
              target="_blank"
              rel="noreferrer"
              className="font-medium text-blue-700 underline"
            >
              {t('admin.hostAccounts.viewDocument')}
            </a>
          ) : (
            <p>{t('admin.hostAccounts.optionalNotSubmitted')}</p>
          )}
          {host.business_registration_expiry ? (
            <p className="mt-1">{t('admin.hostAccounts.expires')}: {formatDate(host.business_registration_expiry)}</p>
          ) : null}
        </ChecklistItem>

        <ChecklistItem
          title={t('admin.hostAccounts.licence')}
          status={host.licence_status}
          canEdit={canEdit}
          onVerify={() =>
            void run(() =>
              verifyHostLicence(token, id, {
                tourism_licence_number: licenceNumber,
                tourism_licence_expiry: licenceExpiry || undefined,
              }),
            )
          }
          onReject={() => void run(() => rejectHostLicence(token, id))}
        >
          {canEdit ? (
            <div className="space-y-2">
              <input
                value={licenceNumber}
                onChange={(e) => setLicenceNumber(e.target.value)}
                placeholder={t('admin.hostAccounts.licenceNumber')}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              />
              <input
                type="date"
                value={licenceExpiry}
                onChange={(e) => setLicenceExpiry(e.target.value)}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              />
            </div>
          ) : (
            <p>
              {host.tourism_licence_number ?? '—'} · {formatDate(host.tourism_licence_expiry)}
            </p>
          )}
        </ChecklistItem>

        <ChecklistItem
          title={t('admin.hostAccounts.subscription')}
          status={host.subscription_status}
          canEdit={canEdit}
          onVerify={() =>
            void run(() =>
              verifyHostSubscription(token, id, {
                subscription_tier: subTier,
                subscription_amount: subAmount ? Number(subAmount) : undefined,
                subscription_renews_at: subRenews || undefined,
                subscription_payment_method: DEFAULT_HOST_SUBSCRIPTION_PAYMENT_METHOD,
              }),
            )
          }
          onReject={() => void run(() => markHostSubscriptionUnpaid(token, id))}
        >
          {canEdit ? (
            <div className="space-y-2">
              <select
                value={subTier}
                onChange={(e) => setSubTier(e.target.value as HostSubscriptionTier)}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              >
                <option value="basic">Basic</option>
                <option value="standard">Standard</option>
                <option value="premium">Premium</option>
              </select>
              <input
                value={subAmount}
                onChange={(e) => setSubAmount(e.target.value)}
                placeholder={t('admin.hostAccounts.amountPaid')}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              />
              <input
                type="date"
                value={subRenews}
                onChange={(e) => setSubRenews(e.target.value)}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              />
            </div>
          ) : (
            <p>
              {host.subscription_tier} · {host.subscription_currency}{' '}
              {host.subscription_amount ?? '—'} · {formatDate(host.subscription_renews_at)}
            </p>
          )}
        </ChecklistItem>
      </div>

      {canEdit ? (
        <div className="space-y-4 border-t border-slate-200 bg-slate-50 px-5 py-5">
          <textarea
            value={adminNotes}
            onChange={(e) => setAdminNotes(e.target.value)}
            rows={2}
            placeholder={t('admin.hostAccounts.adminNotes')}
            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
          />

          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              disabled={!host.can_approve}
              onClick={() => void run(() => approveHostAccount(token, id, adminNotes))}
              className="rounded-lg bg-emerald-700 px-4 py-2 text-sm font-semibold text-white disabled:opacity-50"
            >
              {t('admin.hostAccounts.approveAccount')}
            </button>
            {host.licence_expires_in_days != null && host.licence_expires_in_days <= 30 ? (
              <button
                type="button"
                onClick={() => void run(() => sendLicenceReminder(token, id))}
                className="rounded-lg border border-amber-300 bg-amber-50 px-4 py-2 text-sm font-semibold text-amber-900"
              >
                {t('admin.hostAccounts.sendLicenceReminder')}
              </button>
            ) : null}
          </div>

          <div className="grid gap-3 lg:grid-cols-2">
            <div className="rounded-lg border border-slate-200 bg-white p-4">
              <p className="text-sm font-semibold">{t('admin.hostAccounts.suspend')}</p>
              <input
                value={suspendReason}
                onChange={(e) => setSuspendReason(e.target.value)}
                className="mt-2 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                placeholder={t('admin.hostAccounts.reasonRequired')}
              />
              <button
                type="button"
                disabled={!suspendReason.trim()}
                onClick={() => void run(() => suspendHostAccount(token, id, suspendReason.trim()))}
                className="mt-2 rounded-lg bg-red-600 px-4 py-2 text-sm font-semibold text-white disabled:opacity-50"
              >
                {t('admin.hostAccounts.suspendSubmit')}
              </button>
            </div>
            <div className="rounded-lg border border-slate-200 bg-white p-4">
              <p className="text-sm font-semibold">{t('admin.hostAccounts.ban')}</p>
              <input
                value={banReason}
                onChange={(e) => setBanReason(e.target.value)}
                className="mt-2 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                placeholder={t('admin.hostAccounts.reasonRequired')}
              />
              <button
                type="button"
                disabled={!banReason.trim()}
                onClick={() => void run(() => banHostAccount(token, id, banReason.trim()))}
                className="mt-2 rounded-lg bg-red-900 px-4 py-2 text-sm font-semibold text-white disabled:opacity-50"
              >
                {t('admin.hostAccounts.banSubmit')}
              </button>
            </div>
          </div>

          {actionError ? <p className="text-sm text-red-600">{actionError}</p> : null}
        </div>
      ) : (
        <div className="border-t border-amber-200 bg-amber-50 px-5 py-4 text-sm text-amber-900">
          {t('admin.viewOnlyHint')}
        </div>
      )}
    </div>
  )
}

export function AdminHostAccountsPage() {
  const { t } = useTranslation()
  const { session } = useAuth()
  const adminRole = useAdminRole()
  const canEdit = canEditModule(adminRole, 'host_accounts')

  const [tab, setTab] = useState<TabKey>('pending')
  const [selectedId, setSelectedId] = useState<string | null>(null)
  const [search, setSearch] = useState('')

  const pendingQuery = useQuery({
    queryKey: ['admin', 'host-accounts', 'pending'],
    enabled: Boolean(session?.access_token),
    queryFn: () => fetchPendingHostAccounts(session!.access_token),
  })

  const activeQuery = useQuery({
    queryKey: ['admin', 'host-accounts', 'active', search],
    enabled: Boolean(session?.access_token && tab === 'active'),
    queryFn: () => fetchActiveHostAccounts(session!.access_token, search),
  })

  const restrictedQuery = useQuery({
    queryKey: ['admin', 'host-accounts', 'restricted'],
    enabled: Boolean(session?.access_token && tab === 'restricted'),
    queryFn: () => fetchRestrictedHostAccounts(session!.access_token),
  })

  const alertsQuery = useQuery({
    queryKey: ['admin', 'host-accounts', 'alerts'],
    enabled: Boolean(session?.access_token),
    queryFn: () => fetchHostAccountAlerts(session!.access_token),
  })

  const detailQuery = useQuery({
    queryKey: ['admin', 'host-accounts', 'detail', selectedId],
    enabled: Boolean(session?.access_token && selectedId),
    queryFn: () => fetchHostAccountDetail(session!.access_token, selectedId!),
  })

  const tabs: { key: TabKey; label: string; count?: number }[] = [
    { key: 'pending', label: t('admin.hostAccounts.tabPending'), count: pendingQuery.data?.items.length },
    { key: 'active', label: t('admin.hostAccounts.tabActive'), count: activeQuery.data?.items.length },
    { key: 'restricted', label: t('admin.hostAccounts.tabRestricted'), count: restrictedQuery.data?.items.length },
    { key: 'alerts', label: t('admin.hostAccounts.tabAlerts') },
  ]

  const activeItems =
    tab === 'pending'
      ? pendingQuery.data?.items ?? []
      : tab === 'active'
        ? activeQuery.data?.items ?? []
        : tab === 'restricted'
          ? restrictedQuery.data?.items ?? []
          : [
              ...(alertsQuery.data?.licenceExpiring ?? []),
              ...(alertsQuery.data?.subscriptionRenewing ?? []),
              ...(alertsQuery.data?.subscriptionOverdue ?? []),
            ]

  const isLoading =
    tab === 'pending'
      ? pendingQuery.isLoading
      : tab === 'active'
        ? activeQuery.isLoading
        : tab === 'restricted'
          ? restrictedQuery.isLoading
          : alertsQuery.isLoading

  return (
    <div className="space-y-6">
      <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
        <p className="text-xs font-bold uppercase tracking-widest text-slate-500">
          {t('admin.modules.hostAccounts')}
        </p>
        <h1 className="mt-2 text-2xl font-bold text-slate-900">{t('admin.hostAccounts.title')}</h1>
        <p className="mt-1 text-sm text-slate-600">{t('admin.hostAccounts.subtitle')}</p>
        {!canEdit ? (
          <span className="mt-3 inline-flex rounded-full bg-amber-100 px-3 py-1 text-xs font-bold uppercase text-amber-800">
            {t('admin.viewOnly')}
          </span>
        ) : null}
      </div>

      {(alertsQuery.data?.licenceExpiring.length ?? 0) > 0 ? (
        <p className="rounded-lg bg-amber-50 px-4 py-3 text-sm text-amber-900">
          {t('admin.hostAccounts.licenceAlertBanner', {
            count: alertsQuery.data!.licenceExpiring.length,
          })}
        </p>
      ) : null}

      <div className="flex flex-wrap gap-2">
        {tabs.map((item) => (
          <button
            key={item.key}
            type="button"
            onClick={() => {
              setTab(item.key)
              setSelectedId(null)
            }}
            className={`rounded-lg px-4 py-2 text-sm font-semibold ${
              tab === item.key
                ? 'bg-slate-900 text-white'
                : 'bg-white text-slate-600 ring-1 ring-slate-200 hover:bg-slate-50'
            }`}
          >
            {item.label}
            {item.count != null ? ` (${item.count})` : ''}
          </button>
        ))}
      </div>

      {tab === 'active' ? (
        <div className="flex flex-wrap gap-3">
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder={t('admin.hostAccounts.searchPlaceholder')}
            className="w-full max-w-md rounded-lg border border-slate-300 px-3 py-2 text-sm"
          />
          <button
            type="button"
            onClick={() => exportHostAccountsCsv(activeItems)}
            disabled={!activeItems.length}
            className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-slate-700 disabled:opacity-50"
          >
            {t('admin.hostAccounts.exportCsv')}
          </button>
        </div>
      ) : null}

      <section className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm sm:p-6">
        {isLoading ? (
          <LoadingState />
        ) : (
          <HostTable
            items={activeItems}
            selectedId={selectedId}
            onSelect={setSelectedId}
          />
        )}
      </section>

      {selectedId && detailQuery.data?.item ? (
        <DetailPanel
          host={detailQuery.data.item}
          canEdit={canEdit}
          onClose={() => setSelectedId(null)}
          onRefresh={() => void detailQuery.refetch()}
        />
      ) : null}
    </div>
  )
}
