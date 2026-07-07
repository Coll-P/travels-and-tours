'use client'

import { useParams, useRouter } from 'next/navigation'
import { useTranslation } from 'react-i18next'
import { useProperty, usePackage, useTour, useSafari } from '@/hooks/useContent'
import { BookingWizard } from '@/components/booking/BookingWizard'
import { LoadingState } from '@/components/content/LoadingState'
import { localizedText } from '@/lib/format'
import { parsePriceLabel } from '@/lib/properties'

export function BookingPage() {
  const { type, slug } = useParams<{ type: string; slug: string }>()
  const { t, i18n } = useTranslation()
  const router = useRouter()

  const isProperty = type === 'property'
  const isTour = type === 'tour'
  const isSafari = type === 'safari'
  const isPackage = !isProperty && !isTour && !isSafari

  const { data: property, isLoading: propertyLoading } = useProperty(isProperty ? slug : '')
  const { data: pkg, isLoading: packageLoading } = usePackage(isPackage ? slug : '')
  const { data: tour, isLoading: tourLoading } = useTour(isTour ? slug : '')
  const { data: safari, isLoading: safariLoading } = useSafari(isSafari ? slug : '')

  if (propertyLoading || packageLoading || tourLoading || safariLoading) return <LoadingState />

  const resource = isProperty ? property : isTour ? tour : isSafari ? safari : pkg
  if (!resource) {
    return (
      <div className="mx-auto max-w-lg px-4 py-16 text-center">
        <p>{t('common.notFound')}</p>
        <button
          type="button"
          onClick={() => router.back()}
          className="mt-4 text-cynophel-green-dark hover:underline"
        >
          {t('booking.back')}
        </button>
      </div>
    )
  }

  if (isProperty && property) {
    return (
      <BookingWizard
        resourceType="property"
        resourceId={property.id}
        resourceSlug={property.slug}
        resourceName={localizedText(i18n.language, property.name, property.name_sw)}
        unitPrice={property.price_per_night}
        currency={property.currency}
        maxGuests={property.max_guests}
        pricingMode="per_night"
      />
    )
  }

  if (isTour && tour) {
    const maxGuests = Number(tour.group_size?.replace(/[^0-9]/g, '')) || 20
    return (
      <BookingWizard
        resourceType="tour"
        resourceId={tour.id}
        resourceSlug={tour.slug}
        resourceName={localizedText(i18n.language, tour.title, tour.title_sw)}
        unitPrice={tour.price ?? parsePriceLabel(tour.price_display)}
        currency={tour.currency ?? 'USD'}
        maxGuests={maxGuests}
        pricingMode="per_person"
        bookingMode="single"
      />
    )
  }

  if (isSafari && safari) {
    const maxGuests =
      safari.max_group_size ?? (Number(safari.group_size?.replace(/[^0-9]/g, '')) || 12)
    return (
      <BookingWizard
        resourceType="safari"
        resourceId={safari.id}
        resourceSlug={safari.slug}
        resourceName={localizedText(i18n.language, safari.title, safari.title_sw)}
        unitPrice={safari.price ?? parsePriceLabel(safari.price_display)}
        currency={safari.currency ?? 'USD'}
        maxGuests={maxGuests}
        pricingMode="per_person"
        bookingMode="safari"
        durationDays={safari.duration_days}
      />
    )
  }

  return (
    <BookingWizard
      resourceType="package"
      resourceId={pkg!.id}
      resourceSlug={pkg!.slug}
      resourceName={localizedText(i18n.language, pkg!.title, pkg!.title_sw)}
      unitPrice={parsePriceLabel(pkg!.price_per_person)}
      currency="USD"
      maxGuests={20}
      pricingMode="per_person"
    />
  )
}
