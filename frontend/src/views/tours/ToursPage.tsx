'use client'

import { useMemo, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { useTours } from '@/hooks/useContent'
import { ContentCard } from '@/components/content/ContentCard'
import { PageHeader } from '@/components/content/PageHeader'
import { LoadingState, EmptyState } from '@/components/content/LoadingState'
import { TourFilterBar } from '@/components/tours/TourFilterBar'
import { EMPTY_TOUR_FILTERS, filterTours } from '@/lib/tours'
import { localizedText } from '@/lib/format'

export function ToursPage() {
  const { t, i18n } = useTranslation()
  const { data: tours, isLoading } = useTours()
  const [filters, setFilters] = useState(EMPTY_TOUR_FILTERS)

  const filtered = useMemo(() => filterTours(tours ?? [], filters), [tours, filters])

  return (
    <>
      <PageHeader title={t('nav.tours')} subtitle={t('features.tours.description')} />
      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        {isLoading ? (
          <LoadingState />
        ) : (
          <>
            <TourFilterBar filters={filters} onChange={setFilters} resultCount={filtered.length} />

            <div className="mt-8">
              {!filtered.length ? (
                <EmptyState message={t('common.noResults')} />
              ) : (
                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                  {filtered.map((tour) => (
                    <ContentCard
                      key={tour.id}
                      href={`/tours/${tour.slug}`}
                      title={localizedText(i18n.language, tour.title, tour.title_sw)}
                      description={localizedText(i18n.language, tour.description, tour.description_sw)}
                      imageUrl={tour.image_url}
                      meta={`${tour.duration} · ${tour.location}`}
                      price={tour.price_display}
                      badge={t(`tours.types.${tour.tour_type ?? 'day_trip'}`, {
                        defaultValue: tour.tour_type ?? '',
                      })}
                    />
                  ))}
                </div>
              )}
            </div>
          </>
        )}
      </div>
    </>
  )
}
