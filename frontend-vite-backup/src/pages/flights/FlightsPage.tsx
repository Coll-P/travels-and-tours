import { useTranslation } from 'react-i18next'
import { useFlightRoutes } from '@/hooks/useContent'
import { ContentCard } from '@/components/content/ContentCard'
import { PageHeader } from '@/components/content/PageHeader'
import { LoadingState, EmptyState } from '@/components/content/LoadingState'

export function FlightsPage() {
  const { t } = useTranslation()
  const { data: routes, isLoading } = useFlightRoutes()

  return (
    <>
      <PageHeader title={t('nav.flights')} subtitle={t('features.flights.description')} />
      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        <div className="mb-8 rounded-2xl border border-cynophel-green/30 bg-cynophel-green/10 px-5 py-4 text-sm text-cynophel-navy">
          {t('flights.phaseNote')}
        </div>

        {isLoading ? (
          <LoadingState />
        ) : !routes?.length ? (
          <EmptyState message={t('common.noResults')} />
        ) : (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {routes.map((route) => (
              <ContentCard
                key={route.id}
                to="#"
                title={route.title}
                description={route.description}
                imageUrl={route.image_url}
                meta={`${route.origin} → ${route.destination}`}
                badge={route.airlines[0]}
              />
            ))}
          </div>
        )}
      </div>
    </>
  )
}
