'use client'

import Link from 'next/link'
import { useTranslation } from 'react-i18next'
import {
  formatFlightTime,
  formatMoney,
  type FlightOfferSummary,
} from '@/lib/flights'

export function FlightOfferCard({ offer }: { offer: FlightOfferSummary }) {
  const { t } = useTranslation()
  const outbound = offer.slices[0]
  const firstSeg = outbound?.segments[0]
  const lastSeg = outbound?.segments[outbound.segments.length - 1]

  return (
    <article className="rounded-2xl border border-cynophel-navy/10 bg-white p-5 shadow-sm transition hover:border-cynophel-green/40">
      <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2">
            {offer.ownerLogo ? (
              <img src={offer.ownerLogo} alt="" className="h-6 w-6 object-contain" />
            ) : null}
            <p className="font-semibold text-cynophel-navy">{offer.owner}</p>
            {offer.cabinClass ? (
              <span className="rounded-full bg-slate-100 px-2 py-0.5 text-xs text-cynophel-muted">{offer.cabinClass}</span>
            ) : null}
          </div>

          {firstSeg && lastSeg ? (
            <div className="mt-3 grid gap-2 sm:grid-cols-[1fr_auto_1fr] sm:items-center">
              <div>
                <p className="text-lg font-bold text-cynophel-navy">{firstSeg.originCode}</p>
                <p className="text-sm text-cynophel-muted">{formatFlightTime(firstSeg.departingAt)}</p>
              </div>
              <div className="text-center text-xs text-cynophel-muted">
                <p>{outbound.duration}</p>
                <p>
                  {outbound.stops === 0
                    ? t('flights.direct')
                    : t('flights.stops', { count: outbound.stops })}
                </p>
              </div>
              <div className="sm:text-right">
                <p className="text-lg font-bold text-cynophel-navy">{lastSeg.destinationCode}</p>
                <p className="text-sm text-cynophel-muted">{formatFlightTime(lastSeg.arrivingAt)}</p>
              </div>
            </div>
          ) : null}

          {offer.slices.length > 1 ? (
            <p className="mt-2 text-xs text-cynophel-muted">
              {t('flights.returnIncluded')} · {offer.slices[1].originCode} → {offer.slices[1].destinationCode}
            </p>
          ) : null}
        </div>

        <div className="flex shrink-0 flex-col items-start gap-2 lg:items-end">
          <p className="text-2xl font-bold text-cynophel-navy">
            {formatMoney(offer.totalAmount, offer.totalCurrency)}
          </p>
          <p className="text-xs text-cynophel-muted">{t('flights.totalAllPassengers')}</p>
          <Link
            href={`/flights/offer/${offer.id}`}
            className="inline-flex rounded-full bg-cynophel-green px-5 py-2 text-sm font-bold text-cynophel-navy hover:bg-cynophel-green/90"
          >
            {t('flights.select')}
          </Link>
        </div>
      </div>
    </article>
  )
}
