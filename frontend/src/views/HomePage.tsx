'use client'

import Link from 'next/link'
import { useTranslation } from 'react-i18next'
import { HOME_CATEGORIES } from '@/lib/constants'
import { useEvents } from '@/hooks/useContent'
import { ContentCard } from '@/components/content/ContentCard'
import { CategoryTile } from '@/components/layout/CategoryTile'
import { SectionShell } from '@/components/layout/SectionShell'
import { localizedText, formatDateRange } from '@/lib/format'
import { Button } from '@/components/ui/Button'
import { GlobalSearch } from '@/components/search/GlobalSearch'
import { upcomingThisWeek } from '@/lib/events'

export function HomePage() {
  const { t, i18n } = useTranslation()
  const { data: events } = useEvents()
  const featuredEvents = events?.filter((e) => e.featured).slice(0, 3) ?? []
  const thisWeek = upcomingThisWeek(events ?? []).slice(0, 3)

  return (
    <div>
      {/* Hero */}
      <section className="relative min-h-[88vh] overflow-hidden bg-cynophel-navy text-white">
        <img
          src="https://images.unsplash.com/photo-1559827260-dc66d52bef19?w=1600&q=80"
          alt=""
          className="absolute inset-0 h-full w-full object-cover opacity-30"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-cynophel-navy/40 via-cynophel-navy/85 to-cynophel-navy" />
        <div className="grain absolute inset-0 opacity-25" />
        <div className="relative mx-auto flex min-h-[88vh] max-w-7xl flex-col justify-center px-4 py-20 sm:px-6 lg:px-8">
          <p className="text-sm font-bold uppercase tracking-[0.2em] text-cynophel-green">
            {t('brand.tagline')}
          </p>
          <h1 className="mt-5 max-w-4xl text-4xl font-semibold leading-[1.1] tracking-tight sm:text-5xl lg:text-6xl text-balance">
            {t('home.heroTitle')}
          </h1>
          <p className="mt-6 max-w-2xl text-lg leading-relaxed text-white/85">
            {t('home.heroSubtitle')}
          </p>
          <GlobalSearch />
          <div className="mt-8 flex flex-wrap gap-3">
            <Link href="/experiences">
              <Button className="px-6 py-3 text-base">{t('home.ctaExplore')}</Button>
            </Link>
            <Link href="/stays">
              <Button variant="outline" className="border-white/40 px-6 py-3 text-base text-white hover:bg-white hover:text-cynophel-navy">
                {t('home.ctaStays')}
              </Button>
            </Link>
          </div>
          <ul className="mt-12 flex flex-wrap gap-3">
            {[t('home.pill1'), t('home.pill2'), t('home.pill3')].map((pill) => (
              <li
                key={pill}
                className="rounded-full border border-white/15 bg-white/8 px-4 py-1.5 text-xs font-medium text-white/90 backdrop-blur-sm"
              >
                {pill}
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* Three pillars */}
      <SectionShell title={t('home.categoriesTitle')} subtitle={t('home.categoriesSubtitle')}>
        <div className="grid gap-5 lg:grid-cols-3">
          {HOME_CATEGORIES.map((cat) => (
            <CategoryTile
              key={cat.key}
              href={cat.path}
              title={t(`nav.groups.${cat.key}`)}
              description={t(`hubs.${cat.key}.subtitle`)}
              imageUrl={cat.image}
              accentClass={cat.accent}
            />
          ))}
        </div>
      </SectionShell>

      {/* What's on this week */}
      {thisWeek.length > 0 ? (
        <SectionShell
          title={t('home.thisWeekTitle')}
          subtitle={t('home.thisWeekSubtitle')}
          actionLabel={t('common.viewAll')}
          actionTo="/events"
        >
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {thisWeek.map((event) => (
              <ContentCard
                key={event.id}
                href={`/events/${event.slug}`}
                title={localizedText(i18n.language, event.title, event.title_sw)}
                description={localizedText(i18n.language, event.description, event.description_sw)}
                imageUrl={event.image_url}
                meta={`${formatDateRange(event.start_date, event.end_date, i18n.language)} · ${event.location}`}
                badge={t(`events.categories.${event.category}`, { defaultValue: event.category })}
              />
            ))}
          </div>
        </SectionShell>
      ) : null}

      {/* Featured events */}
      {featuredEvents.length > 0 ? (
        <SectionShell
          title={t('home.featuredEvents')}
          subtitle={t('home.featuredEventsSubtitle')}
          actionLabel={t('common.viewAll')}
          actionTo="/events"
          className="bg-cynophel-surface/80"
        >
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {featuredEvents.map((event) => (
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
      ) : null}

      {/* More to explore teaser */}
      <section className="relative overflow-hidden py-16 sm:py-20">
        <div className="absolute inset-0 bg-gradient-to-br from-cynophel-green/15 via-cynophel-cream to-cynophel-surface" />
        <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="rounded-3xl border border-cynophel-navy/8 bg-white/80 p-8 shadow-sm backdrop-blur sm:p-12 lg:flex lg:items-center lg:justify-between lg:gap-12">
            <div className="max-w-xl">
              <p className="text-xs font-bold uppercase tracking-widest text-cynophel-green-dark">
                {t('nav.groups.explore')}
              </p>
              <h2 className="mt-3 text-3xl font-semibold text-cynophel-navy sm:text-4xl">
                {t('hubs.explore.teaserTitle')}
              </h2>
              <p className="mt-4 text-base leading-relaxed text-cynophel-muted">
                {t('hubs.explore.teaserBody')}
              </p>
            </div>
            <Link href="/explore" className="mt-8 shrink-0 lg:mt-0">
              <Button variant="secondary" className="px-8 py-3 text-base">
                {t('hubs.explore.cta')} →
              </Button>
            </Link>
          </div>
        </div>
      </section>
    </div>
  )
}
