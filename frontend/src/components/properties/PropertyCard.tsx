'use client'

import Link from 'next/link'
import Image from 'next/image'
import { useTranslation } from 'react-i18next'
import { optimizeImageUrl } from '@/lib/images'
import { propertyDisplayPrice } from '@/lib/properties'
import type { PropertyItem } from '@/types/property'
import { StarRating } from './StarRating'

interface PropertyCardProps {
  property: PropertyItem
  rating?: number
  reviewCount?: number
  name: string
}

export function PropertyCard({ property, rating, reviewCount, name }: PropertyCardProps) {
  const { t } = useTranslation()
  const image = property.images[0] ? optimizeImageUrl(property.images[0], 800) : null

  return (
    <Link
      href={`/stays/bnb/${property.slug}`}
      className="group flex flex-col overflow-hidden rounded-3xl border border-cynophel-navy/6 bg-white shadow-sm transition duration-300 hover:-translate-y-1 hover:border-cynophel-green/40 hover:shadow-lg"
    >
      <div className="relative aspect-[4/3] overflow-hidden bg-cynophel-sand">
        {image ? (
          <Image
            src={image}
            alt=""
            fill
            sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
            className="object-cover transition duration-500 group-hover:scale-105"
          />
        ) : (
          <div className="flex h-full items-center justify-center bg-gradient-to-br from-cynophel-navy to-cynophel-navy-light text-4xl text-white/70">
            ✦
          </div>
        )}
        {property.featured ? (
          <span className="absolute left-3 top-3 rounded-full bg-white/95 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wide text-cynophel-navy shadow-sm sm:left-4 sm:top-4 sm:px-3 sm:text-[11px]">
            {t('common.featured')}
          </span>
        ) : null}
        {!property.available ? (
          <span className="absolute right-3 top-3 rounded-full bg-cynophel-navy/90 px-2.5 py-1 text-[10px] font-bold uppercase text-white">
            {t('properties.unavailable')}
          </span>
        ) : null}
      </div>

      <div className="flex flex-1 flex-col p-4 sm:p-5">
        <p className="text-[10px] font-bold uppercase tracking-widest text-cynophel-muted sm:text-[11px]">
          {property.city} · {property.location}
        </p>
        <h3 className="mt-1 text-base font-semibold leading-snug text-cynophel-navy sm:text-lg">{name}</h3>

        {rating != null && rating > 0 ? (
          <div className="mt-2">
            <StarRating rating={rating} count={reviewCount} />
          </div>
        ) : (
          <p className="mt-2 text-xs text-cynophel-muted">{t('properties.noReviewsYet')}</p>
        )}

        <p className="mt-3 text-sm font-bold text-cynophel-green-dark">
          {propertyDisplayPrice(property)}
        </p>
      </div>
    </Link>
  )
}
