import { useTranslation } from 'react-i18next'
import { useEvents } from '@/hooks/useContent'
import { ContentCard } from '@/components/content/ContentCard'
import { PageHeader } from '@/components/content/PageHeader'
import { LoadingState, EmptyState } from '@/components/content/LoadingState'
import { localizedText, formatDateRange } from '@/lib/format'

export function EventsPage() {
  const { t, i18n } = useTranslation()
  const { data: events, isLoading } = useEvents()

  return (
    <>
      <PageHeader title={t('nav.events')} subtitle={t('features.events.description')} />
      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        {isLoading ? (
          <LoadingState />
        ) : !events?.length ? (
          <EmptyState message={t('common.noResults')} />
        ) : (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {events.map((event) => (
              <ContentCard
                key={event.id}
                to={`/events/${event.slug}`}
                title={localizedText(i18n.language, event.title, event.title_sw)}
                description={localizedText(i18n.language, event.description, event.description_sw)}
                imageUrl={event.image_url}
                meta={formatDateRange(event.start_date, event.end_date, i18n.language)}
                badge={event.featured ? t('common.featured') : event.category}
              />
            ))}
          </div>
        )}
      </div>
    </>
  )
}
