'use client'

import { useMemo, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { FlightOfferCard } from '@/components/flights/FlightOfferCard'
import { LoadingState } from '@/components/content/LoadingState'
import {
  type FlightOfferSummary,
  type FlightSearchParams,
} from '@/lib/flights'

interface FlightFiltersState {
  maxPrice: number
  maxStops: number | null
  airline: string
  departAfter: number
  departBefore: number
}

function getDepartHour(offer: FlightOfferSummary): number {
  const iso = offer.slices[0]?.segments[0]?.departingAt
  return iso ? new Date(iso).getHours() : 0
}

export function FlightResultsList({
  offers,
  isLoading,
  error,
}: {
  offers: FlightOfferSummary[]
  isLoading: boolean
  error: string | null
  search?: FlightSearchParams
}) {
  const { t } = useTranslation()
  const maxOfferPrice = useMemo(
    () => Math.max(...offers.map((o) => Number(o.totalAmount)), 1000),
    [offers],
  )

  const [filters, setFilters] = useState<FlightFiltersState>({
    maxPrice: maxOfferPrice,
    maxStops: null,
    airline: '',
    departAfter: 0,
    departBefore: 24,
  })

  const airlines = useMemo(
    () => [...new Set(offers.map((o) => o.owner))].sort(),
    [offers],
  )

  const filtered = useMemo(() => {
    return [...offers]
      .filter((offer) => Number(offer.totalAmount) <= filters.maxPrice)
      .filter((offer) => {
        if (filters.maxStops === null) return true
        return offer.slices.every((slice) => slice.stops <= filters.maxStops!)
      })
      .filter((offer) => !filters.airline || offer.owner === filters.airline)
      .filter((offer) => {
        const hour = getDepartHour(offer)
        return hour >= filters.departAfter && hour <= filters.departBefore
      })
      .sort((a, b) => Number(a.totalAmount) - Number(b.totalAmount))
  }, [offers, filters])

  if (isLoading) return <LoadingState />
  if (error) {
    return (
      <div className="rounded-2xl border border-red-200 bg-red-50 px-5 py-4 text-sm text-red-800">
        {error}
      </div>
    )
  }

  return (
    <div className="grid gap-6 lg:grid-cols-[260px_1fr]">
      <aside className="h-fit rounded-2xl border border-cynophel-navy/10 bg-white p-5">
        <h2 className="font-semibold text-cynophel-navy">{t('flights.filters')}</h2>

        <label className="mt-4 block text-sm">
          <span className="font-medium">{t('flights.filterPrice')}</span>
          <input
            type="range"
            min={50}
            max={maxOfferPrice}
            value={filters.maxPrice}
            onChange={(e) => setFilters((f) => ({ ...f, maxPrice: Number(e.target.value) }))}
            className="mt-2 w-full"
          />
          <span className="text-cynophel-muted">≤ {filters.maxPrice}</span>
        </label>

        <label className="mt-4 block text-sm">
          <span className="font-medium">{t('flights.filterStops')}</span>
          <select
            className="mt-1 w-full rounded-lg border px-2 py-2"
            value={filters.maxStops ?? ''}
            onChange={(e) =>
              setFilters((f) => ({
                ...f,
                maxStops: e.target.value === '' ? null : Number(e.target.value),
              }))
            }
          >
            <option value="">{t('flights.anyStops')}</option>
            <option value="0">{t('flights.directOnly')}</option>
            <option value="1">{t('flights.oneStopMax')}</option>
          </select>
        </label>

        <label className="mt-4 block text-sm">
          <span className="font-medium">{t('flights.filterAirline')}</span>
          <select
            className="mt-1 w-full rounded-lg border px-2 py-2"
            value={filters.airline}
            onChange={(e) => setFilters((f) => ({ ...f, airline: e.target.value }))}
          >
            <option value="">{t('flights.anyAirline')}</option>
            {airlines.map((airline) => (
              <option key={airline} value={airline}>
                {airline}
              </option>
            ))}
          </select>
        </label>

        <label className="mt-4 block text-sm">
          <span className="font-medium">{t('flights.filterDepart')}</span>
          <div className="mt-2 grid grid-cols-2 gap-2">
            <select
              className="rounded-lg border px-2 py-2"
              value={filters.departAfter}
              onChange={(e) => setFilters((f) => ({ ...f, departAfter: Number(e.target.value) }))}
            >
              {Array.from({ length: 24 }, (_, h) => (
                <option key={h} value={h}>
                  {String(h).padStart(2, '0')}:00
                </option>
              ))}
            </select>
            <select
              className="rounded-lg border px-2 py-2"
              value={filters.departBefore}
              onChange={(e) => setFilters((f) => ({ ...f, departBefore: Number(e.target.value) }))}
            >
              {Array.from({ length: 24 }, (_, h) => (
                <option key={h} value={h}>
                  {String(h).padStart(2, '0')}:00
                </option>
              ))}
            </select>
          </div>
        </label>
      </aside>

      <div className="space-y-4">
        <p className="text-sm text-cynophel-muted">
          {t('flights.resultsCount', { count: filtered.length })}
        </p>
        {filtered.length === 0 ? (
          <p className="text-sm text-cynophel-muted">{t('flights.noResults')}</p>
        ) : (
          filtered.map((offer) => <FlightOfferCard key={offer.id} offer={offer} />)
        )}
      </div>
    </div>
  )
}
