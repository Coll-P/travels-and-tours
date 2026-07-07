'use client'

import Link from 'next/link'
import { useTranslation } from 'react-i18next'
import { HubHero } from '@/components/layout/HubHero'
import { SEED_RESTAURANTS } from '@/data/addons'
import { Button } from '@/components/ui/Button'

export function RestaurantsPage() {
  const { t } = useTranslation()

  return (
    <>
      <HubHero
        title={t('restaurants.title')}
        subtitle={t('restaurants.subtitle')}
        imageUrl="https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?w=1400&q=80"
      />
      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        <div className="rounded-2xl border border-cynophel-green/25 bg-cynophel-green/10 px-5 py-4 text-sm text-cynophel-navy">
          {t('restaurants.phaseNote')}
        </div>

        <div className="mt-10 grid gap-6 sm:grid-cols-2">
          {SEED_RESTAURANTS.map((r) => (
            <article
              key={r.id}
              className="flex flex-col overflow-hidden rounded-3xl border border-cynophel-navy/8 bg-white shadow-sm"
            >
              <div className="aspect-[16/10] overflow-hidden">
                <img src={r.imageUrl} alt="" className="h-full w-full object-cover" />
              </div>
              <div className="flex flex-1 flex-col p-6">
                <div className="flex flex-wrap gap-2">
                  <span className="rounded-full bg-cynophel-surface px-2.5 py-0.5 text-xs font-bold text-cynophel-navy">
                    {r.cuisine}
                  </span>
                  <span className="rounded-full bg-cynophel-green/20 px-2.5 py-0.5 text-xs font-bold text-cynophel-navy">
                    {r.priceRange}
                  </span>
                </div>
                <h2 className="mt-3 text-xl font-semibold text-cynophel-navy">{r.name}</h2>
                <p className="mt-1 text-sm text-cynophel-muted">{r.location}</p>
                <p className="mt-3 flex-1 text-sm leading-relaxed text-cynophel-muted">{r.description}</p>
                <p className="mt-3 text-xs font-semibold uppercase tracking-wide text-cynophel-muted">
                  Lunch: {r.lunchHours}
                </p>
                <ul className="mt-3 flex flex-wrap gap-2">
                  {r.features.map((f) => (
                    <li
                      key={f}
                      className="rounded-full border border-cynophel-navy/10 px-2 py-0.5 text-xs text-cynophel-navy"
                    >
                      {f}
                    </li>
                  ))}
                </ul>
                <div className="mt-6 flex flex-wrap gap-3">
                  <Button disabled className="opacity-70">{t('restaurants.reserve')}</Button>
                  <Button variant="outline" disabled className="opacity-70">
                    {t('restaurants.orderOnline')}
                  </Button>
                </div>
              </div>
            </article>
          ))}
        </div>

        <p className="mt-10 text-center text-sm text-cynophel-muted">
          {t('restaurants.hostNote')}{' '}
          <Link href="/sign-up/host" className="font-semibold text-cynophel-green-dark hover:underline">
            {t('auth.hostSignUp')}
          </Link>
        </p>
      </div>
    </>
  )
}
