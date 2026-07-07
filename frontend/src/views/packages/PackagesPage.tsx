'use client'

import Link from 'next/link'
import { useTranslation } from 'react-i18next'
import { HubHero } from '@/components/layout/HubHero'
import { usePackages } from '@/hooks/useContent'
import { PACKAGE_CATEGORIES, filterPackagesByCategory } from '@/lib/packages'

export function PackagesPage() {
  const { t } = useTranslation()
  const { data: packages } = usePackages()

  return (
    <>
      <HubHero
        title={t('packages.heroTitle')}
        subtitle={t('packages.heroSubtitle')}
        imageUrl="https://images.unsplash.com/photo-1516026672322-bc52d61a55d5?w=1400&q=80"
      >
        <div className="inline-flex items-center gap-2 rounded-full bg-cynophel-green px-4 py-2 text-sm font-bold text-cynophel-navy">
          {t('packages.heroBadge')}
        </div>
      </HubHero>

      <section className="mx-auto max-w-7xl px-4 py-10 sm:px-6 sm:py-14 lg:px-8">
        <div className="mb-8 text-center">
          <h2 className="text-2xl font-bold text-cynophel-navy sm:text-3xl">
            {t('packages.categoriesTitle')}
          </h2>
          <p className="mx-auto mt-2 max-w-2xl text-sm text-cynophel-muted sm:text-base">
            {t('packages.categoriesSubtitle')}
          </p>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {PACKAGE_CATEGORIES.map((category) => {
            const count = packages
              ? filterPackagesByCategory(packages, category.key).length
              : 0
            return (
              <Link
                key={category.key}
                href={`/packages/category/${category.key}`}
                className="group relative flex aspect-[4/5] flex-col justify-end overflow-hidden rounded-3xl border border-cynophel-navy/8 shadow-sm transition duration-300 hover:-translate-y-1 hover:shadow-lg"
              >
                <img
                  src={category.image}
                  alt=""
                  className="absolute inset-0 h-full w-full object-cover transition duration-500 group-hover:scale-105"
                  loading="lazy"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-cynophel-navy via-cynophel-navy/40 to-transparent" />
                <div className="relative p-5">
                  <h3 className="text-lg font-bold text-white">
                    {t(`packages.categories.${category.key}.title`)}
                  </h3>
                  <p className="mt-1 text-sm text-white/80">
                    {t(`packages.categories.${category.key}.tagline`)}
                  </p>
                  <p className="mt-3 inline-flex items-center gap-1 text-sm font-bold text-cynophel-green">
                    {count > 0
                      ? t('packages.viewCount', { count })
                      : t('packages.viewCategory')}
                    <span aria-hidden>→</span>
                  </p>
                </div>
              </Link>
            )
          })}
        </div>
      </section>
    </>
  )
}
