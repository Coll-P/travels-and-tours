'use client'

import Link from 'next/link'
import { useTranslation } from 'react-i18next'
import { formatFlightTime, formatMoney, type FlightOfferDetail } from '@/lib/flights'
import { Button } from '@/components/ui/Button'

export function FlightOfferDetailView({ offer }: { offer: FlightOfferDetail }) {
  const { t } = useTranslation()

  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-cynophel-navy/10 bg-white p-6">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <p className="text-sm text-cynophel-muted">{offer.owner}</p>
            <h1 className="text-2xl font-bold text-cynophel-navy">
              {offer.slices[0]?.originCode} → {offer.slices[offer.slices.length - 1]?.destinationCode}
            </h1>
            <p className="mt-1 text-sm text-cynophel-muted">
              {t('flights.expires', { time: formatFlightTime(offer.expiresAt) })}
            </p>
          </div>
          <div className="text-right">
            <p className="text-3xl font-bold text-cynophel-navy">
              {formatMoney(offer.totalAmount, offer.totalCurrency)}
            </p>
            <p className="text-xs text-cynophel-muted">{t('flights.totalAllPassengers')}</p>
          </div>
        </div>

        <Link href={`/flights/book/${offer.id}`}>
          <Button className="mt-6">{t('flights.continueBooking')}</Button>
        </Link>
      </div>

      {offer.slices.map((slice, idx) => (
        <section key={idx} className="rounded-2xl border border-cynophel-navy/10 bg-white p-6">
          <h2 className="font-semibold text-cynophel-navy">
            {idx === 0 ? t('flights.outbound') : t('flights.inbound')} · {slice.originCode} → {slice.destinationCode}
          </h2>
          <p className="text-sm text-cynophel-muted">
            {slice.duration} · {slice.stops === 0 ? t('flights.direct') : t('flights.stops', { count: slice.stops })}
          </p>

          <div className="mt-4 space-y-4">
            {slice.segments.map((seg) => (
              <div key={seg.id} className="rounded-xl bg-slate-50 p-4">
                <p className="font-semibold text-cynophel-navy">
                  {seg.airline} {seg.flightNumber}
                  {seg.aircraft ? <span className="font-normal text-cynophel-muted"> · {seg.aircraft}</span> : null}
                </p>
                <div className="mt-2 grid gap-2 sm:grid-cols-2">
                  <div>
                    <p className="text-sm font-medium">{seg.originCode} · {seg.originName}</p>
                    <p className="text-sm text-cynophel-muted">{formatFlightTime(seg.departingAt)}</p>
                  </div>
                  <div>
                    <p className="text-sm font-medium">{seg.destinationCode} · {seg.destinationName}</p>
                    <p className="text-sm text-cynophel-muted">{formatFlightTime(seg.arrivingAt)}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </section>
      ))}

      {offer.baggage?.length ? (
        <section className="rounded-2xl border border-cynophel-navy/10 bg-white p-6">
          <h2 className="font-semibold text-cynophel-navy">{t('flights.baggage')}</h2>
          <ul className="mt-2 list-disc pl-5 text-sm text-cynophel-muted">
            {offer.baggage.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </section>
      ) : null}

      <section className="rounded-2xl border border-cynophel-navy/10 bg-white p-6">
        <h2 className="font-semibold text-cynophel-navy">{t('flights.fareConditions')}</h2>
        <ul className="mt-2 space-y-1 text-sm text-cynophel-muted">
          <li>{t('flights.changeAllowed')}: {offer.conditions?.changeAllowed ? 'Yes' : 'No'}</li>
          <li>{t('flights.refundAllowed')}: {offer.conditions?.refundAllowed ? 'Yes' : 'No'}</li>
        </ul>
      </section>
    </div>
  )
}
