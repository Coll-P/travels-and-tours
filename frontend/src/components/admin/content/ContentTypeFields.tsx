'use client'

import { useTranslation } from 'react-i18next'
import type { ContentType } from '@/types/content-admin'
import type { ItineraryStop } from '@/types/content'

function linesToArray(text: string): string[] {
  return text
    .split('\n')
    .map((line) => line.trim())
    .filter(Boolean)
}

function arrayToLines(values: unknown): string {
  if (!Array.isArray(values)) return ''
  return values.map(String).join('\n')
}

function extraString(extra: Record<string, unknown>, key: string): string {
  const value = extra[key]
  return value != null ? String(value) : ''
}

function extraBool(extra: Record<string, unknown>, key: string, fallback = false): boolean {
  const value = extra[key]
  return typeof value === 'boolean' ? value : fallback
}

function ItineraryEditor({
  stops,
  onChange,
  disabled,
}: {
  stops: ItineraryStop[]
  onChange: (stops: ItineraryStop[]) => void
  disabled?: boolean
}) {
  const { t } = useTranslation()

  const updateStop = (index: number, patch: Partial<ItineraryStop>) => {
    onChange(stops.map((stop, i) => (i === index ? { ...stop, ...patch } : stop)))
  }

  const addStop = () => {
    onChange([...stops, { time: '09:00', title: '', description: '' }])
  }

  const removeStop = (index: number) => {
    onChange(stops.filter((_, i) => i !== index))
  }

  return (
    <div className="space-y-2">
      <p className="text-xs font-semibold uppercase text-slate-500">{t('admin.content.itineraryLabel')}</p>
      {stops.map((stop, index) => (
        <div key={index} className="rounded-lg border border-slate-200 p-3 space-y-2">
          <div className="grid gap-2 sm:grid-cols-2">
            <input
              value={stop.time}
              onChange={(e) => updateStop(index, { time: e.target.value })}
              placeholder={t('admin.content.itineraryTime')}
              className="rounded-lg border border-slate-300 px-3 py-2 text-sm"
              disabled={disabled}
            />
            <input
              value={stop.title}
              onChange={(e) => updateStop(index, { title: e.target.value })}
              placeholder={t('admin.content.itineraryTitle')}
              className="rounded-lg border border-slate-300 px-3 py-2 text-sm"
              disabled={disabled}
            />
          </div>
          <textarea
            value={stop.description ?? ''}
            onChange={(e) => updateStop(index, { description: e.target.value })}
            placeholder={t('admin.content.itineraryDescription')}
            rows={2}
            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
            disabled={disabled}
          />
          {!disabled ? (
            <button
              type="button"
              onClick={() => removeStop(index)}
              className="text-xs font-semibold text-red-600"
            >
              {t('admin.content.removeStop')}
            </button>
          ) : null}
        </div>
      ))}
      {!disabled ? (
        <button
          type="button"
          onClick={addStop}
          className="rounded-lg border border-dashed border-slate-300 px-3 py-2 text-sm text-slate-700"
        >
          {t('admin.content.addStop')}
        </button>
      ) : null}
    </div>
  )
}

export function ContentTypeFields({
  type,
  extra,
  onExtraChange,
  imagesText,
  onImagesTextChange,
  canEdit,
}: {
  type: ContentType
  extra: Record<string, unknown>
  onExtraChange: (extra: Record<string, unknown>) => void
  imagesText: string
  onImagesTextChange: (text: string) => void
  canEdit: boolean
}) {
  const { t } = useTranslation()

  const setExtra = (key: string, value: unknown) => {
    onExtraChange({ ...extra, [key]: value })
  }

  const itinerary = Array.isArray(extra.itinerary) ? (extra.itinerary as ItineraryStop[]) : []

  return (
    <div className="space-y-4 border-t border-slate-100 pt-4">
      <div>
        <label className="text-xs font-semibold uppercase text-slate-500">
          {t('admin.content.imagesLabel')}
        </label>
        <textarea
          value={imagesText}
          onChange={(e) => onImagesTextChange(e.target.value)}
          rows={3}
          placeholder={t('admin.content.imagesPlaceholder')}
          className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm font-mono"
          disabled={!canEdit}
        />
        <p className="mt-1 text-xs text-slate-500">{t('admin.content.imagesHint')}</p>
      </div>

      {type === 'property' ? (
        <>
          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label className="text-xs font-semibold uppercase text-slate-500">
                {t('admin.content.propertyType')}
              </label>
              <select
                value={extraString(extra, 'property_type') || 'bnb'}
                onChange={(e) => setExtra('property_type', e.target.value)}
                className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                disabled={!canEdit}
              >
                <option value="bnb">B&B / Guesthouse</option>
                <option value="hotel">Hotel</option>
                <option value="villa">Villa</option>
                <option value="apartment">Apartment</option>
              </select>
            </div>
            <div>
              <label className="text-xs font-semibold uppercase text-slate-500">
                {t('admin.content.maxGuests')}
              </label>
              <input
                type="number"
                min={1}
                value={extraString(extra, 'max_guests') || '2'}
                onChange={(e) => setExtra('max_guests', Number(e.target.value))}
                className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                disabled={!canEdit}
              />
            </div>
          </div>
          <div>
            <label className="text-xs font-semibold uppercase text-slate-500">
              {t('admin.content.amenitiesLabel')}
            </label>
            <textarea
              value={arrayToLines(extra.amenities)}
              onChange={(e) => setExtra('amenities', linesToArray(e.target.value))}
              rows={4}
              placeholder={t('admin.content.listOnePerLine')}
              className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              disabled={!canEdit}
            />
          </div>
          <label className="flex items-center gap-2 text-sm">
            <input
              type="checkbox"
              checked={extraBool(extra, 'available', true)}
              onChange={(e) => setExtra('available', e.target.checked)}
              disabled={!canEdit}
            />
            {t('admin.content.availableLabel')}
          </label>
        </>
      ) : null}

      {type === 'event' ? (
        <div className="grid gap-3 sm:grid-cols-2">
          <input
            value={extraString(extra, 'category')}
            onChange={(e) => setExtra('category', e.target.value)}
            placeholder={t('admin.content.categoryPlaceholder')}
            className="rounded-lg border border-slate-300 px-3 py-2 text-sm"
            disabled={!canEdit}
          />
          <input
            value={extraString(extra, 'venue')}
            onChange={(e) => setExtra('venue', e.target.value)}
            placeholder={t('admin.content.venuePlaceholder')}
            className="rounded-lg border border-slate-300 px-3 py-2 text-sm"
            disabled={!canEdit}
          />
          <div>
            <label className="text-xs font-semibold uppercase text-slate-500">
              {t('admin.content.startDate')}
            </label>
            <input
              type="datetime-local"
              value={extraString(extra, 'start_date').slice(0, 16)}
              onChange={(e) => setExtra('start_date', e.target.value ? new Date(e.target.value).toISOString() : '')}
              className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              disabled={!canEdit}
            />
          </div>
          <div>
            <label className="text-xs font-semibold uppercase text-slate-500">
              {t('admin.content.endDate')}
            </label>
            <input
              type="datetime-local"
              value={extraString(extra, 'end_date').slice(0, 16)}
              onChange={(e) =>
                setExtra('end_date', e.target.value ? new Date(e.target.value).toISOString() : null)
              }
              className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              disabled={!canEdit}
            />
          </div>
        </div>
      ) : null}

      {type === 'tour' ? (
        <>
          <div className="grid gap-3 sm:grid-cols-2">
            <input
              value={extraString(extra, 'duration')}
              onChange={(e) => setExtra('duration', e.target.value)}
              placeholder={t('admin.content.durationPlaceholder')}
              className="rounded-lg border border-slate-300 px-3 py-2 text-sm"
              disabled={!canEdit}
            />
            <input
              value={extraString(extra, 'meeting_point')}
              onChange={(e) => setExtra('meeting_point', e.target.value)}
              placeholder={t('admin.content.meetingPointPlaceholder')}
              className="rounded-lg border border-slate-300 px-3 py-2 text-sm"
              disabled={!canEdit}
            />
            <select
              value={extraString(extra, 'tour_type') || 'day_trip'}
              onChange={(e) => setExtra('tour_type', e.target.value)}
              className="rounded-lg border border-slate-300 px-3 py-2 text-sm"
              disabled={!canEdit}
            >
              <option value="city">City tour</option>
              <option value="day_trip">Day trip</option>
              <option value="week_trip">Week trip</option>
            </select>
            <input
              value={extraString(extra, 'group_size')}
              onChange={(e) => setExtra('group_size', e.target.value)}
              placeholder={t('admin.content.groupSizePlaceholder')}
              className="rounded-lg border border-slate-300 px-3 py-2 text-sm"
              disabled={!canEdit}
            />
          </div>
          <div>
            <label className="text-xs font-semibold uppercase text-slate-500">
              {t('admin.content.inclusionsLabel')}
            </label>
            <textarea
              value={arrayToLines(extra.inclusions)}
              onChange={(e) => setExtra('inclusions', linesToArray(e.target.value))}
              rows={3}
              placeholder={t('admin.content.listOnePerLine')}
              className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              disabled={!canEdit}
            />
          </div>
          <ItineraryEditor
            stops={itinerary}
            onChange={(stops) => setExtra('itinerary', stops)}
            disabled={!canEdit}
          />
        </>
      ) : null}

      {type === 'safari' ? (
        <>
          <div className="grid gap-3 sm:grid-cols-2">
            <input
              value={extraString(extra, 'destination')}
              onChange={(e) => setExtra('destination', e.target.value)}
              placeholder={t('admin.content.destinationPlaceholder')}
              className="rounded-lg border border-slate-300 px-3 py-2 text-sm"
              disabled={!canEdit}
            />
            <input
              value={extraString(extra, 'duration')}
              onChange={(e) => setExtra('duration', e.target.value)}
              placeholder={t('admin.content.durationPlaceholder')}
              className="rounded-lg border border-slate-300 px-3 py-2 text-sm"
              disabled={!canEdit}
            />
            <input
              value={extraString(extra, 'difficulty')}
              onChange={(e) => setExtra('difficulty', e.target.value)}
              placeholder={t('admin.content.difficultyPlaceholder')}
              className="rounded-lg border border-slate-300 px-3 py-2 text-sm"
              disabled={!canEdit}
            />
          </div>
          <ItineraryEditor
            stops={itinerary}
            onChange={(stops) => setExtra('itinerary', stops)}
            disabled={!canEdit}
          />
        </>
      ) : null}

      {type === 'package' ? (
        <>
          <div className="grid gap-3 sm:grid-cols-2">
            <select
              value={extraString(extra, 'package_type') || 'individual'}
              onChange={(e) => setExtra('package_type', e.target.value)}
              className="rounded-lg border border-slate-300 px-3 py-2 text-sm"
              disabled={!canEdit}
            >
              <option value="individual">Individual</option>
              <option value="group">Group</option>
              <option value="honeymoon">Honeymoon</option>
              <option value="family">Family</option>
            </select>
            <input
              value={extraString(extra, 'duration')}
              onChange={(e) => setExtra('duration', e.target.value)}
              placeholder={t('admin.content.durationPlaceholder')}
              className="rounded-lg border border-slate-300 px-3 py-2 text-sm"
              disabled={!canEdit}
            />
          </div>
          <div>
            <label className="text-xs font-semibold uppercase text-slate-500">
              {t('admin.content.inclusionsLabel')}
            </label>
            <textarea
              value={arrayToLines(extra.inclusions)}
              onChange={(e) => setExtra('inclusions', linesToArray(e.target.value))}
              rows={3}
              placeholder={t('admin.content.listOnePerLine')}
              className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              disabled={!canEdit}
            />
          </div>
          <div>
            <label className="text-xs font-semibold uppercase text-slate-500">
              {t('admin.content.exclusionsLabel')}
            </label>
            <textarea
              value={arrayToLines(extra.exclusions)}
              onChange={(e) => setExtra('exclusions', linesToArray(e.target.value))}
              rows={3}
              placeholder={t('admin.content.listOnePerLine')}
              className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              disabled={!canEdit}
            />
          </div>
        </>
      ) : null}

      {type === 'restaurant' ? (
        <div className="grid gap-3 sm:grid-cols-2">
          <input
            value={extraString(extra, 'cuisine')}
            onChange={(e) => setExtra('cuisine', e.target.value)}
            placeholder={t('admin.content.cuisinePlaceholder')}
            className="rounded-lg border border-slate-300 px-3 py-2 text-sm"
            disabled={!canEdit}
          />
          <input
            value={extraString(extra, 'price_range')}
            onChange={(e) => setExtra('price_range', e.target.value)}
            placeholder={t('admin.content.priceRangePlaceholder')}
            className="rounded-lg border border-slate-300 px-3 py-2 text-sm"
            disabled={!canEdit}
          />
        </div>
      ) : null}
    </div>
  )
}
