'use client'

import { useTranslation } from 'react-i18next'
import { TOUR_DURATIONS, TOUR_TYPES, type TourFilters } from '@/lib/tours'

interface TourFilterBarProps {
  filters: TourFilters
  onChange: (next: TourFilters) => void
  resultCount: number
}

export function TourFilterBar({ filters, onChange, resultCount }: TourFilterBarProps) {
  const { t } = useTranslation()
  const set = (patch: Partial<TourFilters>) => onChange({ ...filters, ...patch })

  return (
    <div className="space-y-4 rounded-3xl border border-cynophel-navy/8 bg-white p-4 shadow-sm sm:p-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div className="flex-1">
          <label htmlFor="tour-search" className="block text-xs font-bold uppercase tracking-widest text-cynophel-muted">
            {t('tours.search')}
          </label>
          <input
            id="tour-search"
            type="search"
            value={filters.search}
            onChange={(e) => set({ search: e.target.value })}
            placeholder={t('tours.searchPlaceholder')}
            className="mt-1.5 w-full rounded-xl border border-cynophel-navy/15 bg-cynophel-cream px-4 py-2.5 text-sm text-cynophel-navy outline-none focus:border-cynophel-green focus:ring-2 focus:ring-cynophel-green/25"
          />
        </div>
        <p className="text-sm text-cynophel-muted">{t('tours.results', { count: resultCount })}</p>
      </div>

      <div className="grid gap-3 sm:grid-cols-2">
        <div>
          <label htmlFor="tour-type" className="block text-xs font-bold uppercase tracking-widest text-cynophel-muted">
            {t('tours.filterType')}
          </label>
          <select
            id="tour-type"
            value={filters.type}
            onChange={(e) => set({ type: e.target.value })}
            className="mt-1.5 w-full rounded-xl border border-cynophel-navy/15 bg-white px-3 py-2.5 text-sm text-cynophel-navy outline-none focus:border-cynophel-green"
          >
            <option value="all">{t('tours.allTypes')}</option>
            {TOUR_TYPES.map((type) => (
              <option key={type.key} value={type.key}>
                {t(type.labelKey)}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label htmlFor="tour-duration" className="block text-xs font-bold uppercase tracking-widest text-cynophel-muted">
            {t('tours.filterDuration')}
          </label>
          <select
            id="tour-duration"
            value={filters.duration}
            onChange={(e) => set({ duration: e.target.value })}
            className="mt-1.5 w-full rounded-xl border border-cynophel-navy/15 bg-white px-3 py-2.5 text-sm text-cynophel-navy outline-none focus:border-cynophel-green"
          >
            {TOUR_DURATIONS.map((duration) => (
              <option key={duration.key} value={duration.key}>
                {t(duration.labelKey)}
              </option>
            ))}
          </select>
        </div>
      </div>
    </div>
  )
}
