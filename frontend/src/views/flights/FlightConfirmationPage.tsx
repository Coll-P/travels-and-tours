'use client'

import Link from 'next/link'
import { useTranslation } from 'react-i18next'
import { useAuth } from '@/context/AuthContext'
import { getFlightTicketUrl } from '@/lib/flights'
import { PageHeader } from '@/components/content/PageHeader'
import { Button } from '@/components/ui/Button'

export function FlightConfirmationPage({ bookingId }: { bookingId: string }) {
  const { t } = useTranslation()
  const { session } = useAuth()

  const ticketUrl = getFlightTicketUrl(bookingId)

  async function openTicket() {
    const res = await fetch(ticketUrl, {
      headers: session?.access_token ? { Authorization: `Bearer ${session.access_token}` } : {},
    })
    const html = await res.text()
    const win = window.open('', '_blank')
    if (win) {
      win.document.write(html)
      win.document.close()
    }
  }

  return (
    <>
      <PageHeader title={t('flights.confirmedTitle')} subtitle={t('flights.confirmedBody')} />
      <div className="mx-auto max-w-xl px-4 py-10 text-center sm:px-6">
        <div className="rounded-3xl border border-cynophel-green/30 bg-cynophel-green/10 p-8">
          <p className="text-4xl">✈️</p>
          <p className="mt-4 text-sm text-cynophel-muted">{t('flights.eticketReady')}</p>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <Button type="button" onClick={openTicket}>
              {t('flights.downloadEticket')}
            </Button>
            <Link
              href="/account/traveler"
              className="inline-flex items-center rounded-full border border-cynophel-navy/20 px-5 py-2 text-sm font-semibold text-cynophel-navy"
            >
              {t('booking.viewBookings')}
            </Link>
          </div>
        </div>
      </div>
    </>
  )
}
