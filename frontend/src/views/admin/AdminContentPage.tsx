'use client'

import { useCallback, useState } from 'react'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import { useTranslation } from 'react-i18next'
import { useAuth } from '@/context/AuthContext'
import { useAdminRole } from '@/components/admin/AdminGate'
import { LoadingState } from '@/components/content/LoadingState'
import {
  createContent,
  deleteContent,
  fetchContentDetail,
  fetchContentList,
  fetchContentSummary,
  toggleContentFeatured,
  toggleContentLive,
  updateContent,
} from '@/lib/admin-content'
import { ContentTypeFields } from '@/components/admin/content/ContentTypeFields'
import { PropertyAvailabilityPanel } from '@/components/admin/content/PropertyAvailabilityPanel'
import { canEditModule } from '@/lib/admin-roles'
import type {
  ContentDetail,
  ContentListItem,
  ContentStatusFilter,
  ContentSummary,
  ContentType,
  ContentUpsertInput,
} from '@/types/content-admin'

const CONTENT_TYPES: ContentType[] = [
  'property',
  'event',
  'tour',
  'safari',
  'package',
  'restaurant',
]

function formatDate(value: string | null): string {
  if (!value) return '—'
  return new Intl.DateTimeFormat('en-TZ', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  }).format(new Date(value))
}

function typeCount(summary: ContentSummary | undefined, type: ContentType): number {
  const map: Record<ContentType, keyof ContentSummary> = {
    property: 'propertyCount',
    event: 'eventCount',
    tour: 'tourCount',
    safari: 'safariCount',
    package: 'packageCount',
    restaurant: 'restaurantCount',
  }
  return summary?.[map[type]] ?? 0
}

function LiveBadge({ live }: { live: boolean }) {
  return (
    <span
      className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase ${
        live ? 'bg-emerald-100 text-emerald-800' : 'bg-slate-200 text-slate-700'
      }`}
    >
      {live ? 'live' : 'draft'}
    </span>
  )
}

function ContentTable({
  items,
  selectedId,
  onSelect,
}: {
  items: ContentListItem[]
  selectedId: string | null
  onSelect: (id: string) => void
}) {
  const { t } = useTranslation()

  if (!items.length) {
    return (
      <p className="rounded-lg bg-slate-50 px-4 py-8 text-center text-sm text-slate-500">
        {t('admin.content.empty')}
      </p>
    )
  }

  return (
    <div className="overflow-x-auto">
      <table className="min-w-full divide-y divide-slate-200 text-left text-sm">
        <thead className="text-xs uppercase tracking-wide text-slate-500">
          <tr>
            <th className="py-3 pr-4">{t('admin.content.colTitle')}</th>
            <th className="px-4 py-3">{t('admin.content.colCity')}</th>
            <th className="px-4 py-3">{t('admin.content.colMeta')}</th>
            <th className="py-3 pl-4">{t('admin.content.colStatus')}</th>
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
                <p className="font-medium text-slate-900">{item.title}</p>
                <p className="text-xs text-slate-500">{item.slug}</p>
              </td>
              <td className="px-4 py-3 text-slate-600">{item.city ?? '—'}</td>
              <td className="px-4 py-3 text-slate-600">{item.meta ?? '—'}</td>
              <td className="py-3 pl-4">
                <div className="flex flex-wrap items-center gap-1.5">
                  <LiveBadge live={item.is_live} />
                  {item.featured ? (
                    <span className="rounded-full bg-amber-100 px-2 py-0.5 text-[10px] font-bold uppercase text-amber-800">
                      featured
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

function EditPanel({
  item,
  canEdit,
  isNew,
  onClose,
  onSaved,
}: {
  item: ContentDetail | null
  canEdit: boolean
  isNew: boolean
  onClose: () => void
  onSaved: () => void
}) {
  const { t } = useTranslation()
  const { session } = useAuth()
  const queryClient = useQueryClient()

  const [type, setType] = useState<ContentType>(item?.type ?? 'property')
  const [title, setTitle] = useState(item?.title ?? '')
  const [titleSw, setTitleSw] = useState(item?.title_sw ?? '')
  const [slug, setSlug] = useState(item?.slug ?? '')
  const [description, setDescription] = useState(item?.description ?? '')
  const [descriptionSw, setDescriptionSw] = useState(item?.description_sw ?? '')
  const [city, setCity] = useState(item?.city ?? '')
  const [location, setLocation] = useState(item?.location ?? '')
  const [price, setPrice] = useState(item?.price?.toString() ?? '')
  const [currency, setCurrency] = useState(item?.currency ?? 'USD')
  const [imagesText, setImagesText] = useState((item?.images ?? []).join('\n'))
  const [extra, setExtra] = useState<Record<string, unknown>>(item?.extra ?? {})
  const [isLive, setIsLive] = useState(item?.is_live ?? false)
  const [featured, setFeatured] = useState(item?.featured ?? false)
  const [actionError, setActionError] = useState<string | null>(null)
  const [saving, setSaving] = useState(false)
  const [deleting, setDeleting] = useState(false)

  const contentType = isNew ? type : (item?.type ?? type)

  const token = session?.access_token ?? ''

  const invalidate = useCallback(() => {
    void queryClient.invalidateQueries({ queryKey: ['admin', 'content'] })
    onSaved()
  }, [queryClient, onSaved])

  const buildBody = (): ContentUpsertInput => {
    const images = imagesText
      .split('\n')
      .map((line) => line.trim())
      .filter(Boolean)

    return {
      slug: slug.trim() || undefined,
      title: title.trim(),
      title_sw: titleSw.trim() || null,
      description: description.trim(),
      description_sw: descriptionSw.trim() || null,
      city: city.trim() || null,
      location: location.trim() || null,
      is_live: isLive,
      featured,
      price: price.trim() ? Number(price) : null,
      currency: currency.trim() || 'USD',
      image_url: images[0] ?? null,
      images,
      extra,
    }
  }

  const save = async () => {
    if (!title.trim() || !description.trim()) {
      setActionError(t('admin.content.requiredFields'))
      return
    }
    setSaving(true)
    setActionError(null)
    try {
      if (isNew) {
        await createContent(token, type, buildBody())
      } else if (item) {
        await updateContent(token, item.type, item.id, buildBody())
      }
      invalidate()
      onClose()
    } catch (error) {
      setActionError(error instanceof Error ? error.message : t('admin.content.actionError'))
    } finally {
      setSaving(false)
    }
  }

  const runToggle = async (action: 'live' | 'featured') => {
    if (!item) return
    setActionError(null)
    try {
      if (action === 'live') await toggleContentLive(token, item.type, item.id)
      else await toggleContentFeatured(token, item.type, item.id)
      invalidate()
    } catch (error) {
      setActionError(error instanceof Error ? error.message : t('admin.content.actionError'))
    }
  }

  const remove = async () => {
    if (!item || !window.confirm(t('admin.content.deleteConfirm', { title: item.title }))) return
    setDeleting(true)
    setActionError(null)
    try {
      await deleteContent(token, item.type, item.id)
      invalidate()
      onClose()
    } catch (error) {
      setActionError(error instanceof Error ? error.message : t('admin.content.actionError'))
    } finally {
      setDeleting(false)
    }
  }

  return (
    <div className="flex h-full flex-col rounded-xl border border-slate-200 bg-white shadow-sm">
      <div className="flex items-start justify-between gap-3 border-b border-slate-200 px-5 py-4">
        <div>
          <p className="text-xs font-bold uppercase tracking-wide text-slate-500">
            {isNew ? t('admin.content.createTitle') : t('admin.content.editTitle')}
          </p>
          <h2 className="mt-1 text-lg font-bold text-slate-900">
            {isNew ? t(`admin.content.types.${type}`) : item?.title}
          </h2>
        </div>
        <button
          type="button"
          onClick={onClose}
          className="rounded-lg border border-slate-300 px-3 py-1.5 text-sm text-slate-700"
        >
          {t('admin.content.close')}
        </button>
      </div>

      <div className="flex-1 space-y-4 overflow-y-auto px-5 py-4">
        {isNew ? (
          <div>
            <label className="text-xs font-semibold uppercase text-slate-500">{t('admin.content.type')}</label>
            <select
              value={type}
              onChange={(e) => setType(e.target.value as ContentType)}
              className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
            >
              {CONTENT_TYPES.map((value) => (
                <option key={value} value={value}>
                  {t(`admin.content.types.${value}`)}
                </option>
              ))}
            </select>
          </div>
        ) : null}

        <input
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder={t('admin.content.titlePlaceholder')}
          className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
          disabled={!canEdit}
        />
        <input
          value={titleSw}
          onChange={(e) => setTitleSw(e.target.value)}
          placeholder={t('admin.content.titleSwPlaceholder')}
          className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
          disabled={!canEdit}
        />
        <input
          value={slug}
          onChange={(e) => setSlug(e.target.value)}
          placeholder={t('admin.content.slugPlaceholder')}
          className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm font-mono"
          disabled={!canEdit}
        />
        <textarea
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          rows={4}
          placeholder={t('admin.content.descriptionPlaceholder')}
          className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
          disabled={!canEdit}
        />
        <textarea
          value={descriptionSw}
          onChange={(e) => setDescriptionSw(e.target.value)}
          rows={3}
          placeholder={t('admin.content.descriptionSwPlaceholder')}
          className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
          disabled={!canEdit}
        />

        <div className="grid gap-3 sm:grid-cols-2">
          <input
            value={city}
            onChange={(e) => setCity(e.target.value)}
            placeholder={t('admin.content.cityPlaceholder')}
            className="rounded-lg border border-slate-300 px-3 py-2 text-sm"
            disabled={!canEdit}
          />
          <input
            value={location}
            onChange={(e) => setLocation(e.target.value)}
            placeholder={t('admin.content.locationPlaceholder')}
            className="rounded-lg border border-slate-300 px-3 py-2 text-sm"
            disabled={!canEdit}
          />
        </div>

        <div className="grid gap-3 sm:grid-cols-2">
          <input
            type="number"
            value={price}
            onChange={(e) => setPrice(e.target.value)}
            placeholder={t('admin.content.pricePlaceholder')}
            className="rounded-lg border border-slate-300 px-3 py-2 text-sm"
            disabled={!canEdit}
          />
          <input
            value={currency}
            onChange={(e) => setCurrency(e.target.value)}
            placeholder="USD"
            className="rounded-lg border border-slate-300 px-3 py-2 text-sm"
            disabled={!canEdit}
          />
        </div>

        <ContentTypeFields
          type={contentType}
          extra={extra}
          onExtraChange={setExtra}
          imagesText={imagesText}
          onImagesTextChange={setImagesText}
          canEdit={canEdit}
        />

        {!isNew && item && contentType === 'property' ? (
          <PropertyAvailabilityPanel propertyId={item.id} accessToken={token} canEdit={canEdit} />
        ) : null}

        {canEdit ? (
          <div className="flex flex-wrap gap-4 text-sm">
            <label className="flex items-center gap-2">
              <input type="checkbox" checked={isLive} onChange={(e) => setIsLive(e.target.checked)} />
              {t('admin.content.liveLabel')}
            </label>
            <label className="flex items-center gap-2">
              <input type="checkbox" checked={featured} onChange={(e) => setFeatured(e.target.checked)} />
              {t('admin.content.featuredLabel')}
            </label>
          </div>
        ) : null}

        {!isNew && item ? (
          <p className="text-xs text-slate-500">
            {t('admin.content.updatedAt', { date: formatDate(item.updated_at ?? item.created_at) })}
          </p>
        ) : null}

        {actionError ? <p className="text-sm text-red-600">{actionError}</p> : null}
      </div>

      {canEdit ? (
        <div className="space-y-2 border-t border-slate-200 px-5 py-4">
          <button
            type="button"
            disabled={saving}
            onClick={() => void save()}
            className="w-full rounded-lg bg-cynophel-navy px-4 py-2.5 text-sm font-semibold text-white disabled:opacity-50"
          >
            {saving ? t('admin.content.saving') : isNew ? t('admin.content.create') : t('admin.content.save')}
          </button>
          {!isNew && item ? (
            <div className="space-y-2">
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => void runToggle('live')}
                  className="rounded-lg border border-slate-300 px-3 py-2 text-sm font-semibold text-slate-800"
                >
                  {item.is_live ? t('admin.content.unpublish') : t('admin.content.publish')}
                </button>
                <button
                  type="button"
                  onClick={() => void runToggle('featured')}
                  className="rounded-lg border border-slate-300 px-3 py-2 text-sm font-semibold text-slate-800"
                >
                  {item.featured ? t('admin.content.unfeature') : t('admin.content.feature')}
                </button>
              </div>
              <button
                type="button"
                disabled={deleting}
                onClick={() => void remove()}
                className="w-full rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm font-semibold text-red-700 disabled:opacity-50"
              >
                {deleting ? t('admin.content.deleting') : t('admin.content.delete')}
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

export function AdminContentPage() {
  const { t } = useTranslation()
  const { session } = useAuth()
  const adminRole = useAdminRole()
  const canEdit = canEditModule(adminRole, 'content')

  const [type, setType] = useState<ContentType>('property')
  const [status, setStatus] = useState<ContentStatusFilter>('all')
  const [search, setSearch] = useState('')
  const [selectedId, setSelectedId] = useState<string | null>(null)
  const [creating, setCreating] = useState(false)

  const filters = { type, status, search: search.trim() || undefined }

  const summaryQuery = useQuery({
    queryKey: ['admin', 'content', 'summary'],
    enabled: Boolean(session?.access_token),
    queryFn: () => fetchContentSummary(session!.access_token),
  })

  const listQuery = useQuery({
    queryKey: ['admin', 'content', 'list', filters],
    enabled: Boolean(session?.access_token),
    queryFn: () => fetchContentList(session!.access_token, filters),
  })

  const detailQuery = useQuery({
    queryKey: ['admin', 'content', 'detail', type, selectedId],
    enabled: Boolean(session?.access_token && selectedId && !creating),
    queryFn: () => fetchContentDetail(session!.access_token, type, selectedId!),
  })

  const summary = summaryQuery.data?.summary
  const items = listQuery.data?.items ?? []

  const statusTabs: { key: ContentStatusFilter; label: string }[] = [
    { key: 'all', label: t('admin.content.tabAll') },
    { key: 'live', label: t('admin.content.tabLive') },
    { key: 'draft', label: t('admin.content.tabDraft') },
    { key: 'featured', label: t('admin.content.tabFeatured') },
  ]

  return (
    <div className="space-y-6">
      <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <p className="text-xs font-bold uppercase tracking-widest text-slate-500">
              {t('admin.modules.content')}
            </p>
            <h1 className="mt-2 text-2xl font-bold text-slate-900">{t('admin.content.title')}</h1>
            <p className="mt-1 text-sm text-slate-600">{t('admin.content.subtitle')}</p>
          </div>
          {canEdit ? (
            <button
              type="button"
              onClick={() => {
                setCreating(true)
                setSelectedId(null)
              }}
              className="rounded-lg bg-cynophel-navy px-4 py-2 text-sm font-semibold text-white"
            >
              {t('admin.content.newItem')}
            </button>
          ) : null}
        </div>
      </div>

      {summary ? (
        <div className="grid gap-3 sm:grid-cols-3 lg:grid-cols-6">
          {CONTENT_TYPES.map((contentType) => (
            <button
              key={contentType}
              type="button"
              onClick={() => {
                setType(contentType)
                setSelectedId(null)
                setCreating(false)
              }}
              className={`rounded-xl border p-4 text-left shadow-sm transition ${
                type === contentType
                  ? 'border-cynophel-navy bg-cynophel-navy/5'
                  : 'border-slate-200 bg-white hover:border-slate-300'
              }`}
            >
              <p className="text-xs font-bold uppercase text-slate-500">
                {t(`admin.content.types.${contentType}`)}
              </p>
              <p className="mt-1 text-2xl font-bold text-slate-900">{typeCount(summary, contentType)}</p>
            </button>
          ))}
        </div>
      ) : null}

      <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_400px]">
        <section className="rounded-xl border border-slate-200 bg-white shadow-sm">
          <div className="flex flex-wrap gap-2 border-b border-slate-200 p-4">
            {statusTabs.map((tab) => (
              <button
                key={tab.key}
                type="button"
                onClick={() => setStatus(tab.key)}
                className={`rounded-full px-4 py-2 text-sm font-semibold ${
                  status === tab.key ? 'bg-slate-900 text-white' : 'bg-slate-100 text-slate-700'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <div className="border-b border-slate-200 p-4">
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder={t('admin.content.searchPlaceholder')}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
            />
          </div>

          <div className="p-4">
            {listQuery.isLoading ? (
              <LoadingState />
            ) : listQuery.isError ? (
              <p className="rounded-lg bg-red-50 p-4 text-sm text-red-700">{t('admin.content.loadError')}</p>
            ) : (
              <ContentTable
                items={items}
                selectedId={selectedId}
                onSelect={(id) => {
                  setSelectedId(id)
                  setCreating(false)
                }}
              />
            )}
          </div>
        </section>

        {creating ? (
          <EditPanel
            key="new"
            item={null}
            canEdit={canEdit}
            isNew
            onClose={() => setCreating(false)}
            onSaved={() => {
              void listQuery.refetch()
            }}
          />
        ) : selectedId && detailQuery.data?.item ? (
          <EditPanel
            key={detailQuery.data.item.id}
            item={detailQuery.data.item}
            canEdit={canEdit}
            isNew={false}
            onClose={() => setSelectedId(null)}
            onSaved={() => {
              void detailQuery.refetch()
            }}
          />
        ) : (
          <div className="hidden rounded-xl border border-dashed border-slate-300 bg-slate-50 p-8 text-center text-sm text-slate-500 xl:flex xl:items-center xl:justify-center">
            {t('admin.content.selectHint')}
          </div>
        )}
      </div>
    </div>
  )
}
