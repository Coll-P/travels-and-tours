'use client'

import { useMemo, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { PropertyCard } from '@/components/properties/PropertyCard'
import { PropertyFilterBar } from '@/components/properties/PropertyFilterBar'
import { PageHeader } from '@/components/content/PageHeader'
import { LoadingState, EmptyState } from '@/components/content/LoadingState'
import { useProperties, usePropertyRatings } from '@/hooks/useContent'
import { filterProperties, type PropertyFilters } from '@/lib/properties'
import { localizedText } from '@/lib/format'

const DEFAULT_FILTERS: PropertyFilters = {
  search: '',
  city: 'all',
  priceRange: 'any',
  checkIn: '',
  checkOut: '',
}

export function BnbPage() {
  const { t, i18n } = useTranslation()
  const { data: properties, isLoading } = useProperties()
  const { data: ratings } = usePropertyRatings()
  const [filters, setFilters] = useState<PropertyFilters>(DEFAULT_FILTERS)

  const filtered = useMemo(
    () => filterProperties(properties ?? [], filters),
    [properties, filters],
  )

  return (
    <>
      <PageHeader title={t('nav.bnb')} subtitle={t('features.bnb.description')} />
      <div className="mx-auto max-w-7xl space-y-6 px-4 py-8 sm:px-6 sm:py-10 lg:px-8">
        <PropertyFilterBar
          filters={filters}
          onChange={setFilters}
          resultCount={filtered.length}
        />

        {isLoading ? (
          <LoadingState />
        ) : filtered.length === 0 ? (
          <EmptyState message={t('properties.noMatches')} />
        ) : (
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
            {filtered.map((property) => {
              const rating = ratings?.[property.id]
              return (
                <PropertyCard
                  key={property.id}
                  property={property}
                  name={localizedText(i18n.language, property.name, property.name_sw)}
                  rating={rating?.average}
                  reviewCount={rating?.count}
                />
              )
            })}
          </div>
        )}
      </div>
    </>
  )
}
