'use client'

import Link from 'next/link'
import { useParams } from 'next/navigation'
import { useTranslation } from 'react-i18next'
import { useTour } from '@/hooks/useContent'
import { LoadingState } from '@/components/content/LoadingState'
import { TagList } from '@/components/content/DetailLayout'
import { PropertyMap } from '@/components/properties/PropertyMap'
import { ItineraryTimeline } from '@/components/tours/ItineraryTimeline'
import { BookNowButton } from '@/components/properties/BookNowButton'
import { AddToTripButton } from '@/components/trip/AddToTripButton'
import { tourItinerary } from '@/lib/tours'
import { localizedText } from '@/lib/format'

export function TourDetailPage() {
  const { slug: slugParam } = useParams<{ slug: string }>()
  const slug = slugParam ?? ''
  const { t, i18n } = useTranslation()
  const { data: tour, isLoading } = useTour(slug)

  if (isLoading) return <LoadingState />

  if (!tour) {
    return (
      <div className="mx-auto max-w-lg px-4 py-16 text-center">
        <p>{t('common.notFound')}</p>
        <Link href="/tours" className="mt-4 inline-block text-cynophel-green-dark hover:underline">
          {t('nav.tours')}
        </Link>
      </div>
    )
  }

  const title = localizedText(i18n.language, tour.title, tour.title_sw)
  const description = localizedText(i18n.language, tour.description, tour.description_sw)
  const itinerary = tourItinerary(tour)

  return (
    <article>
      <div className="relative h-56 overflow-hidden bg-cynophel-navy sm:h-72 lg:h-96">
        {tour.image_url ? (
          <img src={tour.image_url} alt="" className="h-full w-full object-cover opacity-90" />
        ) : null}
        <div className="absolute inset-0 bg-gradient-to-t from-cynophel-navy via-cynophel-navy/40 to-transparent" />
        <div className="absolute bottom-0 left-0 right-0 mx-auto max-w-7xl px-4 pb-8 sm:px-6 lg:px-8">
          <Link href="/tours" className="text-sm font-medium text-cynophel-green hover:underline">
            ← {t('nav.tours')}
          </Link>
          <h1 className="mt-3 text-3xl font-bold text-white sm:text-4xl">{title}</h1>
        </div>
      </div>

      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        <div className="grid gap-10 lg:grid-cols-3">
          <div className="lg:col-span-2">
            <p className="text-base leading-relaxed text-cynophel-muted">{description}</p>

            <section className="mt-8">
              <h2 className="text-lg font-semibold text-cynophel-navy">{t('tours.itinerary')}</h2>
              <ItineraryTimeline stops={itinerary} />
            </section>

            <TagList title={t('content.inclusions')} items={tour.inclusions} />

            {tour.highlights && tour.highlights.length > 0 ? (
              <TagList title={t('tours.highlights')} items={tour.highlights} />
            ) : null}

            <section className="mt-8">
              <h2 className="text-lg font-semibold text-cynophel-navy">{t('content.meetingPoint')}</h2>
              <p className="mt-1 text-sm text-cynophel-muted">{tour.meeting_point}</p>
              <div className="mt-4">
                <PropertyMap
                  latitude={tour.latitude ?? null}
                  longitude={tour.longitude ?? null}
                  label={`${tour.meeting_point}, ${tour.location}`}
                />
              </div>
            </section>
          </div>

          <aside className="h-fit rounded-2xl border border-cynophel-navy/10 bg-white p-6 shadow-sm">
            <p className="text-2xl font-bold text-cynophel-green-dark">{tour.price_display}</p>
            <dl className="mt-4 space-y-3">
              <div>
                <dt className="text-xs font-semibold uppercase tracking-wide text-cynophel-muted">
                  {t('content.duration')}
                </dt>
                <dd className="mt-0.5 text-sm font-medium text-cynophel-navy">{tour.duration}</dd>
              </div>
              <div>
                <dt className="text-xs font-semibold uppercase tracking-wide text-cynophel-muted">
                  {t('content.groupSize')}
                </dt>
                <dd className="mt-0.5 text-sm font-medium text-cynophel-navy">{tour.group_size}</dd>
              </div>
              <div>
                <dt className="text-xs font-semibold uppercase tracking-wide text-cynophel-muted">
                  {t('content.guideLanguages')}
                </dt>
                <dd className="mt-0.5 text-sm font-medium text-cynophel-navy">
                  {tour.guide_languages.join(', ')}
                </dd>
              </div>
              <div>
                <dt className="text-xs font-semibold uppercase tracking-wide text-cynophel-muted">
                  {t('content.location')}
                </dt>
                <dd className="mt-0.5 text-sm font-medium text-cynophel-navy">{tour.location}</dd>
              </div>
            </dl>

            <div className="mt-6 space-y-3">
              <BookNowButton resourceType="tour" slug={tour.slug} />
              <AddToTripButton
                item={{
                  id: `tour:${tour.id}`,
                  type: 'tour',
                  slug: tour.slug,
                  title,
                  imageUrl: tour.image_url,
                  meta: `${tour.duration} · ${tour.location}`,
                }}
                className="w-full"
              />
            </div>
          </aside>
        </div>
      </div>
    </article>
  )
}
