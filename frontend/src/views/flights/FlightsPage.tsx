'use client'

import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { HubHero } from '@/components/layout/HubHero'
import { FlightSearchForm, type FlightSearchPrefill } from '@/components/flights/FlightSearchForm'
import { useFlightRoutes } from '@/hooks/useContent'

function parseAirportCode(value: string): string {
  const paren = value.match(/\(([A-Z]{3})\)/)
  if (paren) return paren[1]
  if (/^[A-Z]{3}$/.test(value.trim())) return value.trim()
  return value.slice(0, 3).toUpperCase()
}

export function FlightsPage() {
  const { t } = useTranslation()
  const { data: routes } = useFlightRoutes()
  const [prefill, setPrefill] = useState<FlightSearchPrefill | undefined>()

  return (
    <>
      <HubHero
        title={t('nav.flights')}
        subtitle={t('flights.heroSubtitle')}
        imageUrl="https://images.unsplash.com/photo-1436491865332-7a61a109cc05?w=1400&q=80"
      />

      <div className="relative mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
        <div className="-mt-16 mb-10">
          <FlightSearchForm
            key={`${prefill?.origin ?? ''}-${prefill?.destination ?? ''}-${prefill?.tripType ?? ''}`}
            prefill={prefill}
          />
        </div>
      </div>

      <div className="mx-auto max-w-7xl px-4 pb-12 sm:px-6 lg:px-8">
        <div className="mb-10 grid gap-4 sm:grid-cols-3">
          {[
            { icon: '🌍', title: t('flights.trustLive'), body: t('flights.trustLiveBody') },
            { icon: '🎫', title: t('flights.trustPnr'), body: t('flights.trustPnrBody') },
            { icon: '🪙', title: t('flights.trustCynocash'), body: t('flights.trustCynocashBody') },
          ].map((item) => (
            <div
              key={item.title}
              className="rounded-2xl border border-cynophel-navy/8 bg-white p-5 shadow-sm"
            >
              <span className="text-2xl">{item.icon}</span>
              <p className="mt-2 font-semibold text-cynophel-navy">{item.title}</p>
              <p className="mt-1 text-sm text-cynophel-muted">{item.body}</p>
            </div>
          ))}
        </div>

        {routes && routes.length > 0 ? (
          <section>
            <h2 className="text-lg font-semibold text-cynophel-navy">{t('flights.popularRoutes')}</h2>
            <p className="mt-1 text-sm text-cynophel-muted">{t('flights.popularRoutesClick')}</p>
            <div className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {routes.map((route) => {
                const from = parseAirportCode(route.origin)
                const to = parseAirportCode(route.destination)

                return (
                  <button
                    key={route.id}
                    type="button"
                    onClick={() =>
                      setPrefill({
                        origin: from,
                        destination: to,
                        tripType: 'return',
                      })
                    }
                    className="rounded-2xl border border-cynophel-navy/10 bg-gradient-to-br from-white to-slate-50 p-5 text-left shadow-sm transition hover:border-cynophel-green/40 hover:shadow-md"
                  >
                    <p className="text-lg font-bold text-cynophel-navy">
                      {route.origin} → {route.destination}
                    </p>
                    <p className="mt-1 line-clamp-2 text-sm text-cynophel-muted">{route.description}</p>
                    {route.airlines[0] ? (
                      <span className="mt-3 inline-block rounded-full bg-cynophel-green/15 px-2.5 py-0.5 text-xs font-semibold text-cynophel-green-dark">
                        {route.airlines[0]}
                      </span>
                    ) : null}
                  </button>
                )
              })}
            </div>
          </section>
        ) : null}

        <p className="mt-10 text-center text-xs text-cynophel-muted">{t('flights.poweredByDuffel')}</p>
      </div>
    </>
  )
}
