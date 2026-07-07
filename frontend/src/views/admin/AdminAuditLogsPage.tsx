'use client'

import { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { useTranslation } from 'react-i18next'
import { useAuth } from '@/context/AuthContext'
import { useAdminRole } from '@/components/admin/AdminGate'
import { LoadingState } from '@/components/content/LoadingState'
import { exportAuditLogsCsv, fetchAuditDetail, fetchAuditLogs, fetchAuditSummary } from '@/lib/admin-audit'
import { ADMIN_MODULE_LABELS, canEditModule } from '@/lib/admin-roles'
import type { AdminModule } from '@/lib/admin-roles'
import type { AuditLogFilters, AuditLogItem, AuditModuleFilter } from '@/types/audit-admin'

const MODULE_FILTERS: AuditModuleFilter[] = [
  'all',
  'host_verification',
  'host_accounts',
  'payments',
  'users_cynocash',
  'content',
  'bookings',
]

function formatDate(value: string): string {
  return new Intl.DateTimeFormat('en-TZ', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  }).format(new Date(value))
}

function ModuleBadge({ module }: { module: string }) {
  const labelKey = ADMIN_MODULE_LABELS[module as AdminModule]
  const { t } = useTranslation()
  return (
    <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-[10px] font-bold uppercase text-slate-700">
      {labelKey ? t(labelKey) : module}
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

function AuditTable({
  items,
  selectedId,
  onSelect,
}: {
  items: AuditLogItem[]
  selectedId: string | null
  onSelect: (id: string) => void
}) {
  const { t } = useTranslation()

  if (!items.length) {
    return (
      <p className="rounded-lg bg-slate-50 px-4 py-8 text-center text-sm text-slate-500">
        {t('admin.audit.empty')}
      </p>
    )
  }

  return (
    <div className="overflow-x-auto">
      <table className="min-w-full divide-y divide-slate-200 text-left text-sm">
        <thead className="text-xs uppercase tracking-wide text-slate-500">
          <tr>
            <th className="py-3 pr-4">{t('admin.audit.colTime')}</th>
            <th className="px-4 py-3">{t('admin.audit.colActor')}</th>
            <th className="px-4 py-3">{t('admin.audit.colModule')}</th>
            <th className="px-4 py-3">{t('admin.audit.colAction')}</th>
            <th className="py-3 pl-4">{t('admin.audit.colSummary')}</th>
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
              <td className="px-4 py-3 text-slate-700">
                {item.profiles?.full_name ?? item.actor_email ?? '—'}
              </td>
              <td className="px-4 py-3">
                <ModuleBadge module={item.module} />
              </td>
              <td className="px-4 py-3 font-mono text-xs text-slate-600">{item.action}</td>
              <td className="py-3 pl-4 text-slate-800">{item.summary}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

function DetailPanel({ item, onClose }: { item: AuditLogItem; onClose: () => void }) {
  const { t } = useTranslation()

  return (
    <div className="flex h-full flex-col rounded-xl border border-slate-200 bg-white shadow-sm">
      <div className="flex items-start justify-between gap-3 border-b border-slate-200 px-5 py-4">
        <div>
          <p className="text-xs font-bold uppercase tracking-wide text-slate-500">
            {t('admin.audit.detailTitle')}
          </p>
          <h2 className="mt-1 text-lg font-bold text-slate-900">{item.summary}</h2>
          <p className="mt-1 text-xs text-slate-500">{formatDate(item.created_at)}</p>
        </div>
        <button
          type="button"
          onClick={onClose}
          className="rounded-lg border border-slate-300 px-3 py-1.5 text-sm text-slate-700"
        >
          {t('admin.audit.close')}
        </button>
      </div>

      <div className="flex-1 space-y-4 overflow-y-auto px-5 py-4 text-sm">
        <dl className="grid gap-3 sm:grid-cols-2">
          <div>
            <dt className="text-slate-500">{t('admin.audit.actor')}</dt>
            <dd className="font-medium text-slate-900">
              {item.profiles?.full_name ?? item.actor_email ?? '—'}
            </dd>
          </div>
          <div>
            <dt className="text-slate-500">{t('admin.audit.module')}</dt>
            <dd>
              <ModuleBadge module={item.module} />
            </dd>
          </div>
          <div>
            <dt className="text-slate-500">{t('admin.audit.action')}</dt>
            <dd className="font-mono text-xs text-slate-800">{item.action}</dd>
          </div>
          <div>
            <dt className="text-slate-500">{t('admin.audit.entity')}</dt>
            <dd className="font-medium text-slate-900">
              {item.entity_type ?? '—'}
              {item.entity_id ? ` · ${item.entity_id}` : ''}
            </dd>
          </div>
        </dl>

        {Object.keys(item.metadata).length ? (
          <div>
            <p className="text-xs font-bold uppercase text-slate-500">{t('admin.audit.metadata')}</p>
            <pre className="mt-2 overflow-x-auto rounded-lg bg-slate-50 p-3 text-xs text-slate-800">
              {JSON.stringify(item.metadata, null, 2)}
            </pre>
          </div>
        ) : null}
      </div>
    </div>
  )
}

export function AdminAuditLogsPage() {
  const { t } = useTranslation()
  const { session } = useAuth()
  const adminRole = useAdminRole()
  const canExport = canEditModule(adminRole, 'audit_logs')

  const [module, setModule] = useState<AuditModuleFilter>('all')
  const [search, setSearch] = useState('')
  const [fromDate, setFromDate] = useState('')
  const [toDate, setToDate] = useState('')
  const [selectedId, setSelectedId] = useState<string | null>(null)
  const [exporting, setExporting] = useState(false)

  const filters: AuditLogFilters = {
    module,
    search: search.trim() || undefined,
    from: fromDate ? `${fromDate}T00:00:00.000Z` : undefined,
    to: toDate ? `${toDate}T23:59:59.999Z` : undefined,
  }

  const summaryQuery = useQuery({
    queryKey: ['admin', 'audit', 'summary'],
    enabled: Boolean(session?.access_token),
    queryFn: () => fetchAuditSummary(session!.access_token),
  })

  const logsQuery = useQuery({
    queryKey: ['admin', 'audit', 'logs', filters],
    enabled: Boolean(session?.access_token),
    queryFn: () => fetchAuditLogs(session!.access_token, filters),
  })

  const detailQuery = useQuery({
    queryKey: ['admin', 'audit', 'detail', selectedId],
    enabled: Boolean(session?.access_token && selectedId),
    queryFn: () => fetchAuditDetail(session!.access_token, selectedId!),
  })

  const summary = summaryQuery.data?.summary
  const items = logsQuery.data?.items ?? []

  const handleExport = async () => {
    if (!session?.access_token) return
    setExporting(true)
    try {
      const csv = await exportAuditLogsCsv(session.access_token, filters)
      const blob = new Blob([csv], { type: 'text/csv;charset=utf-8' })
      const url = URL.createObjectURL(blob)
      const link = document.createElement('a')
      link.href = url
      link.download = 'cynophel-audit-logs.csv'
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
              {t('admin.modules.auditLogs')}
            </p>
            <h1 className="mt-2 text-2xl font-bold text-slate-900">{t('admin.audit.title')}</h1>
            <p className="mt-1 text-sm text-slate-600">{t('admin.audit.subtitle')}</p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            {!canExport ? (
              <span className="rounded-full bg-amber-100 px-3 py-1 text-xs font-bold uppercase text-amber-800">
                {t('admin.viewOnly')}
              </span>
            ) : null}
            {canExport ? (
              <button
                type="button"
                disabled={exporting}
                onClick={() => void handleExport()}
                className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-semibold text-slate-800 disabled:opacity-50"
              >
                {exporting ? t('admin.audit.exporting') : t('admin.audit.exportCsv')}
              </button>
            ) : null}
          </div>
        </div>
      </div>

      {summary ? (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <SummaryCard label={t('admin.audit.statTotal')} value={String(summary.totalCount)} />
          <SummaryCard label={t('admin.audit.stat24h')} value={String(summary.last24hCount)} />
          <SummaryCard label={t('admin.audit.stat7d')} value={String(summary.last7dCount)} />
          <SummaryCard
            label={t('admin.audit.statModules')}
            value={String(Object.keys(summary.moduleCounts).length)}
            hint={t('admin.audit.statModulesHint')}
          />
        </div>
      ) : summaryQuery.isLoading ? (
        <LoadingState />
      ) : null}

      <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_360px]">
        <section className="rounded-xl border border-slate-200 bg-white shadow-sm">
          <div className="flex flex-wrap gap-2 border-b border-slate-200 p-4">
            {MODULE_FILTERS.map((value) => (
              <button
                key={value}
                type="button"
                onClick={() => {
                  setModule(value)
                  setSelectedId(null)
                }}
                className={`rounded-full px-4 py-2 text-sm font-semibold ${
                  module === value ? 'bg-slate-900 text-white' : 'bg-slate-100 text-slate-700'
                }`}
              >
                {value === 'all'
                  ? t('admin.audit.tabAll')
                  : t(ADMIN_MODULE_LABELS[value as AdminModule])}
              </button>
            ))}
          </div>

          <div className="flex flex-col gap-3 border-b border-slate-200 p-4 sm:flex-row">
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder={t('admin.audit.searchPlaceholder')}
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
            {logsQuery.isLoading ? (
              <LoadingState />
            ) : logsQuery.isError ? (
              <p className="rounded-lg bg-red-50 p-4 text-sm text-red-700">{t('admin.audit.loadError')}</p>
            ) : (
              <AuditTable items={items} selectedId={selectedId} onSelect={setSelectedId} />
            )}
          </div>
        </section>

        {selectedId && detailQuery.data?.item ? (
          <DetailPanel item={detailQuery.data.item} onClose={() => setSelectedId(null)} />
        ) : (
          <div className="hidden rounded-xl border border-dashed border-slate-300 bg-slate-50 p-8 text-center text-sm text-slate-500 xl:flex xl:items-center xl:justify-center">
            {t('admin.audit.selectHint')}
          </div>
        )}
      </div>
    </div>
  )
}
