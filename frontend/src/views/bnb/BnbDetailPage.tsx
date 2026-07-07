'use client'

import Link from 'next/link'
import { useParams } from 'next/navigation'
import { useTranslation } from 'react-i18next'
import { BookNowButton } from '@/components/properties/BookNowButton'
import { ImageCarousel } from '@/components/properties/ImageCarousel'
import { PropertyMap } from '@/components/properties/PropertyMap'
import { StarRating } from '@/components/properties/StarRating'
import { LoadingState } from '@/components/content/LoadingState'
import { useProperty, usePropertyRatings } from '@/hooks/useContent'
import { formatPrice, propertyDisplayPrice } from '@/lib/properties'
import { localizedText } from '@/lib/format'

export function BnbDetailPage() {
  const { slug: slugParam } = useParams<{ slug: string }>()
  const slug = slugParam ?? ''
  const { t, i18n } = useTranslation()
  const { data: property, isLoading } = useProperty(slug)
  const { data: ratings } = usePropertyRatings()

  if (isLoading) return <LoadingState />

  if (!property) {
    return (
      <div className="mx-auto max-w-lg px-4 py-16 text-center">
        <p>{t('common.notFound')}</p>
        <Link href="/stays/bnb" className="mt-4 inline-block text-cynophel-green-dark hover:underline">
          {t('nav.bnb')}
        </Link>
      </div>
    )
  }

  const name = localizedText(i18n.language, property.name, property.name_sw)
  const description = localizedText(i18n.language, property.description, property.description_sw)
  const rating = ratings?.[property.id]
  const nightly = formatPrice(property.price_per_night, property.currency)
  const serviceFee = formatPrice(Math.round(property.price_per_night * 0.1), property.currency)
  const totalEstimate = formatPrice(Math.round(property.price_per_night * 1.1), property.currency)

  return (
    <article className="pb-12">
      <div className="mx-auto max-w-7xl px-4 pt-6 sm:px-6 lg:px-8">
        <Link href="/stays/bnb" className="text-sm font-medium text-cynophel-green-dark hover:underline">
          ← {t('nav.bnb')}
        </Link>

        <div className="mt-4 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h1 className="text-2xl font-bold text-cynophel-navy sm:text-3xl lg:text-4xl">{name}</h1>
            <p className="mt-1 text-sm text-cynophel-muted sm:text-base">
              {property.city} · {property.location}
            </p>
          </div>
          {rating ? (
            <StarRating rating={rating.average} count={rating.count} size="md" />
          ) : (
            <p className="text-sm text-cynophel-muted">{t('properties.noReviewsYet')}</p>
          )}
        </div>

        <div className="mt-6">
          <ImageCarousel images={property.images} alt={name} />
        </div>

        <div className="mt-8 grid gap-8 lg:grid-cols-3 lg:gap-10">
          <div className="space-y-8 lg:col-span-2">
            <section>
              <h2 className="text-lg font-semibold text-cynophel-navy">{t('properties.about')}</h2>
              <p className="mt-3 text-base leading-relaxed text-cynophel-muted">{description}</p>
            </section>

            <section>
              <h2 className="text-lg font-semibold text-cynophel-navy">{t('content.amenities')}</h2>
              <ul className="mt-3 flex flex-wrap gap-2">
                {property.amenities.map((item) => (
                  <li
                    key={item}
                    className="rounded-full bg-cynophel-green/15 px-3 py-1.5 text-sm font-medium text-cynophel-navy"
                  >
                    {item}
                  </li>
                ))}
              </ul>
            </section>

            <section>
              <h2 className="text-lg font-semibold text-cynophel-navy">{t('properties.locationMap')}</h2>
              <div className="mt-3">
                <PropertyMap
                  latitude={property.latitude}
                  longitude={property.longitude}
                  label={name}
                />
              </div>
            </section>
          </div>

          <aside className="h-fit space-y-4 lg:sticky lg:top-24">
            <div className="rounded-3xl border border-cynophel-navy/10 bg-white p-5 shadow-sm sm:p-6">
              <p className="text-2xl font-bold text-cynophel-green-dark">
                {propertyDisplayPrice(property)}
              </p>

              <dl className="mt-5 space-y-3 border-t border-cynophel-navy/8 pt-5 text-sm">
                <div className="flex justify-between gap-4">
                  <dt className="text-cynophel-muted">{t('properties.nightlyRate')}</dt>
                  <dd className="font-semibold text-cynophel-navy">{nightly}</dd>
                </div>
                <div className="flex justify-between gap-4">
                  <dt className="text-cynophel-muted">{t('properties.serviceFee')}</dt>
                  <dd className="font-semibold text-cynophel-navy">{serviceFee}</dd>
                </div>
                <div className="flex justify-between gap-4 border-t border-cynophel-navy/8 pt-3">
                  <dt className="font-semibold text-cynophel-navy">{t('properties.estimatedTotal')}</dt>
                  <dd className="font-bold text-cynophel-green-dark">{totalEstimate}</dd>
                </div>
              </dl>

              {property.room_types ? (
                <p className="mt-4 text-xs text-cynophel-muted">
                  {t('content.roomTypes')}: {property.room_types}
                </p>
              ) : null}

              <div className="mt-6">
                <BookNowButton resourceType="property" slug={property.slug} />
              </div>
            </div>
          </aside>
        </div>
      </div>
    </article>
  )
}
