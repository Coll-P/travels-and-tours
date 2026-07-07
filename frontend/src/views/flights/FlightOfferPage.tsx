'use client'

import Link from 'next/link'
import { useTranslation } from 'react-i18next'
import { useQuery } from '@tanstack/react-query'
import { PageHeader } from '@/components/content/PageHeader'
import { LoadingState } from '@/components/content/LoadingState'
import { FlightOfferDetailView } from '@/components/flights/FlightOfferDetailView'
import { getFlightOffer } from '@/lib/flights'

export function FlightOfferPage({ offerId }: { offerId: string }) {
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
      <PageHeader title={t('flights.offerTitle')} subtitle={t('flights.offerSubtitle')} />
      <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6 lg:px-8">
        <Link href="/flights" className="text-sm font-semibold text-cynophel-green-dark hover:underline">
          ← {t('flights.backToSearch')}
        </Link>
        <div className="mt-6">
          {query.isLoading ? (
            <LoadingState />
          ) : query.error ? (
            <p className="text-sm text-red-600">{(query.error as Error).message}</p>
          ) : query.data ? (
            <FlightOfferDetailView offer={query.data} />
          ) : null}
        </div>
      </div>
    </>
  )
}
