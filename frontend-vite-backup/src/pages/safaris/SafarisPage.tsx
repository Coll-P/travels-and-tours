import { useTranslation } from 'react-i18next'
import { useSafaris } from '@/hooks/useContent'
import { ContentCard } from '@/components/content/ContentCard'
import { PageHeader } from '@/components/content/PageHeader'
import { LoadingState, EmptyState } from '@/components/content/LoadingState'
import { localizedText } from '@/lib/format'

export function SafarisPage() {
  const { t, i18n } = useTranslation()
  const { data: safaris, isLoading } = useSafaris()

  return (
    <>
      <PageHeader title={t('nav.safaris')} subtitle={t('features.safaris.description')} />
      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        {isLoading ? (
          <LoadingState />
        ) : !safaris?.length ? (
          <EmptyState message={t('common.noResults')} />
        ) : (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {safaris.map((safari) => (
              <ContentCard
                key={safari.id}
                to={`/safaris/${safari.slug}`}
                title={localizedText(i18n.language, safari.title, safari.title_sw)}
                description={localizedText(i18n.language, safari.description, safari.description_sw)}
                imageUrl={safari.image_url}
                meta={`${safari.duration_days} ${t('content.days')} · ${safari.destination}`}
                price={safari.price_display}
                badge={safari.featured ? t('common.featured') : safari.difficulty}
              />
            ))}
          </div>
        )}
      </div>
    </>
  )
}
