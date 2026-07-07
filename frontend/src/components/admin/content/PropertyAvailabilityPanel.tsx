'use client'

import { useState } from 'react'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import { useTranslation } from 'react-i18next'
import {
  createPropertyAvailabilityBlock,
  deletePropertyAvailabilityBlock,
  fetchPropertyAvailability,
} from '@/lib/admin-content'

function formatBlockDate(value: string): string {
  return new Intl.DateTimeFormat('en-TZ', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  }).format(new Date(value))
}

export function PropertyAvailabilityPanel({
  propertyId,
  accessToken,
  canEdit,
}: {
  propertyId: string
  accessToken: string
  canEdit: boolean
}) {
  const { t } = useTranslation()
  const queryClient = useQueryClient()
  const today = new Date().toISOString().slice(0, 10)
  const horizon = new Date(Date.now() + 180 * 24 * 60 * 60 * 1000).toISOString().slice(0, 10)

  const [startDate, setStartDate] = useState('')
  const [endDate, setEndDate] = useState('')
  const [blockReason, setBlockReason] = useState<'maintenance' | 'admin_hold' | 'private'>('admin_hold')
  const [notes, setNotes] = useState('')
  const [actionError, setActionError] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)

  const blocksQuery = useQuery({
    queryKey: ['admin', 'content', 'property-availability', propertyId],
    enabled: Boolean(accessToken && propertyId),
    queryFn: () => fetchPropertyAvailability(accessToken, propertyId, today, horizon),
  })

  const blocks = blocksQuery.data?.blocks ?? []

  const invalidate = () => {
    void queryClient.invalidateQueries({
      queryKey: ['admin', 'content', 'property-availability', propertyId],
    })
  }

  const addBlock = async () => {
    if (!startDate || !endDate) {
      setActionError(t('admin.content.availabilityDatesRequired'))
      return
    }
    setBusy(true)
    setActionError(null)
    try {
      await createPropertyAvailabilityBlock(accessToken, propertyId, {
        startDate,
        endDate,
        blockReason,
        notes: notes.trim() || undefined,
      })
      setStartDate('')
      setEndDate('')
      setNotes('')
      invalidate()
    } catch (error) {
      setActionError(error instanceof Error ? error.message : t('admin.content.actionError'))
    } finally {
      setBusy(false)
    }
  }

  const removeBlock = async (blockId: string) => {
    if (!window.confirm(t('admin.content.availabilityRemoveConfirm'))) return
    setBusy(true)
    setActionError(null)
    try {
      await deletePropertyAvailabilityBlock(accessToken, propertyId, blockId)
      invalidate()
    } catch (error) {
      setActionError(error instanceof Error ? error.message : t('admin.content.actionError'))
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="space-y-3 rounded-lg border border-slate-200 bg-slate-50 p-4">
      <div>
        <p className="text-xs font-bold uppercase tracking-wide text-slate-500">
          {t('admin.content.availabilityTitle')}
        </p>
        <p className="mt-1 text-xs text-slate-600">{t('admin.content.availabilityHint')}</p>
      </div>

      {blocksQuery.isLoading ? (
        <p className="text-sm text-slate-500">{t('admin.content.availabilityLoading')}</p>
      ) : blocks.length === 0 ? (
        <p className="text-sm text-slate-500">{t('admin.content.availabilityEmpty')}</p>
      ) : (
        <ul className="space-y-2">
          {blocks.map((block) => (
            <li
              key={block.id}
              className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm"
            >
              <div>
                <p className="font-medium text-slate-900">
                  {formatBlockDate(block.start_date)} – {formatBlockDate(block.end_date)}
                </p>
                <p className="text-xs text-slate-500">
                  {block.block_reason.replace('_', ' ')}
                  {block.booking_id ? ` · ${t('admin.content.availabilityBooking')}` : ''}
                  {block.notes ? ` · ${block.notes}` : ''}
                </p>
              </div>
              {canEdit && !block.booking_id ? (
                <button
                  type="button"
                  disabled={busy}
                  onClick={() => void removeBlock(block.id)}
                  className="text-xs font-semibold text-red-600 disabled:opacity-50"
                >
                  {t('admin.content.availabilityRemove')}
                </button>
              ) : null}
            </li>
          ))}
        </ul>
      )}

      {canEdit ? (
        <div className="space-y-2 border-t border-slate-200 pt-3">
          <p className="text-xs font-semibold uppercase text-slate-500">
            {t('admin.content.availabilityAdd')}
          </p>
          <div className="grid gap-2 sm:grid-cols-2">
            <input
              type="date"
              value={startDate}
              onChange={(e) => setStartDate(e.target.value)}
              className="rounded-lg border border-slate-300 px-3 py-2 text-sm"
            />
            <input
              type="date"
              value={endDate}
              onChange={(e) => setEndDate(e.target.value)}
              className="rounded-lg border border-slate-300 px-3 py-2 text-sm"
            />
          </div>
          <select
            value={blockReason}
            onChange={(e) => setBlockReason(e.target.value as typeof blockReason)}
            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
          >
            <option value="admin_hold">{t('admin.content.availabilityReasonHold')}</option>
            <option value="maintenance">{t('admin.content.availabilityReasonMaintenance')}</option>
            <option value="private">{t('admin.content.availabilityReasonPrivate')}</option>
          </select>
          <input
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder={t('admin.content.availabilityNotes')}
            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
          />
          <button
            type="button"
            disabled={busy}
            onClick={() => void addBlock()}
            className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm font-semibold text-slate-800 disabled:opacity-50"
          >
            {t('admin.content.availabilityBlock')}
          </button>
        </div>
      ) : null}

      {actionError ? <p className="text-sm text-red-600">{actionError}</p> : null}
    </div>
  )
}
