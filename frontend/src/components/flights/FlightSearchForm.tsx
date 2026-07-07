'use client'

import { useRouter } from 'next/navigation'
import { useEffect, useMemo, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { POPULAR_AIRPORTS, type FlightCabinClass } from '@/lib/flights'
import { captureEvent } from '@/lib/posthog'
import { Button } from '@/components/ui/Button'

const fieldClass =
  'w-full rounded-2xl border border-cynophel-navy/12 bg-white px-4 py-3 text-sm text-cynophel-navy shadow-sm outline-none transition focus:border-cynophel-green focus:ring-2 focus:ring-cynophel-green/20'

type TripType = 'oneway' | 'return'

export interface FlightSearchPrefill {
  origin?: string
  destination?: string
  tripType?: TripType
}

export function FlightSearchForm({
  compact = false,
  prefill,
}: {
  compact?: boolean
  prefill?: FlightSearchPrefill
}) {
  const { t } = useTranslation()
  const router = useRouter()

  const [tripType, setTripType] = useState<TripType | null>(prefill?.tripType ?? null)
  const [origin, setOrigin] = useState(prefill?.origin ?? '')
  const [destination, setDestination] = useState(prefill?.destination ?? '')
  const [departureDate, setDepartureDate] = useState('')
  const [returnDate, setReturnDate] = useState('')
  const [adults, setAdults] = useState(1)
  const [children, setChildren] = useState(0)
  const [infants, setInfants] = useState(0)
  const [cabinClass, setCabinClass] = useState<FlightCabinClass>('economy')
  const [showTravelers, setShowTravelers] = useState(false)
  const [errors, setErrors] = useState<Record<string, string>>({})

  const minDate = new Date().toISOString().slice(0, 10)

  useEffect(() => {
    if (!prefill) return
    if (prefill.tripType) setTripType(prefill.tripType)
    if (prefill.origin) setOrigin(prefill.origin)
    if (prefill.destination) setDestination(prefill.destination)
  }, [prefill])

  const cabinLabel = useMemo(() => {
    switch (cabinClass) {
      case 'premium_economy':
        return t('flights.cabinPremium')
      case 'business':
        return t('flights.cabinBusiness')
      case 'first':
        return t('flights.cabinFirst')
      default:
        return t('flights.cabinEconomy')
    }
  }, [cabinClass, t])

  const routeReady = origin.trim().length >= 3 && destination.trim().length >= 3
  const showDates = tripType !== null && routeReady

  const travelerSummary = useMemo(() => {
    const parts: string[] = []
    parts.push(`${adults} ${adults === 1 ? t('flights.adultSingular') : t('flights.adults')}`)
    if (children > 0) parts.push(`${children} ${t('flights.children')}`)
    if (infants > 0) parts.push(`${infants} ${t('flights.infants')}`)
    return parts.join(' · ')
  }, [adults, children, infants, t])

  function swapAirports() {
    setOrigin(destination)
    setDestination(origin)
  }

  function selectTripType(type: TripType) {
    setTripType(type)
    if (type === 'oneway') setReturnDate('')
    setErrors((e) => ({ ...e, tripType: '', returnDate: '' }))
  }

  function validate(): boolean {
    const next: Record<string, string> = {}

    if (!tripType) next.tripType = t('flights.errorTripType')
    if (!origin.trim() || origin.trim().length < 3) next.origin = t('flights.errorOrigin')
    if (!destination.trim() || destination.trim().length < 3) next.destination = t('flights.errorDestination')
    if (origin.trim().toUpperCase() === destination.trim().toUpperCase()) {
      next.destination = t('flights.errorSameAirport')
    }

    if (tripType && routeReady) {
      if (!departureDate) next.departureDate = t('flights.errorDepart')
      if (tripType === 'return' && !returnDate) next.returnDate = t('flights.errorReturn')
      if (tripType === 'return' && returnDate && departureDate && returnDate < departureDate) {
        next.returnDate = t('flights.errorReturnBeforeDepart')
      }
    } else if (tripType) {
      if (!departureDate) next.departureDate = t('flights.errorDepart')
    }

    if (infants > adults) next.infants = t('flights.errorInfants')

    setErrors(next)
    return Object.keys(next).length === 0
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!validate() || !tripType) return

    const passengers = [
      ...Array.from({ length: adults }, () => ({ type: 'adult' as const })),
      ...Array.from({ length: children }, () => ({ type: 'child' as const, age: 10 })),
      ...Array.from({ length: infants }, () => ({ type: 'infant_without_seat' as const, age: 1 })),
    ]

    const params = new URLSearchParams({
      origin: origin.toUpperCase().trim(),
      destination: destination.toUpperCase().trim(),
      departureDate,
      cabinClass,
      tripType,
      passengers: JSON.stringify(passengers),
    })
    if (tripType === 'return' && returnDate) params.set('returnDate', returnDate)
    captureEvent('flight_search', {
      origin: origin.toUpperCase().trim(),
      destination: destination.toUpperCase().trim(),
      trip_type: tripType,
      cabin_class: cabinClass,
      passengers: adults + children + infants,
    })
    router.push(`/flights/search?${params.toString()}`)
  }

  return (
    <form
      onSubmit={handleSubmit}
      className={`overflow-hidden rounded-3xl border border-cynophel-navy/10 bg-gradient-to-br from-white via-white to-cynophel-green/5 shadow-lg ${compact ? 'p-5' : 'p-6 lg:p-8'}`}
    >
      {/* Step 1 — Trip type */}
      <div>
        <p className="text-xs font-bold uppercase tracking-widest text-cynophel-muted">
          {t('flights.step1')}
        </p>
        <div className="mt-3 grid gap-3 sm:grid-cols-2">
          {(['oneway', 'return'] as const).map((type) => {
            const active = tripType === type
            return (
              <button
                key={type}
                type="button"
                onClick={() => selectTripType(type)}
                className={`flex items-center gap-3 rounded-2xl border-2 px-4 py-4 text-left transition ${
                  active
                    ? 'border-cynophel-green bg-cynophel-green/15 shadow-sm'
                    : 'border-cynophel-navy/10 bg-white hover:border-cynophel-green/40'
                }`}
              >
                <span className="text-2xl">{type === 'oneway' ? '✈️' : '🔄'}</span>
                <span>
                  <span className="block font-semibold text-cynophel-navy">{t(`flights.tripType.${type}`)}</span>
                  <span className="block text-xs text-cynophel-muted">{t(`flights.tripTypeHint.${type}`)}</span>
                </span>
              </button>
            )
          })}
        </div>
        {errors.tripType ? <p className="mt-2 text-xs text-red-600">{errors.tripType}</p> : null}
      </div>

      {/* Step 2 — Route */}
      <div className={`mt-8 transition-opacity ${tripType ? 'opacity-100' : 'pointer-events-none opacity-40'}`}>
        <p className="text-xs font-bold uppercase tracking-widest text-cynophel-muted">
          {t('flights.step2')}
        </p>
        <div className="mt-3 grid gap-3 md:grid-cols-[1fr_auto_1fr] md:items-end">
          <label className="block">
            <span className="mb-1.5 block text-sm font-semibold text-cynophel-navy">{t('flights.from')}</span>
            <input
              list="airport-codes"
              className={`${fieldClass} ${errors.origin ? 'border-red-400' : ''}`}
              placeholder="e.g. DAR"
              value={origin}
              onChange={(e) => {
                setOrigin(e.target.value.toUpperCase())
                setErrors((err) => ({ ...err, origin: '' }))
              }}
              disabled={!tripType}
              maxLength={3}
            />
            {errors.origin ? <p className="mt-1 text-xs text-red-600">{errors.origin}</p> : null}
          </label>

          <button
            type="button"
            onClick={swapAirports}
            disabled={!tripType}
            className="mx-auto flex h-11 w-11 items-center justify-center rounded-full border border-cynophel-navy/15 bg-white text-lg shadow-sm transition hover:bg-cynophel-green/10 disabled:opacity-40"
            title={t('flights.swap')}
          >
            ⇄
          </button>

          <label className="block">
            <span className="mb-1.5 block text-sm font-semibold text-cynophel-navy">{t('flights.to')}</span>
            <input
              list="airport-codes"
              className={`${fieldClass} ${errors.destination ? 'border-red-400' : ''}`}
              placeholder="e.g. ZNZ"
              value={destination}
              onChange={(e) => {
                setDestination(e.target.value.toUpperCase())
                setErrors((err) => ({ ...err, destination: '' }))
              }}
              disabled={!tripType}
              maxLength={3}
            />
            {errors.destination ? <p className="mt-1 text-xs text-red-600">{errors.destination}</p> : null}
          </label>
        </div>

        <div className="mt-3 flex flex-wrap gap-2">
          {POPULAR_AIRPORTS.slice(0, 6).map((a) => (
            <button
              key={a.code}
              type="button"
              disabled={!tripType}
              onClick={() => {
                if (!origin) setOrigin(a.code)
                else if (!destination) setDestination(a.code)
                else setDestination(a.code)
              }}
              className="rounded-full bg-cynophel-navy/5 px-3 py-1 text-xs font-medium text-cynophel-navy transition hover:bg-cynophel-green/20 disabled:opacity-40"
            >
              {a.code}
            </button>
          ))}
        </div>
      </div>

      <datalist id="airport-codes">
        {POPULAR_AIRPORTS.map((a) => (
          <option key={a.code} value={a.code}>
            {a.label}
          </option>
        ))}
      </datalist>

      {/* Step 3 — Dates (only after trip type + route) */}
      {showDates ? (
        <div className="mt-8 transition-all duration-300">
          <p className="text-xs font-bold uppercase tracking-widest text-cynophel-muted">
            {t('flights.step3')}
          </p>
          <div className={`mt-3 grid gap-3 ${tripType === 'return' ? 'sm:grid-cols-2' : 'max-w-sm'}`}>
            <label className="block">
              <span className="mb-1.5 block text-sm font-semibold text-cynophel-navy">
                {t('flights.depart')} <span className="text-red-500">*</span>
              </span>
              <input
                type="date"
                className={`${fieldClass} ${errors.departureDate ? 'border-red-400' : ''}`}
                min={minDate}
                value={departureDate}
                onChange={(e) => {
                  setDepartureDate(e.target.value)
                  setErrors((err) => ({ ...err, departureDate: '' }))
                }}
                required
              />
              {errors.departureDate ? <p className="mt-1 text-xs text-red-600">{errors.departureDate}</p> : null}
            </label>

            {tripType === 'return' ? (
              <label className="block">
                <span className="mb-1.5 block text-sm font-semibold text-cynophel-navy">
                  {t('flights.return')} <span className="text-red-500">*</span>
                </span>
                <input
                  type="date"
                  className={`${fieldClass} ${errors.returnDate ? 'border-red-400' : ''}`}
                  min={departureDate || minDate}
                  value={returnDate}
                  onChange={(e) => {
                    setReturnDate(e.target.value)
                    setErrors((err) => ({ ...err, returnDate: '' }))
                  }}
                  required
                />
                {errors.returnDate ? <p className="mt-1 text-xs text-red-600">{errors.returnDate}</p> : null}
              </label>
            ) : null}
          </div>
        </div>
      ) : tripType && !routeReady ? (
        <p className="mt-6 rounded-2xl bg-amber-50 px-4 py-3 text-sm text-amber-900">
          {t('flights.enterRouteForDates')}
        </p>
      ) : null}

      {/* Step 4 — Travelers & cabin */}
      {showDates && departureDate && (tripType === 'oneway' || returnDate) ? (
        <div className="mt-8">
          <p className="text-xs font-bold uppercase tracking-widest text-cynophel-muted">
            {t('flights.step4')}
          </p>
          <button
            type="button"
            onClick={() => setShowTravelers((v) => !v)}
            className="mt-3 flex w-full items-center justify-between rounded-2xl border border-cynophel-navy/12 bg-white px-4 py-3 text-left shadow-sm"
          >
            <span>
              <span className="block text-sm font-semibold text-cynophel-navy">{travelerSummary}</span>
              <span className="block text-xs text-cynophel-muted">{cabinLabel}</span>
            </span>
            <span className="text-cynophel-muted">{showTravelers ? '▲' : '▼'}</span>
          </button>

          {showTravelers ? (
            <div className="mt-3 grid gap-3 rounded-2xl border border-cynophel-navy/10 bg-white p-4 sm:grid-cols-2">
              <label className="text-sm">
                <span className="mb-1 block font-medium">{t('flights.adults')}</span>
                <input type="number" className={fieldClass} min={1} max={9} value={adults} onChange={(e) => setAdults(Number(e.target.value))} />
              </label>
              <label className="text-sm">
                <span className="mb-1 block font-medium">{t('flights.children')}</span>
                <input type="number" className={fieldClass} min={0} max={8} value={children} onChange={(e) => setChildren(Number(e.target.value))} />
              </label>
              <label className="text-sm">
                <span className="mb-1 block font-medium">{t('flights.infants')}</span>
                <input type="number" className={fieldClass} min={0} max={adults} value={infants} onChange={(e) => setInfants(Number(e.target.value))} />
                {errors.infants ? <p className="mt-1 text-xs text-red-600">{errors.infants}</p> : null}
              </label>
              <label className="text-sm">
                <span className="mb-1 block font-medium">{t('flights.cabin')}</span>
                <select
                  className={fieldClass}
                  value={cabinClass}
                  onChange={(e) => setCabinClass(e.target.value as FlightCabinClass)}
                >
                  <option value="economy">{t('flights.cabinEconomy')}</option>
                  <option value="premium_economy">{t('flights.cabinPremium')}</option>
                  <option value="business">{t('flights.cabinBusiness')}</option>
                  <option value="first">{t('flights.cabinFirst')}</option>
                </select>
              </label>
            </div>
          ) : null}
        </div>
      ) : null}

      <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-xs text-cynophel-muted">{t('flights.duffelSupports')}</p>
        <Button
          type="submit"
          className="w-full sm:w-auto"
          disabled={!tripType || !showDates || !departureDate || (tripType === 'return' && !returnDate)}
        >
          {t('flights.search')}
        </Button>
      </div>
    </form>
  )
}
