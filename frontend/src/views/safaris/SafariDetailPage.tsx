'use client'

import Link from 'next/link'
import { useState } from 'react'
import { useParams } from 'next/navigation'
import { useTranslation } from 'react-i18next'
import { useSafari } from '@/hooks/useContent'
import { TagList } from '@/components/content/DetailLayout'
import { LoadingState } from '@/components/content/LoadingState'
import { ImageCarousel } from '@/components/properties/ImageCarousel'
import { BookNowButton } from '@/components/properties/BookNowButton'
import { ItineraryTimeline } from '@/components/tours/ItineraryTimeline'
import { DifficultyBadge } from '@/components/safaris/DifficultyBadge'
import { SafariCustomiseForm } from '@/components/safaris/SafariCustomiseForm'
import { SafariMap } from '@/components/safaris/SafariMap'
import { localizedText } from '@/lib/format'
import { safariImages, safariItinerary, safariRouteStops } from '@/lib/safaris'

export function SafariDetailPage() {
  const { slug: slugParam } = useParams<{ slug: string }>()
  const slug = slugParam ?? ''
  const { t, i18n } = useTranslation()
  const { data: safari, isLoading } = useSafari(slug)
  const [customiseOpen, setCustomiseOpen] = useState(false)

  if (isLoading) return <LoadingState />

  if (!safari) {
    return (
      <div className="mx-auto max-w-lg px-4 py-16 text-center">
        <p>{t('common.notFound')}</p>
        <Link href="/safaris" className="mt-4 inline-block text-cynophel-green-dark hover:underline">
          {t('nav.safaris')}
        </Link>
      </div>
    )
  }

  const title = localizedText(i18n.language, safari.title, safari.title_sw)
  const description = localizedText(i18n.language, safari.description, safari.description_sw)
  const images = safariImages(safari)
  const itinerary = safariItinerary(safari)
  const routeStops = safariRouteStops(safari)
  const mapCenter =
    safari.map_center_lat != null && safari.map_center_lng != null
      ? { lat: safari.map_center_lat, lng: safari.map_center_lng }
      : undefined

  return (
    <>
      <article>
        <div className="mx-auto max-w-7xl px-4 pt-8 sm:px-6 lg:px-8">
          <Link href="/safaris" className="text-sm font-medium text-cynophel-green-dark hover:underline">
            ← {t('nav.safaris')}
          </Link>
          <h1 className="mt-4 text-3xl font-bold text-cynophel-navy sm:text-4xl">{title}</h1>
          <p className="mt-2 text-sm text-cynophel-muted">{safari.destination}</p>
        </div>

        <div className="mx-auto mt-6 max-w-7xl px-4 sm:px-6 lg:px-8">
          <ImageCarousel images={images} alt={title} />
        </div>

        <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
          <div className="grid gap-10 lg:grid-cols-3">
            <div className="lg:col-span-2 space-y-8">
              <p className="text-base leading-relaxed text-cynophel-muted">{description}</p>

              <section>
                <h2 className="text-lg font-semibold text-cynophel-navy">{t('safaris.itinerary')}</h2>
                <ItineraryTimeline stops={itinerary} />
              </section>

              {safari.highlights && safari.highlights.length > 0 ? (
                <TagList title={t('tours.highlights')} items={safari.highlights} />
              ) : null}

              {safari.packing_list && safari.packing_list.length > 0 ? (
                <TagList title={t('safaris.packingList')} items={safari.packing_list} />
              ) : null}

              <section>
                <h2 className="text-lg font-semibold text-cynophel-navy">{t('safaris.routeMap')}</h2>
                <p className="mt-1 text-sm text-cynophel-muted">{t('safaris.routeMapHint')}</p>
                <div className="mt-4">
                  <SafariMap
                    mode="route"
                    routeStops={routeStops}
                    center={mapCenter ? { lng: mapCenter.lng, lat: mapCenter.lat } : undefined}
                    zoom={8}
                    className="h-[min(40vh,360px)] w-full"
                  />
                </div>
              </section>
            </div>

            <aside className="h-fit space-y-6 rounded-2xl border border-cynophel-navy/10 bg-white p-6 shadow-sm">
              <p className="text-2xl font-bold text-cynophel-green-dark">{safari.price_display}</p>

              <DifficultyBadge difficulty={safari.difficulty} />

              <dl className="space-y-3">
                <div>
                  <dt className="text-xs font-semibold uppercase tracking-wide text-cynophel-muted">
                    {t('content.bestSeason')}
                  </dt>
                  <dd className="mt-0.5 text-sm font-medium text-cynophel-navy">{safari.best_season}</dd>
                </div>
                <div>
                  <dt className="text-xs font-semibold uppercase tracking-wide text-cynophel-muted">
                    {t('content.duration')}
                  </dt>
                  <dd className="mt-0.5 text-sm font-medium text-cynophel-navy">
                    {safari.duration_days} {t('content.days')}
                  </dd>
                </div>
                {safari.group_size ? (
                  <div>
                    <dt className="text-xs font-semibold uppercase tracking-wide text-cynophel-muted">
                      {t('content.groupSize')}
                    </dt>
                    <dd className="mt-0.5 text-sm font-medium text-cynophel-navy">{safari.group_size}</dd>
                  </div>
                ) : null}
              </dl>

              <div className="space-y-3 border-t border-cynophel-navy/10 pt-6">
                {safari.fixed_departure !== false ? (
                  <BookNowButton resourceType="safari" slug={safari.slug} />
                ) : null}
                <button
                  type="button"
                  onClick={() => setCustomiseOpen(true)}
                  className="w-full rounded-full border border-cynophel-navy/15 px-6 py-2.5 text-sm font-bold text-cynophel-navy transition hover:bg-cynophel-surface"
                >
                  {t('safaris.customise')}
                </button>
              </div>
            </aside>
          </div>
        </div>
      </article>

      {customiseOpen ? (
        <div
          className="fixed inset-0 z-50 flex items-end justify-center bg-cynophel-navy/60 p-0 sm:items-center sm:p-4"
          role="dialog"
          aria-modal="true"
          onClick={() => setCustomiseOpen(false)}
        >
          <div
            className="max-h-[92vh] w-full max-w-2xl overflow-y-auto rounded-t-3xl bg-white p-6 shadow-xl sm:rounded-3xl sm:p-8"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="mb-4 flex items-start justify-between gap-4">
              <div>
                <h2 className="text-xl font-bold text-cynophel-navy">{t('safaris.customiseTitle')}</h2>
                <p className="mt-1 text-sm text-cynophel-muted">{t('safaris.customiseBody')}</p>
              </div>
              <button
                type="button"
                onClick={() => setCustomiseOpen(false)}
                className="text-cynophel-muted hover:text-cynophel-navy"
                aria-label={t('common.close')}
              >
                ✕
              </button>
            </div>
            <SafariCustomiseForm
              safariId={safari.id}
              safariSlug={safari.slug}
              safariTitle={title}
              defaultDurationDays={safari.duration_days}
              onClose={() => setCustomiseOpen(false)}
            />
          </div>
        </div>
      ) : null}
    </>
  )
}
