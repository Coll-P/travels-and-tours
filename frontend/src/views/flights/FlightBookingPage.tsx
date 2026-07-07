'use client'

import Link from 'next/link'
import { useTranslation } from 'react-i18next'
import { useQuery } from '@tanstack/react-query'
import { PageHeader } from '@/components/content/PageHeader'
import { LoadingState } from '@/components/content/LoadingState'
import { FlightBookingForm } from '@/components/flights/FlightBookingForm'
import { getFlightOffer } from '@/lib/flights'

export function FlightBookingPage({ offerId }: { offerId: string }) {
  const { t } = useTranslation()
  const query = useQuery({
    queryKey: ['flight-offer', offerId],
    queryFn: async () => {
      const res = await getFlightOffer(offerId)
      return res.offer
    },
  })

  return (
    <>
      <PageHeader title={t('flights.bookTitle')} subtitle={t('flights.bookSubtitle')} />
      <div className="mx-auto max-w-3xl px-4 py-10 sm:px-6 lg:px-8">
        <Link href={`/flights/offer/${offerId}`} className="text-sm font-semibold text-cynophel-green-dark hover:underline">
          ← {t('flights.backToOffer')}
        </Link>
        <div className="mt-6">
          {query.isLoading ? (
            <LoadingState />
          ) : query.error ? (
            <p className="text-sm text-red-600">{(query.error as Error).message}</p>
          ) : query.data ? (
            <FlightBookingForm offer={query.data} />
          ) : null}
        </div>
      </div>
    </>
  )
}
