'use client'

import { useMemo } from 'react'
import { useSearchParams } from 'next/navigation'
import { useTranslation } from 'react-i18next'
import { useQuery } from '@tanstack/react-query'
import Link from 'next/link'
import { PageHeader } from '@/components/content/PageHeader'
import { FlightResultsList } from '@/components/flights/FlightResultsList'
import { FlightSearchForm } from '@/components/flights/FlightSearchForm'
import { searchFlights, type FlightSearchPassenger } from '@/lib/flights'

export function FlightSearchResultsPage() {
  const { t } = useTranslation()
  const params = useSearchParams()

  const searchInput = useMemo(() => {
    const passengersRaw = params.get('passengers')
    let passengers: FlightSearchPassenger[] = [{ type: 'adult' }]
    if (passengersRaw) {
      try {
        passengers = JSON.parse(passengersRaw) as FlightSearchPassenger[]
      } catch {
        passengers = [{ type: 'adult' }]
      }
    }

    return {
      origin: params.get('origin') ?? '',
      destination: params.get('destination') ?? '',
      departureDate: params.get('departureDate') ?? '',
      returnDate: params.get('returnDate') ?? undefined,
      passengers,
      cabinClass: (params.get('cabinClass') as 'economy' | undefined) ?? 'economy',
    }
  }, [params])

  const query = useQuery({
    queryKey: ['flight-search', searchInput],
    enabled: Boolean(searchInput.origin && searchInput.destination && searchInput.departureDate),
    queryFn: () => searchFlights(searchInput),
    retry: 1,
  })

  const title = `${searchInput.origin} → ${searchInput.destination}`

  return (
    <>
      <PageHeader title={t('flights.resultsTitle')} subtitle={title} />
      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        <Link href="/flights" className="text-sm font-semibold text-cynophel-green-dark hover:underline">
          ← {t('flights.modifySearch')}
        </Link>
        <div className="mt-6 rounded-3xl border border-cynophel-navy/8 bg-slate-50 p-4">
          <FlightSearchForm compact prefill={{
            origin: searchInput.origin,
            destination: searchInput.destination,
            tripType: searchInput.returnDate ? 'return' : 'oneway',
          }} />
        </div>
        <div className="mt-6">
          <FlightResultsList
            offers={query.data?.offers ?? []}
            isLoading={query.isLoading}
            error={query.error instanceof Error ? query.error.message : null}
            search={searchInput}
          />
        </div>
      </div>
    </>
  )
}
