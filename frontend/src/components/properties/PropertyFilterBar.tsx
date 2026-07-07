'use client'

import { useTranslation } from 'react-i18next'
import { FILTER_CITIES, PRICE_RANGES, type PropertyFilters } from '@/lib/properties'

interface PropertyFilterBarProps {
  filters: PropertyFilters
  onChange: (next: PropertyFilters) => void
  resultCount: number
}

export function PropertyFilterBar({ filters, onChange, resultCount }: PropertyFilterBarProps) {
  const { t } = useTranslation()

  const set = (patch: Partial<PropertyFilters>) => onChange({ ...filters, ...patch })

  return (
    <div className="space-y-4 rounded-3xl border border-cynophel-navy/8 bg-white p-4 shadow-sm sm:p-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div className="flex-1">
          <label htmlFor="property-search" className="block text-xs font-bold uppercase tracking-widest text-cynophel-muted">
            {t('properties.search')}
          </label>
          <input
            id="property-search"
            type="search"
            value={filters.search}
            onChange={(e) => set({ search: e.target.value })}
            placeholder={t('properties.searchPlaceholder')}
            className="mt-1.5 w-full rounded-xl border border-cynophel-navy/15 bg-cynophel-cream px-4 py-2.5 text-sm text-cynophel-navy outline-none focus:border-cynophel-green focus:ring-2 focus:ring-cynophel-green/25"
          />
        </div>
        <p className="text-sm text-cynophel-muted">
          {t('properties.results', { count: resultCount })}
        </p>
      </div>

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <div>
          <label htmlFor="property-city" className="block text-xs font-bold uppercase tracking-widest text-cynophel-muted">
            {t('properties.filterCity')}
          </label>
          <select
            id="property-city"
            value={filters.city}
            onChange={(e) => set({ city: e.target.value })}
            className="mt-1.5 w-full rounded-xl border border-cynophel-navy/15 bg-white px-3 py-2.5 text-sm text-cynophel-navy outline-none focus:border-cynophel-green"
          >
            <option value="all">{t('properties.allCities')}</option>
            {FILTER_CITIES.map((city) => (
              <option key={city.key} value={city.key}>
                {city.label}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label htmlFor="property-price" className="block text-xs font-bold uppercase tracking-widest text-cynophel-muted">
            {t('properties.filterPrice')}
          </label>
          <select
            id="property-price"
            value={filters.priceRange}
            onChange={(e) => set({ priceRange: e.target.value })}
            className="mt-1.5 w-full rounded-xl border border-cynophel-navy/15 bg-white px-3 py-2.5 text-sm text-cynophel-navy outline-none focus:border-cynophel-green"
          >
            {PRICE_RANGES.map((range) => (
              <option key={range.key} value={range.key}>
                {t(range.labelKey)}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label htmlFor="check-in" className="block text-xs font-bold uppercase tracking-widest text-cynophel-muted">
            {t('properties.checkIn')}
          </label>
          <input
            id="check-in"
            type="date"
            value={filters.checkIn}
            onChange={(e) => set({ checkIn: e.target.value })}
            className="mt-1.5 w-full rounded-xl border border-cynophel-navy/15 bg-white px-3 py-2.5 text-sm text-cynophel-navy outline-none focus:border-cynophel-green"
          />
        </div>

        <div>
          <label htmlFor="check-out" className="block text-xs font-bold uppercase tracking-widest text-cynophel-muted">
            {t('properties.checkOut')}
          </label>
          <input
            id="check-out"
            type="date"
            value={filters.checkOut}
            min={filters.checkIn || undefined}
            onChange={(e) => set({ checkOut: e.target.value })}
            className="mt-1.5 w-full rounded-xl border border-cynophel-navy/15 bg-white px-3 py-2.5 text-sm text-cynophel-navy outline-none focus:border-cynophel-green"
          />
        </div>
      </div>
    </div>
  )
}
