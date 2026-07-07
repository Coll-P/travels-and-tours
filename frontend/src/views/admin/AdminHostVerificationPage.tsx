'use client'

import { useCallback, useState } from 'react'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import { useTranslation } from 'react-i18next'
import { useAuth } from '@/context/AuthContext'
import { useAdminRole } from '@/components/admin/AdminGate'
import { LoadingState } from '@/components/content/LoadingState'
import {
  VerificationPriorityBadge,
  VerificationStatusBadge,
} from '@/components/admin/host-verification/VerificationStatusBadge'
import { VerificationLocationMap } from '@/components/admin/host-verification/VerificationLocationMap'
import {
  approveVerification,
  exportVerificationsCsv,
  fetchApprovedVerifications,
  fetchRejectedVerifications,
  fetchVerificationDetail,
  fetchVerificationMeta,
  fetchVerificationQueue,
  openVerificationReview,
  rejectVerification,
  requestVerificationInfo,
  updateVerificationLocation,
  updateVerificationPhotos,
} from '@/lib/admin-listing-verification'
import { canEditModule } from '@/lib/admin-roles'
import type {
  ListingRejectionReason,
  ListingVerificationDetail,
  ListingVerificationSummary,
} from '@/types/listing-verification'

type TabKey = 'queue' | 'approved' | 'rejected'

function formatDate(value: string | null): string {
  if (!value) return '—'
  return new Intl.DateTimeFormat('en-TZ', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  }).format(new Date(value))
}

function VerificationTable({
  items,
  onSelect,
  selectedId,
  showStatus = true,
}: {
  items: ListingVerificationSummary[]
  onSelect: (id: string) => void
  selectedId: string | null
  showStatus?: boolean
}) {
  const { t } = useTranslation()

  if (!items.length) {
    return (
      <p className="rounded-lg bg-slate-50 px-4 py-8 text-center text-sm text-slate-500">
        {t('admin.hostVerification.empty')}
      </p>
    )
  }

  return (
    <div className="overflow-x-auto">
      <table className="min-w-full divide-y divide-slate-200 text-left text-sm">
        <thead className="text-xs uppercase tracking-wide text-slate-500">
          <tr>
            <th className="py-3 pr-4">{t('admin.hostVerification.colListing')}</th>
            <th className="px-4 py-3">{t('admin.hostVerification.colHost')}</th>
            <th className="px-4 py-3">{t('admin.hostVerification.colType')}</th>
            <th className="px-4 py-3">{t('admin.hostVerification.colCity')}</th>
            <th className="px-4 py-3">{t('admin.hostVerification.colSubmitted')}</th>
            <th className="py-3 pl-4">{showStatus ? t('admin.hostVerification.colStatus') : t('admin.hostVerification.colDecision')}</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-100">
          {items.map((item) => (
            <tr
              key={item.id}
              onClick={() => onSelect(item.id)}
              className={`cursor-pointer transition hover:bg-slate-50 ${
                selectedId === item.id ? 'bg-slate-100' : ''
              } ${item.priority === 'red' ? 'ring-1 ring-inset ring-red-200' : item.priority === 'amber' ? 'ring-1 ring-inset ring-amber-200' : ''}`}
            >
              <td className="py-3 pr-4">
                <p className="font-medium text-slate-900">{item.listing_name}</p>
                {item.host_resubmitted ? (
                  <span className="text-[10px] font-semibold uppercase text-blue-600">
                    {t('admin.hostVerification.resubmitted')}
                  </span>
                ) : null}
              </td>
              <td className="px-4 py-3">
                <p className="text-slate-800">{item.host_name ?? '—'}</p>
                <p className="text-xs text-slate-500">{item.host_email ?? ''}</p>
              </td>
              <td className="px-4 py-3 text-slate-700">{item.listing_type_label}</td>
              <td className="px-4 py-3 text-slate-700">{item.city ?? '—'}</td>
              <td className="px-4 py-3 text-slate-600">{formatDate(item.submitted_at)}</td>
              <td className="py-3 pl-4">
                {showStatus ? (
                  <div className="flex flex-col items-start gap-1">
                    <VerificationStatusBadge status={item.status} />
                    {item.status !== 'approved_live' && item.status !== 'approved_hidden' && item.status !== 'rejected' ? (
                      <VerificationPriorityBadge
                        priority={item.priority}
                        workingDays={item.working_days_waiting}
                      />
                    ) : null}
                  </div>
                ) : item.rejection_reason ? (
                  <span className="text-xs text-slate-700">
                    {t(`admin.hostVerification.rejection.${item.rejection_reason}`)}
                  </span>
                ) : (
                  <span className="text-xs text-slate-600">{formatDate(item.reviewed_at)}</span>
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

function DetailPanel({
  detail,
  canEdit,
  onClose,
  onRefresh,
}: {
  detail: ListingVerificationDetail
  canEdit: boolean
  onClose: () => void
  onRefresh: () => void
}) {
  const { t } = useTranslation()
  const { session } = useAuth()
  const queryClient = useQueryClient()

  const [removedUrls, setRemovedUrls] = useState<string[]>(detail.removed_image_urls)
  const [latitude, setLatitude] = useState<number | null>(detail.latitude)
  const [longitude, setLongitude] = useState<number | null>(detail.longitude)
  const [adminNotes, setAdminNotes] = useState(detail.admin_notes ?? '')
  const [rejectReason, setRejectReason] = useState<ListingRejectionReason>('poor_photo_quality')
  const [rejectNote, setRejectNote] = useState('')
  const [infoMessage, setInfoMessage] = useState('')
  const [actionError, setActionError] = useState<string | null>(null)

  const meta = useQuery({
    queryKey: ['admin', 'listing-verification', 'meta'],
    queryFn: () => fetchVerificationMeta(session!.access_token),
    enabled: Boolean(session?.access_token && canEdit),
  })

  const invalidate = useCallback(() => {
    void queryClient.invalidateQueries({ queryKey: ['admin', 'listing-verification'] })
    onRefresh()
  }, [queryClient, onRefresh])

  const runAction = async (action: () => Promise<unknown>) => {
    setActionError(null)
    try {
      await action()
      invalidate()
    } catch (error) {
      setActionError(error instanceof Error ? error.message : t('admin.hostVerification.actionError'))
    }
  }

  const togglePhoto = (url: string) => {
    setRemovedUrls((prev) =>
      prev.includes(url) ? prev.filter((item) => item !== url) : [...prev, url],
    )
  }

  const handleLocationChange = (lat: number, lng: number) => {
    setLatitude(lat)
    setLongitude(lng)
    if (!session?.access_token || !canEdit) return
    void runAction(() =>
      updateVerificationLocation(session.access_token, detail.id, lat, lng),
    )
  }

  const savePhotos = () => {
    if (!session?.access_token) return
    void runAction(() =>
      updateVerificationPhotos(session.access_token, detail.id, removedUrls),
    )
  }

  return (
    <div className="rounded-xl border border-slate-200 bg-white shadow-sm">
      <div className="flex items-start justify-between gap-4 border-b border-slate-200 px-5 py-4">
        <div>
          <p className="text-xs font-bold uppercase tracking-widest text-slate-500">
            {t('admin.hostVerification.previewTitle')}
          </p>
          <h2 className="mt-1 text-xl font-bold text-slate-900">{detail.listing_name}</h2>
          <div className="mt-2 flex flex-wrap items-center gap-2">
            <VerificationStatusBadge status={detail.status} />
            <span className="text-xs text-slate-500">{detail.listing_type_label}</span>
            <VerificationPriorityBadge
              priority={detail.priority}
              workingDays={detail.working_days_waiting}
            />
          </div>
        </div>
        <button
          type="button"
          onClick={onClose}
          className="rounded-lg px-3 py-1.5 text-sm font-medium text-slate-500 hover:bg-slate-100"
        >
          {t('admin.hostVerification.close')}
        </button>
      </div>

      <div className="grid gap-6 p-5 lg:grid-cols-2">
        <div className="space-y-5">
          <section>
            <h3 className="text-sm font-semibold text-slate-900">{t('admin.hostVerification.hostDetails')}</h3>
            <p className="mt-1 text-sm text-slate-700">{detail.host_name ?? '—'}</p>
            <p className="text-sm text-slate-500">{detail.host_email ?? ''}</p>
            <p className="mt-2 text-sm text-slate-600">
              {detail.location ?? detail.city ?? '—'}
            </p>
            {detail.price_display ? (
              <p className="mt-1 text-sm font-semibold text-slate-900">{detail.price_display}</p>
            ) : null}
          </section>

          <section>
            <h3 className="text-sm font-semibold text-slate-900">{t('admin.hostVerification.description')}</h3>
            <p className="mt-2 whitespace-pre-wrap text-sm leading-relaxed text-slate-700">
              {detail.description}
            </p>
          </section>

          {detail.amenities.length ? (
            <section>
              <h3 className="text-sm font-semibold text-slate-900">{t('admin.hostVerification.amenities')}</h3>
              <div className="mt-2 flex flex-wrap gap-2">
                {detail.amenities.map((item) => (
                  <span
                    key={item}
                    className="rounded-full bg-slate-100 px-3 py-1 text-xs text-slate-700"
                  >
                    {item}
                  </span>
                ))}
              </div>
            </section>
          ) : null}

          {detail.info_request_message ? (
            <section className="rounded-lg bg-amber-50 px-4 py-3 text-sm text-amber-900">
              <p className="font-semibold">{t('admin.hostVerification.infoRequested')}</p>
              <p className="mt-1">{detail.info_request_message}</p>
            </section>
          ) : null}
        </div>

        <div className="space-y-5">
          <section>
            <h3 className="text-sm font-semibold text-slate-900">{t('admin.hostVerification.photos')}</h3>
            <p className="mt-1 text-xs text-slate-500">{t('admin.hostVerification.photosHint')}</p>
            <div className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-3">
              {detail.images.length ? (
                detail.images.map((url) => {
                  const flagged = removedUrls.includes(url)
                  return (
                    <button
                      key={url}
                      type="button"
                      disabled={!canEdit}
                      onClick={() => togglePhoto(url)}
                      className={`relative overflow-hidden rounded-lg border-2 ${
                        flagged ? 'border-red-400 opacity-50' : 'border-transparent'
                      }`}
                    >
                      <img src={url} alt="" className="aspect-[4/3] w-full object-cover" />
                      {flagged ? (
                        <span className="absolute left-2 top-2 rounded bg-red-600 px-2 py-0.5 text-[10px] font-bold uppercase text-white">
                          {t('admin.hostVerification.flagged')}
                        </span>
                      ) : null}
                    </button>
                  )
                })
              ) : (
                <p className="col-span-full text-sm text-slate-500">{t('admin.hostVerification.noPhotos')}</p>
              )}
            </div>
            {canEdit && removedUrls.length !== detail.removed_image_urls.length ? (
              <button
                type="button"
                onClick={savePhotos}
                className="mt-3 rounded-lg bg-slate-800 px-4 py-2 text-xs font-semibold text-white"
              >
                {t('admin.hostVerification.savePhotos')}
              </button>
            ) : null}
          </section>

          <section>
            <h3 className="text-sm font-semibold text-slate-900">{t('admin.hostVerification.location')}</h3>
            <VerificationLocationMap
              latitude={latitude}
              longitude={longitude}
              label={detail.listing_name}
              editable={canEdit}
              onLocationChange={handleLocationChange}
            />
          </section>
        </div>
      </div>

      {canEdit ? (
        <div className="space-y-4 border-t border-slate-200 bg-slate-50 px-5 py-5">
          <div>
            <label className="text-xs font-semibold uppercase tracking-wide text-slate-500">
              {t('admin.hostVerification.adminNotes')}
            </label>
            <textarea
              value={adminNotes}
              onChange={(e) => setAdminNotes(e.target.value)}
              rows={2}
              className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
            />
          </div>

          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() =>
                void runAction(() =>
                  openVerificationReview(session!.access_token, detail.id).then(() => undefined),
                )
              }
              className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-slate-800"
            >
              {t('admin.hostVerification.markUnderReview')}
            </button>
            <button
              type="button"
              onClick={() =>
                void runAction(() =>
                  approveVerification(session!.access_token, detail.id, {
                    admin_notes: adminNotes,
                    latitude,
                    longitude,
                    removed_image_urls: removedUrls,
                  }).then(() => undefined),
                )
              }
              className="rounded-lg bg-emerald-700 px-4 py-2 text-sm font-semibold text-white"
            >
              {t('admin.hostVerification.approve')}
            </button>
          </div>

          <div className="grid gap-3 lg:grid-cols-2">
            <div className="rounded-lg border border-slate-200 bg-white p-4">
              <p className="text-sm font-semibold text-slate-900">{t('admin.hostVerification.requestInfo')}</p>
              <textarea
                value={infoMessage}
                onChange={(e) => setInfoMessage(e.target.value)}
                rows={3}
                placeholder={t('admin.hostVerification.requestInfoPlaceholder')}
                className="mt-2 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              />
              <button
                type="button"
                disabled={!infoMessage.trim()}
                onClick={() =>
                  void runAction(() =>
                    requestVerificationInfo(session!.access_token, detail.id, infoMessage.trim()).then(
                      () => undefined,
                    ),
                  )
                }
                className="mt-2 rounded-lg bg-amber-600 px-4 py-2 text-sm font-semibold text-white disabled:opacity-50"
              >
                {t('admin.hostVerification.sendInfoRequest')}
              </button>
            </div>

            <div className="rounded-lg border border-slate-200 bg-white p-4">
              <p className="text-sm font-semibold text-slate-900">{t('admin.hostVerification.reject')}</p>
              <select
                value={rejectReason}
                onChange={(e) => setRejectReason(e.target.value as ListingRejectionReason)}
                className="mt-2 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              >
                {(meta.data?.rejectionReasons ?? []).map((reason) => (
                  <option key={reason} value={reason}>
                    {t(`admin.hostVerification.rejection.${reason}`)}
                  </option>
                ))}
              </select>
              <textarea
                value={rejectNote}
                onChange={(e) => setRejectNote(e.target.value)}
                rows={2}
                placeholder={t('admin.hostVerification.rejectNotePlaceholder')}
                className="mt-2 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              />
              <button
                type="button"
                onClick={() =>
                  void runAction(() =>
                    rejectVerification(session!.access_token, detail.id, {
                      rejection_reason: rejectReason,
                      rejection_note: rejectNote,
                    }).then(() => undefined),
                  )
                }
                className="mt-2 rounded-lg bg-red-700 px-4 py-2 text-sm font-semibold text-white"
              >
                {t('admin.hostVerification.rejectSubmit')}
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

export function AdminHostVerificationPage() {
  const { t } = useTranslation()
  const { session } = useAuth()
  const adminRole = useAdminRole()
  const canEdit = canEditModule(adminRole, 'host_verification')

  const [tab, setTab] = useState<TabKey>('queue')
  const [selectedId, setSelectedId] = useState<string | null>(null)
  const [search, setSearch] = useState('')

  const queueQuery = useQuery({
    queryKey: ['admin', 'listing-verification', 'queue'],
    enabled: Boolean(session?.access_token),
    queryFn: () => fetchVerificationQueue(session!.access_token),
  })

  const approvedQuery = useQuery({
    queryKey: ['admin', 'listing-verification', 'approved', search],
    enabled: Boolean(session?.access_token && tab === 'approved'),
    queryFn: () => fetchApprovedVerifications(session!.access_token, search),
  })

  const rejectedQuery = useQuery({
    queryKey: ['admin', 'listing-verification', 'rejected', search],
    enabled: Boolean(session?.access_token && tab === 'rejected'),
    queryFn: () => fetchRejectedVerifications(session!.access_token, search),
  })

  const detailQuery = useQuery({
    queryKey: ['admin', 'listing-verification', 'detail', selectedId],
    enabled: Boolean(session?.access_token && selectedId),
    queryFn: () => fetchVerificationDetail(session!.access_token, selectedId!),
  })

  const handleSelect = (id: string) => {
    setSelectedId(id)
    if (canEdit && session?.access_token) {
      void openVerificationReview(session.access_token, id).then(() => {
        void queueQuery.refetch()
        void detailQuery.refetch()
      })
    }
  }

  const tabs: { key: TabKey; label: string; count?: number }[] = [
    { key: 'queue', label: t('admin.hostVerification.tabQueue'), count: queueQuery.data?.items.length },
    { key: 'approved', label: t('admin.hostVerification.tabApproved'), count: approvedQuery.data?.items.length },
    { key: 'rejected', label: t('admin.hostVerification.tabRejected'), count: rejectedQuery.data?.items.length },
  ]

  const activeItems =
    tab === 'queue'
      ? queueQuery.data?.items ?? []
      : tab === 'approved'
        ? approvedQuery.data?.items ?? []
        : rejectedQuery.data?.items ?? []

  const isLoading =
    tab === 'queue' ? queueQuery.isLoading : tab === 'approved' ? approvedQuery.isLoading : rejectedQuery.isLoading

  const isError =
    tab === 'queue' ? queueQuery.isError : tab === 'approved' ? approvedQuery.isError : rejectedQuery.isError

  return (
    <div className="space-y-6">
      <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
        <p className="text-xs font-bold uppercase tracking-widest text-slate-500">
          {t('admin.modules.hostVerification')}
        </p>
        <h1 className="mt-2 text-2xl font-bold text-slate-900">{t('admin.hostVerification.title')}</h1>
        <p className="mt-1 text-sm text-slate-600">{t('admin.hostVerification.subtitle')}</p>
        {!canEdit ? (
          <span className="mt-3 inline-flex rounded-full bg-amber-100 px-3 py-1 text-xs font-bold uppercase text-amber-800">
            {t('admin.viewOnly')}
          </span>
        ) : null}
      </div>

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

      {tab !== 'queue' ? (
        <div className="flex flex-wrap items-center gap-3">
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder={t('admin.hostVerification.searchPlaceholder')}
            className="w-full max-w-md rounded-lg border border-slate-300 px-3 py-2 text-sm"
          />
          <button
            type="button"
            onClick={() => exportVerificationsCsv(activeItems, tab === 'approved' ? 'approved' : 'rejected')}
            disabled={!activeItems.length}
            className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-slate-700 disabled:opacity-50"
          >
            {t('admin.hostVerification.exportCsv')}
          </button>
        </div>
      ) : null}

      {queueQuery.data?.escalated ? (
        <p className="rounded-lg bg-red-50 px-4 py-3 text-sm text-red-800">
          {t('admin.hostVerification.escalationNotice', { count: queueQuery.data.escalated })}
        </p>
      ) : null}

      <section className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm sm:p-6">
        {isLoading ? (
          <LoadingState />
        ) : isError ? (
          <p className="text-sm text-red-600">{t('admin.hostVerification.loadError')}</p>
        ) : (
          <VerificationTable
            items={activeItems}
            selectedId={selectedId}
            onSelect={handleSelect}
            showStatus={tab === 'queue'}
          />
        )}
      </section>

      {selectedId && detailQuery.data?.item ? (
        <DetailPanel
          detail={detailQuery.data.item}
          canEdit={canEdit}
          onClose={() => setSelectedId(null)}
          onRefresh={() => void detailQuery.refetch()}
        />
      ) : null}
    </div>
  )
}
