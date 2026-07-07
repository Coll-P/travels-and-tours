'use client'

import Link from 'next/link'
import { useTranslation } from 'react-i18next'
import { HubHero } from '@/components/layout/HubHero'
import { SectionShell } from '@/components/layout/SectionShell'
import { ContentCard } from '@/components/content/ContentCard'
import { useEvents, useSafaris, useTours } from '@/hooks/useContent'
import { localizedText } from '@/lib/format'

const QUICK_LINKS = [
  { key: 'tours', path: '/tours', icon: '🗺️' },
  { key: 'safaris', path: '/safaris', icon: '🦁' },
  { key: 'events', path: '/events', icon: '🎭' },
] as const

export function ExperiencesHubPage() {
  const { t, i18n } = useTranslation()
  const { data: tours } = useTours()
  const { data: safaris } = useSafaris()
  const { data: events } = useEvents()

  const previewTours = tours?.slice(0, 2) ?? []
  const previewSafaris = safaris?.slice(0, 2) ?? []
  const previewEvents = events?.slice(0, 2) ?? []

  return (
    <>
      <HubHero
        title={t('hubs.experiences.title')}
        subtitle={t('hubs.experiences.subtitle')}
        imageUrl="https://images.unsplash.com/photo-1516422366347-7bbf1d883e33?w=1400&q=80"
      >
        <div className="flex flex-wrap gap-3">
          {QUICK_LINKS.map(({ key, path, icon }) => (
            <Link
              key={key}
              href={path}
              className="inline-flex items-center gap-2 rounded-full border border-white/25 bg-white/10 px-4 py-2 text-sm font-semibold backdrop-blur transition hover:bg-white/20"
            >
              <span aria-hidden>{icon}</span>
              {t(`nav.${key}`)}
            </Link>
          ))}
        </div>
      </HubHero>

      <SectionShell
        title={t('nav.tours')}
        subtitle={t('features.tours.description')}
        actionLabel={t('common.viewAll')}
        actionTo="/tours"
      >
        <div className="grid gap-5 sm:grid-cols-2">
          {previewTours.map((tour) => (
            <ContentCard
              key={tour.id}
              href={`/tours/${tour.slug}`}
              title={localizedText(i18n.language, tour.title, tour.title_sw)}
              description={localizedText(i18n.language, tour.description, tour.description_sw)}
              imageUrl={tour.image_url}
              meta={tour.duration}
              price={tour.price_display}
            />
          ))}
        </div>
      </SectionShell>

      <SectionShell
        title={t('nav.safaris')}
        subtitle={t('features.safaris.description')}
        actionLabel={t('common.viewAll')}
        actionTo="/safaris"
        className="bg-cynophel-surface/60"
      >
        <div className="grid gap-5 sm:grid-cols-2">
          {previewSafaris.map((safari) => (
            <ContentCard
              key={safari.id}
              href={`/safaris/${safari.slug}`}
              title={localizedText(i18n.language, safari.title, safari.title_sw)}
              description={localizedText(i18n.language, safari.description, safari.description_sw)}
              imageUrl={safari.image_url}
              price={safari.price_display}
            />
          ))}
        </div>
      </SectionShell>

      <SectionShell
        title={t('nav.events')}
        subtitle={t('features.events.description')}
        actionLabel={t('common.viewAll')}
        actionTo="/events"
      >
        <div className="grid gap-5 sm:grid-cols-2">
          {previewEvents.map((event) => (
            <ContentCard
              key={event.id}
              href={`/events/${event.slug}`}
              title={localizedText(i18n.language, event.title, event.title_sw)}
              description={localizedText(i18n.language, event.description, event.description_sw)}
              imageUrl={event.image_url}
              meta={event.location}
              badge={event.category}
            />
          ))}
        </div>
      </SectionShell>
    </>
  )
}
