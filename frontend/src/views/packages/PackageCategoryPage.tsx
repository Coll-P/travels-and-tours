'use client'

import Link from 'next/link'
import { useParams } from 'next/navigation'
import { useTranslation } from 'react-i18next'
import { usePackages } from '@/hooks/useContent'
import { ContentCard } from '@/components/content/ContentCard'
import { PageHeader } from '@/components/content/PageHeader'
import { LoadingState, EmptyState } from '@/components/content/LoadingState'
import { localizedText } from '@/lib/format'
import { filterPackagesByCategory, getCategory } from '@/lib/packages'

export function PackageCategoryPage() {
  const { type: typeParam } = useParams<{ type: string }>()
  const categoryKey = typeParam ?? ''
  const { t, i18n } = useTranslation()
  const { data: packages, isLoading } = usePackages()

  const category = getCategory(categoryKey)
  const filtered = packages ? filterPackagesByCategory(packages, categoryKey) : []

  if (!category) {
    return (
      <div className="mx-auto max-w-lg px-4 py-16 text-center">
        <p>{t('common.notFound')}</p>
        <Link href="/packages" className="mt-4 inline-block text-cynophel-green-dark hover:underline">
          {t('nav.packages')}
        </Link>
      </div>
    )
  }

  return (
    <>
      <PageHeader
        title={t(`packages.categories.${category.key}.title`)}
        subtitle={t(`packages.categories.${category.key}.tagline`)}
      />
      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 sm:py-10 lg:px-8">
        <Link
          href="/packages"
          className="mb-6 inline-block text-sm font-medium text-cynophel-green-dark hover:underline"
        >
          ← {t('packages.allCategories')}
        </Link>

        {isLoading ? (
          <LoadingState />
        ) : filtered.length === 0 ? (
          <EmptyState message={t('packages.noneInCategory')} />
        ) : (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {filtered.map((pkg) => (
              <ContentCard
                key={pkg.id}
                href={`/packages/${pkg.slug}`}
                title={localizedText(i18n.language, pkg.title, pkg.title_sw)}
                description={localizedText(i18n.language, pkg.description, pkg.description_sw)}
                imageUrl={pkg.image_url}
                meta={pkg.duration}
                price={pkg.price_per_person}
                badge={pkg.featured ? t('common.featured') : undefined}
              />
            ))}
          </div>
        )}
      </div>
    </>
  )
}
