'use client'

import { useTranslation } from 'react-i18next'
import { EVENT_CATEGORIES, type EventFilters } from '@/lib/events'

interface EventFilterBarProps {
  filters: EventFilters
  onChange: (next: EventFilters) => void
  resultCount: number
}

export function EventFilterBar({ filters, onChange, resultCount }: EventFilterBarProps) {
  const { t } = useTranslation()
  const set = (patch: Partial<EventFilters>) => onChange({ ...filters, ...patch })

  return (
    <div className="space-y-4 rounded-3xl border border-cynophel-navy/8 bg-white p-4 shadow-sm sm:p-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div className="flex-1">
          <label htmlFor="event-search" className="block text-xs font-bold uppercase tracking-widest text-cynophel-muted">
            {t('events.search')}
          </label>
          <input
            id="event-search"
            type="search"
            value={filters.search}
            onChange={(e) => set({ search: e.target.value })}
            placeholder={t('events.searchPlaceholder')}
            className="mt-1.5 w-full rounded-xl border border-cynophel-navy/15 bg-cynophel-cream px-4 py-2.5 text-sm text-cynophel-navy outline-none focus:border-cynophel-green focus:ring-2 focus:ring-cynophel-green/25"
          />
        </div>
        <p className="text-sm text-cynophel-muted">{t('events.results', { count: resultCount })}</p>
      </div>

      <div className="grid gap-3 sm:grid-cols-3">
        <div>
          <label htmlFor="event-category" className="block text-xs font-bold uppercase tracking-widest text-cynophel-muted">
            {t('events.filterCategory')}
          </label>
          <select
            id="event-category"
            value={filters.category}
            onChange={(e) => set({ category: e.target.value })}
            className="mt-1.5 w-full rounded-xl border border-cynophel-navy/15 bg-white px-3 py-2.5 text-sm text-cynophel-navy outline-none focus:border-cynophel-green"
          >
            <option value="all">{t('events.allCategories')}</option>
            {EVENT_CATEGORIES.map((category) => (
              <option key={category.key} value={category.key}>
                {t(category.labelKey)}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label htmlFor="event-from" className="block text-xs font-bold uppercase tracking-widest text-cynophel-muted">
            {t('events.dateFrom')}
          </label>
          <input
            id="event-from"
            type="date"
            value={filters.dateFrom}
            onChange={(e) => set({ dateFrom: e.target.value })}
            className="mt-1.5 w-full rounded-xl border border-cynophel-navy/15 bg-white px-3 py-2.5 text-sm text-cynophel-navy outline-none focus:border-cynophel-green"
          />
        </div>

        <div>
          <label htmlFor="event-to" className="block text-xs font-bold uppercase tracking-widest text-cynophel-muted">
            {t('events.dateTo')}
          </label>
          <input
            id="event-to"
            type="date"
            value={filters.dateTo}
            min={filters.dateFrom || undefined}
            onChange={(e) => set({ dateTo: e.target.value })}
            className="mt-1.5 w-full rounded-xl border border-cynophel-navy/15 bg-white px-3 py-2.5 text-sm text-cynophel-navy outline-none focus:border-cynophel-green"
          />
        </div>
      </div>
    </div>
  )
}
