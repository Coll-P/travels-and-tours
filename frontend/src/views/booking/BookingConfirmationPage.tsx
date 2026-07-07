'use client'

import Link from 'next/link'
import { useParams, useSearchParams } from 'next/navigation'
import { useTranslation } from 'react-i18next'
import { Button } from '@/components/ui/Button'

export function BookingConfirmationPage() {
  const { id } = useParams<{ id: string }>()
  const searchParams = useSearchParams()
  const { t } = useTranslation()
  const failed = searchParams.get('status') === 'failed'

  return (
    <div className="mx-auto max-w-lg px-4 py-16 text-center">
      <h1 className="text-2xl font-bold text-cynophel-navy">
        {failed ? t('booking.paymentFailedTitle') : t('booking.confirmedTitle')}
      </h1>
      <p className="mt-3 text-cynophel-muted">
        {failed ? t('booking.paymentFailedBody') : t('booking.confirmedBody')}
      </p>
      {!failed ? (
        <p className="mt-4 text-sm text-cynophel-muted">
          {t('booking.reference')}: <span className="font-mono">{id}</span>
        </p>
      ) : null}
      <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:justify-center">
        <Link href="/account/traveler">
          <Button type="button">{t('booking.viewBookings')}</Button>
        </Link>
        <Link href="/">
          <Button type="button" variant="outline">
            {t('booking.home')}
          </Button>
        </Link>
      </div>
    </div>
  )
}
