'use client'

import Link from 'next/link'
import { useTranslation } from 'react-i18next'
import { HubHero } from '@/components/layout/HubHero'
import { SectionShell } from '@/components/layout/SectionShell'
import { ContentCard } from '@/components/content/ContentCard'
import { useFlightRoutes } from '@/hooks/useContent'

export function TransportHubPage() {
  const { t } = useTranslation()
  const { data: routes } = useFlightRoutes()

  return (
    <>
      <HubHero
        title={t('hubs.transport.title')}
        subtitle={t('hubs.transport.subtitle')}
        imageUrl="https://images.unsplash.com/photo-1436491865332-7a61a109cc05?w=1400&q=80"
      >
        <Link
          href="/flights"
          className="inline-flex rounded-full bg-cynophel-green px-5 py-2.5 text-sm font-bold text-cynophel-navy transition hover:bg-cynophel-green-dark"
        >
          {t('nav.flights')} →
        </Link>
      </HubHero>

      <SectionShell title={t('hubs.transport.routesTitle')} subtitle={t('hubs.transport.routesSubtitle')}>
        <div className="mb-8 rounded-2xl border border-cynophel-green/25 bg-cynophel-green/10 px-5 py-4 text-sm text-cynophel-navy">
          {t('flights.phaseNote')}
        </div>
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {routes?.map((route) => (
            <ContentCard
              key={route.id}
              title={route.title}
              description={route.description}
              imageUrl={route.image_url}
              meta={`${route.origin} → ${route.destination}`}
              badge={route.airlines[0]}
            />
          ))}
        </div>
      </SectionShell>
    </>
  )
}
