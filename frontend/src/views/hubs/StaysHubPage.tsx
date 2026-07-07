'use client'

import Link from 'next/link'
import { useTranslation } from 'react-i18next'
import { HubHero } from '@/components/layout/HubHero'
import { SectionShell } from '@/components/layout/SectionShell'
import { ContentCard } from '@/components/content/ContentCard'
import { useBnbListings } from '@/hooks/useContent'
import { localizedText } from '@/lib/format'

export function StaysHubPage() {
  const { t, i18n } = useTranslation()
  const { data: listings } = useBnbListings()
  const preview = listings?.slice(0, 4) ?? []

  return (
    <>
      <HubHero
        title={t('hubs.stays.title')}
        subtitle={t('hubs.stays.subtitle')}
        imageUrl="https://images.unsplash.com/photo-1566073771259-6a8506099945?w=1400&q=80"
      >
        <div className="flex flex-wrap gap-3">
          <Link
            href="/stays/bnb"
            className="inline-flex rounded-full bg-cynophel-green px-5 py-2.5 text-sm font-bold text-cynophel-navy"
          >
            {t('nav.bnb')}
          </Link>
          <Link
            href="/stays/hotels"
            className="inline-flex rounded-full border border-white/30 px-5 py-2.5 text-sm font-semibold backdrop-blur"
          >
            {t('nav.hotels')}
          </Link>
        </div>
      </HubHero>

      <SectionShell
        title={t('hubs.stays.featuredTitle')}
        subtitle={t('hubs.stays.featuredSubtitle')}
        actionLabel={t('common.viewAll')}
        actionTo="/stays/bnb"
      >
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {preview.map((listing) => (
            <ContentCard
              key={listing.id}
              href={`/stays/bnb/${listing.slug}`}
              title={localizedText(i18n.language, listing.title, listing.title_sw)}
              description={localizedText(i18n.language, listing.description, listing.description_sw)}
              imageUrl={listing.image_url}
              meta={listing.city}
              price={listing.price_per_night}
            />
          ))}
        </div>
      </SectionShell>
    </>
  )
}
