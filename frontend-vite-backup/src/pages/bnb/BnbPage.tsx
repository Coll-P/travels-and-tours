import { useTranslation } from 'react-i18next'
import { useBnbListings } from '@/hooks/useContent'
import { ContentCard } from '@/components/content/ContentCard'
import { PageHeader } from '@/components/content/PageHeader'
import { LoadingState, EmptyState } from '@/components/content/LoadingState'
import { localizedText } from '@/lib/format'

export function BnbPage() {
  const { t, i18n } = useTranslation()
  const { data: listings, isLoading } = useBnbListings()

  return (
    <>
      <PageHeader title={t('nav.bnb')} subtitle={t('features.bnb.description')} />
      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        {isLoading ? (
          <LoadingState />
        ) : !listings?.length ? (
          <EmptyState message={t('common.noResults')} />
        ) : (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {listings.map((listing) => (
              <ContentCard
                key={listing.id}
                to={`/bnb/${listing.slug}`}
                title={localizedText(i18n.language, listing.title, listing.title_sw)}
                description={localizedText(i18n.language, listing.description, listing.description_sw)}
                imageUrl={listing.image_url}
                meta={listing.city}
                price={listing.price_per_night}
                badge={listing.featured ? t('common.featured') : undefined}
              />
            ))}
          </div>
        )}
      </div>
    </>
  )
}
