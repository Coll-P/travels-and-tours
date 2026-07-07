'use client'

import Link from 'next/link'
import { useParams } from 'next/navigation'
import { useTranslation } from 'react-i18next'
import { useEvent } from '@/hooks/useContent'
import { LoadingState } from '@/components/content/LoadingState'
import { PropertyMap } from '@/components/properties/PropertyMap'
import { AddToTripButton } from '@/components/trip/AddToTripButton'
import { Button } from '@/components/ui/Button'
import { localizedText, formatDateRange } from '@/lib/format'

export function EventDetailPage() {
  const { slug: slugParam } = useParams<{ slug: string }>()
  const slug = slugParam ?? ''
  const { t, i18n } = useTranslation()
  const { data: event, isLoading } = useEvent(slug)

  if (isLoading) return <LoadingState />

  if (!event) {
    return (
      <div className="mx-auto max-w-lg px-4 py-16 text-center">
        <p>{t('common.notFound')}</p>
        <Link href="/events" className="mt-4 inline-block text-cynophel-green-dark hover:underline">
          {t('nav.events')}
        </Link>
      </div>
    )
  }

  const title = localizedText(i18n.language, event.title, event.title_sw)
  const description = localizedText(i18n.language, event.description, event.description_sw)
  const categoryLabel = t(`events.categories.${event.category}`, { defaultValue: event.category })
  const ticketUrl = event.ticket_url ?? event.source_url ?? null

  return (
    <article>
      <div className="relative h-56 overflow-hidden bg-cynophel-navy sm:h-72 lg:h-96">
        {event.image_url ? (
          <img src={event.image_url} alt="" className="h-full w-full object-cover opacity-90" />
        ) : null}
        <div className="absolute inset-0 bg-gradient-to-t from-cynophel-navy via-cynophel-navy/40 to-transparent" />
        <div className="absolute bottom-0 left-0 right-0 mx-auto max-w-7xl px-4 pb-8 sm:px-6 lg:px-8">
          <Link href="/events" className="text-sm font-medium text-cynophel-green hover:underline">
            ← {t('nav.events')}
          </Link>
          <span className="ml-3 rounded-full bg-white/95 px-3 py-1 text-[11px] font-bold uppercase tracking-wide text-cynophel-navy">
            {categoryLabel}
          </span>
          <h1 className="mt-3 text-3xl font-bold text-white sm:text-4xl">{title}</h1>
        </div>
      </div>

      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        <div className="grid gap-10 lg:grid-cols-3">
          <div className="lg:col-span-2">
            <p className="text-base leading-relaxed text-cynophel-muted">{description}</p>

            <div className="mt-8">
              <h2 className="text-lg font-semibold text-cynophel-navy">{t('content.venue')}</h2>
              <p className="mt-1 text-sm text-cynophel-muted">
                {event.venue} · {event.location}
              </p>
              <div className="mt-4">
                <PropertyMap
                  latitude={event.latitude ?? null}
                  longitude={event.longitude ?? null}
                  label={`${event.venue}, ${event.location}`}
                />
              </div>
            </div>
          </div>

          <aside className="h-fit rounded-2xl border border-cynophel-navy/10 bg-white p-6 shadow-sm">
            <dl className="space-y-3">
              <div>
                <dt className="text-xs font-semibold uppercase tracking-wide text-cynophel-muted">
                  {t('content.dateTime')}
                </dt>
                <dd className="mt-0.5 text-sm font-medium text-cynophel-navy">
                  {formatDateRange(event.start_date, event.end_date, i18n.language)}
                </dd>
              </div>
              <div>
                <dt className="text-xs font-semibold uppercase tracking-wide text-cynophel-muted">
                  {t('content.venue')}
                </dt>
                <dd className="mt-0.5 text-sm font-medium text-cynophel-navy">{event.venue}</dd>
              </div>
              <div>
                <dt className="text-xs font-semibold uppercase tracking-wide text-cynophel-muted">
                  {t('content.location')}
                </dt>
                <dd className="mt-0.5 text-sm font-medium text-cynophel-navy">{event.location}</dd>
              </div>
            </dl>

            <div className="mt-6 space-y-3">
              {ticketUrl ? (
                <a href={ticketUrl} target="_blank" rel="noreferrer" className="block">
                  <Button className="w-full">{t('content.officialTickets')}</Button>
                </a>
              ) : null}
              <AddToTripButton
                item={{
                  id: `event:${event.id}`,
                  type: 'event',
                  slug: event.slug,
                  title,
                  imageUrl: event.image_url,
                  meta: formatDateRange(event.start_date, event.end_date, i18n.language),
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
