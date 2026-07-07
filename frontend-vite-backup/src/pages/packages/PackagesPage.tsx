import { useTranslation } from 'react-i18next'
import { usePackages } from '@/hooks/useContent'
import { ContentCard } from '@/components/content/ContentCard'
import { PageHeader } from '@/components/content/PageHeader'
import { LoadingState, EmptyState } from '@/components/content/LoadingState'
import { localizedText } from '@/lib/format'

export function PackagesPage() {
  const { t, i18n } = useTranslation()
  const { data: packages, isLoading } = usePackages()

  return (
    <>
      <PageHeader title={t('nav.packages')} subtitle={t('features.packages.description')} />
      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        {isLoading ? (
          <LoadingState />
        ) : !packages?.length ? (
          <EmptyState message={t('common.noResults')} />
        ) : (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {packages.map((pkg) => (
              <ContentCard
                key={pkg.id}
                to={`/packages/${pkg.slug}`}
                title={localizedText(i18n.language, pkg.title, pkg.title_sw)}
                description={localizedText(i18n.language, pkg.description, pkg.description_sw)}
                imageUrl={pkg.image_url}
                meta={`${pkg.duration} · ${pkg.package_type}`}
                price={pkg.price_per_person}
                badge={pkg.featured ? t('common.featured') : pkg.package_type}
              />
            ))}
          </div>
        )}
      </div>
    </>
  )
}
