'use client'

import Link from 'next/link'
import { useTranslation } from 'react-i18next'
import { HubHero } from '@/components/layout/HubHero'
import { PageFeedback } from '@/components/guide/PageFeedback'

const GUIDE_LINKS = [
  {
    key: 'esim',
    path: '/guide/esim',
    icon: '📱',
    image: 'https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?w=800&q=80',
  },
  {
    key: 'arrival',
    path: '/transport',
    icon: '✈️',
    image: 'https://images.unsplash.com/photo-1436491865332-7a61a109cc05?w=800&q=80',
  },
  {
    key: 'local',
    path: '/guide/getting-around',
    icon: '🚕',
    image: 'https://images.unsplash.com/photo-1611348524140-53c9bdf25724?w=800&q=80',
  },
] as const

export function NavigateTanzaniaPage() {
  const { t } = useTranslation()

  return (
    <>
      <HubHero
        title={t('guide.navigate.title')}
        subtitle={t('guide.navigate.subtitle')}
        imageUrl="https://images.unsplash.com/photo-1611348524140-53c9bdf25724?w=1400&q=80"
      />
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <p className="max-w-3xl text-lg leading-relaxed text-cynophel-muted">
          {t('guide.navigate.intro')}
        </p>

        <div className="mt-10 grid gap-6 md:grid-cols-3">
          {GUIDE_LINKS.map((item) => (
            <Link
              key={item.key}
              href={item.path}
              className="group overflow-hidden rounded-3xl border border-cynophel-navy/8 bg-white shadow-sm transition hover:-translate-y-1 hover:shadow-lg"
            >
              <div className="aspect-[16/10] overflow-hidden">
                <img
                  src={item.image}
                  alt=""
                  className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                />
              </div>
              <div className="p-6">
                <span className="text-2xl" aria-hidden>{item.icon}</span>
                <h2 className="mt-3 text-lg font-semibold text-cynophel-navy">
                  {t(`guide.navigate.cards.${item.key}.title`)}
                </h2>
                <p className="mt-2 text-sm text-cynophel-muted">
                  {t(`guide.navigate.cards.${item.key}.body`)}
                </p>
                <span className="mt-4 inline-block text-sm font-semibold text-cynophel-green-dark">
                  {t('common.explore')} →
                </span>
              </div>
            </Link>
          ))}
        </div>

        <PageFeedback pageId="guide-navigate" className="mt-12" />
      </div>
    </>
  )
}
