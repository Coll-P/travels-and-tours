import { useTranslation } from 'react-i18next'
import { useTours } from '@/hooks/useContent'
import { ContentCard } from '@/components/content/ContentCard'
import { PageHeader } from '@/components/content/PageHeader'
import { LoadingState, EmptyState } from '@/components/content/LoadingState'
import { localizedText } from '@/lib/format'

export function ToursPage() {
  const { t, i18n } = useTranslation()
  const { data: tours, isLoading } = useTours()

  return (
    <>
      <PageHeader title={t('nav.tours')} subtitle={t('features.tours.description')} />
      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        {isLoading ? (
          <LoadingState />
        ) : !tours?.length ? (
          <EmptyState message={t('common.noResults')} />
        ) : (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {tours.map((tour) => (
              <ContentCard
                key={tour.id}
                to={`/tours/${tour.slug}`}
                title={localizedText(i18n.language, tour.title, tour.title_sw)}
                description={localizedText(i18n.language, tour.description, tour.description_sw)}
                imageUrl={tour.image_url}
                meta={`${tour.duration} · ${tour.location}`}
                price={tour.price_display}
                badge={tour.featured ? t('common.featured') : undefined}
              />
            ))}
          </div>
        )}
      </div>
    </>
  )
}
