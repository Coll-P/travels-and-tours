'use client'

import Link from 'next/link'
import { useTranslation } from 'react-i18next'
import { HubHero } from '@/components/layout/HubHero'
import { POPULAR_PICKS } from '@/data/addons'

export function PopularPicksPage() {
  const { t } = useTranslation()

  return (
    <>
      <HubHero
        title={t('popularPicks.title')}
        subtitle={t('popularPicks.subtitle')}
        imageUrl="https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=1400&q=80"
      />
      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {POPULAR_PICKS.map((pick, index) => (
            <Link
              key={pick.id}
              href={pick.path}
              className="group relative overflow-hidden rounded-3xl border border-cynophel-navy/8 bg-white shadow-sm transition hover:-translate-y-1 hover:shadow-lg"
            >
              <div className="aspect-[4/3] overflow-hidden">
                <img
                  src={pick.imageUrl}
                  alt=""
                  className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                />
              </div>
              <div className="p-6">
                <div className="flex items-center justify-between gap-2">
                  <span className="rounded-full bg-cynophel-green px-2.5 py-0.5 text-xs font-bold text-cynophel-navy">
                    {pick.tag}
                  </span>
                  <span className="text-xs font-bold text-cynophel-muted">#{index + 1}</span>
                </div>
                <h2 className="mt-3 text-lg font-semibold text-cynophel-navy">{pick.title}</h2>
                <p className="mt-2 text-sm text-cynophel-muted">{pick.description}</p>
                <span className="mt-4 inline-block text-sm font-semibold text-cynophel-green-dark">
                  {t('common.explore')} →
                </span>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </>
  )
}
