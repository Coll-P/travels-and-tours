'use client'

import Link from 'next/link'
import { useTranslation } from 'react-i18next'
import { useSafaris } from '@/hooks/useContent'
import { ContentCard } from '@/components/content/ContentCard'
import { LoadingState, EmptyState } from '@/components/content/LoadingState'
import { SafariMap } from '@/components/safaris/SafariMap'
import { SAFARI_DESTINATION_PINS } from '@/lib/safaris'
import { localizedText } from '@/lib/format'

export function SafarisPage() {
  const { t, i18n } = useTranslation()
  const { data: safaris, isLoading } = useSafaris()

  return (
    <div>
      <section className="relative bg-cynophel-navy text-white">
        <div className="absolute inset-0 bg-gradient-to-b from-cynophel-navy/20 via-cynophel-navy/60 to-cynophel-navy" />
        <div className="relative mx-auto max-w-7xl px-4 pb-10 pt-12 sm:px-6 lg:px-8">
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-cynophel-green">
            {t('nav.safaris')}
          </p>
          <h1 className="mt-3 max-w-2xl text-3xl font-semibold leading-tight sm:text-4xl lg:text-5xl">
            {t('safaris.heroTitle')}
          </h1>
          <p className="mt-4 max-w-xl text-base leading-relaxed text-white/85">
            {t('safaris.heroSubtitle')}
          </p>
        </div>
        <div className="relative mx-auto max-w-7xl px-4 pb-12 sm:px-6 lg:px-8">
          <SafariMap
            mode="destinations"
            destinationPins={SAFARI_DESTINATION_PINS}
            className="h-[min(52vh,420px)] w-full"
          />
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="mb-8">
          <h2 className="text-2xl font-bold text-cynophel-navy">{t('safaris.destinationsTitle')}</h2>
          <p className="mt-2 text-sm text-cynophel-muted">{t('safaris.destinationsSubtitle')}</p>
        </div>

        <div className="mb-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {SAFARI_DESTINATION_PINS.map((pin) => (
            <Link
              key={pin.key}
              href={`/safaris/${pin.slug}`}
              className="rounded-2xl border border-cynophel-navy/8 bg-white p-5 shadow-sm transition hover:-translate-y-0.5 hover:border-cynophel-green/40 hover:shadow-md"
            >
              <p className="text-xs font-bold uppercase tracking-widest text-cynophel-green-dark">
                📍 {pin.label}
              </p>
              <p className="mt-2 text-sm leading-relaxed text-cynophel-muted">{pin.tagline}</p>
            </Link>
          ))}
        </div>

        {isLoading ? (
          <LoadingState />
        ) : !safaris?.length ? (
          <EmptyState message={t('common.noResults')} />
        ) : (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {safaris.map((safari) => (
              <ContentCard
                key={safari.id}
                href={`/safaris/${safari.slug}`}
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
      </section>
    </div>
  )
}
