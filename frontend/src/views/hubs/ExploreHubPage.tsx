'use client'

import Link from 'next/link'
import { useTranslation } from 'react-i18next'
import { HubHero } from '@/components/layout/HubHero'
import { SectionShell } from '@/components/layout/SectionShell'
import { ContentCard } from '@/components/content/ContentCard'
import { usePackages } from '@/hooks/useContent'
import { localizedText } from '@/lib/format'

const ADDON_TILES = [
  { key: 'popularPicks', path: '/popular-picks', image: 'https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=800&q=80' },
  { key: 'restaurants', path: '/restaurants', image: 'https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?w=800&q=80' },
  { key: 'navigate', path: '/guide', image: 'https://images.unsplash.com/photo-1611348524140-53c9bdf25724?w=800&q=80' },
  { key: 'cynocash', path: '/cynocash', image: 'https://images.unsplash.com/photo-1601597111158-2fceff292cdc?w=800&q=80' },
] as const

export function ExploreHubPage() {
  const { t, i18n } = useTranslation()
  const { data: packages } = usePackages()

  return (
    <>
      <HubHero
        title={t('hubs.explore.title')}
        subtitle={t('hubs.explore.subtitle')}
        imageUrl="https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=1400&q=80"
      />

      <SectionShell title={t('hubs.explore.addonsTitle')} subtitle={t('hubs.explore.addonsSubtitle')}>
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {ADDON_TILES.map((tile) => (
            <Link
              key={tile.key}
              href={tile.path}
              className="group overflow-hidden rounded-3xl border border-cynophel-navy/8 bg-white shadow-sm transition hover:-translate-y-1 hover:shadow-md"
            >
              <div className="aspect-[4/3] overflow-hidden">
                <img
                  src={tile.image}
                  alt=""
                  className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                />
              </div>
              <div className="p-5">
                <h3 className="font-semibold text-cynophel-navy">{t(`nav.${tile.key}`)}</h3>
                <p className="mt-1 text-sm text-cynophel-muted">{t(`addons.${tile.key}.short`)}</p>
              </div>
            </Link>
          ))}
        </div>
      </SectionShell>

      <SectionShell
        title={t('nav.packages')}
        subtitle={t('features.packages.description')}
        actionLabel={t('common.viewAll')}
        actionTo="/packages"
        className="bg-cynophel-surface/60"
      >
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {packages?.map((pkg) => (
            <ContentCard
              key={pkg.id}
              href={`/packages/${pkg.slug}`}
              title={localizedText(i18n.language, pkg.title, pkg.title_sw)}
              description={localizedText(i18n.language, pkg.description, pkg.description_sw)}
              imageUrl={pkg.image_url}
              meta={pkg.package_type}
              price={pkg.price_per_person}
            />
          ))}
        </div>
      </SectionShell>
    </>
  )
}
