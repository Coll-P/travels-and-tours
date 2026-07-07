'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { useTranslation } from 'react-i18next'
import { useMutation } from '@tanstack/react-query'
import { useAuth } from '@/context/AuthContext'
import {
  bookFlight,
  formatMoney,
  type FlightOfferDetail,
  type FlightPassengerInput,
} from '@/lib/flights'
import { captureEvent } from '@/lib/posthog'
import { Button } from '@/components/ui/Button'
import { LoadingState } from '@/components/content/LoadingState'

const fieldClass =
  'w-full rounded-xl border border-cynophel-navy/15 px-3 py-2.5 text-sm text-cynophel-navy outline-none focus:border-cynophel-green focus:ring-2 focus:ring-cynophel-green/25'

function emptyPassenger(offerPassengerId: string): FlightPassengerInput {
  return {
    offerPassengerId,
    title: 'mr',
    givenName: '',
    familyName: '',
    bornOn: '',
    gender: 'm',
    email: '',
    phoneNumber: '',
    passportNumber: '',
    passportIssuingCountry: 'TZ',
    passportExpiresOn: '',
    nationality: 'TZ',
  }
}

export function FlightBookingForm({ offer }: { offer: FlightOfferDetail }) {
  const { t } = useTranslation()
  const router = useRouter()
  const { user, session } = useAuth()
  const [passengers, setPassengers] = useState<FlightPassengerInput[]>(
    offer.passengers.map((p) => emptyPassenger(p.id)),
  )
  const [selectedServices, setSelectedServices] = useState<string[]>([])
  const [error, setError] = useState<string | null>(null)

  const bookMutation = useMutation({
    mutationFn: async () => {
      if (!session?.access_token) throw new Error(t('flights.signInRequired'))
      return bookFlight(
        {
          offerId: offer.id,
          passengers,
          serviceIds: selectedServices,
        },
        session.access_token,
      )
    },
    onSuccess: (data) => {
      captureEvent('flight_booking_completed', {
        offer_id: offer.id,
        booking_id: data.booking.bookingId,
        origin: offer.slices[0]?.originCode,
        destination: offer.slices[0]?.destinationCode,
      })
      router.push(`/flights/confirmation/${data.booking.bookingId}`)
    },
    onError: (err: Error) => setError(err.message),
  })

  function updatePassenger(index: number, patch: Partial<FlightPassengerInput>) {
    setPassengers((prev) => prev.map((p, i) => (i === index ? { ...p, ...patch } : p)))
  }

  function toggleService(id: string) {
    setSelectedServices((prev) => (prev.includes(id) ? prev.filter((s) => s !== id) : [...prev, id]))
  }

  if (!user) {
    return (
      <div className="rounded-2xl border border-amber-200 bg-amber-50 p-6 text-sm text-amber-900">
        <p>{t('flights.signInRequired')}</p>
        <Button className="mt-4" onClick={() => router.push(`/login?next=/flights/book/${offer.id}`)}>
          {t('nav.signIn')}
        </Button>
      </div>
    )
  }

  return (
    <form
      className="space-y-6"
      onSubmit={(e) => {
        e.preventDefault()
        setError(null)
        bookMutation.mutate()
      }}
    >
      <div className="rounded-2xl border border-cynophel-navy/10 bg-white p-6">
        <h1 className="text-xl font-bold text-cynophel-navy">{t('flights.passengerDetails')}</h1>
        <p className="mt-1 text-sm text-cynophel-muted">
          {t('flights.passportNote')} · {formatMoney(offer.totalAmount, offer.totalCurrency)}
        </p>
      </div>

      {passengers.map((passenger, index) => (
        <section key={passenger.offerPassengerId} className="rounded-2xl border border-cynophel-navy/10 bg-white p-6">
          <h2 className="font-semibold text-cynophel-navy">{t('flights.passengerN', { n: index + 1 })}</h2>
          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            <label className="text-sm">
              <span className="mb-1 block font-medium">{t('flights.title')}</span>
              <select
                className="w-full rounded-xl border px-3 py-2"
                value={passenger.title}
                onChange={(e) => updatePassenger(index, { title: e.target.value as FlightPassengerInput['title'] })}
              >
                <option value="mr">Mr</option>
                <option value="mrs">Mrs</option>
                <option value="ms">Ms</option>
                <option value="miss">Miss</option>
                <option value="dr">Dr</option>
              </select>
            </label>
            <label className="text-sm">
              <span className="mb-1 block font-medium">{t('flights.gender')}</span>
              <select
                className="w-full rounded-xl border px-3 py-2"
                value={passenger.gender}
                onChange={(e) => updatePassenger(index, { gender: e.target.value as 'm' | 'f' })}
              >
                <option value="m">{t('flights.male')}</option>
                <option value="f">{t('flights.female')}</option>
              </select>
            </label>
            <label className="text-sm">
              <span className="mb-1 block font-medium">{t('flights.givenName')}</span>
              <input className={fieldClass} required value={passenger.givenName} onChange={(e) => updatePassenger(index, { givenName: e.target.value })} />
            </label>
            <label className="text-sm">
              <span className="mb-1 block font-medium">{t('flights.familyName')}</span>
              <input className={fieldClass} required value={passenger.familyName} onChange={(e) => updatePassenger(index, { familyName: e.target.value })} />
            </label>
            <label className="text-sm">
              <span className="mb-1 block font-medium">{t('flights.dateOfBirth')}</span>
              <input type="date" className={fieldClass} required value={passenger.bornOn} onChange={(e) => updatePassenger(index, { bornOn: e.target.value })} />
            </label>
            <label className="text-sm">
              <span className="mb-1 block font-medium">{t('flights.email')}</span>
              <input type="email" className={fieldClass} required value={passenger.email} onChange={(e) => updatePassenger(index, { email: e.target.value })} />
            </label>
            <label className="text-sm sm:col-span-2">
              <span className="mb-1 block font-medium">{t('flights.phone')}</span>
              <input className={fieldClass} required placeholder="+255..." value={passenger.phoneNumber} onChange={(e) => updatePassenger(index, { phoneNumber: e.target.value })} />
            </label>
            {offer.identityDocumentsRequired ? (
              <>
                <label className="text-sm">
                  <span className="mb-1 block font-medium">{t('flights.passportNumber')}</span>
                  <input className={fieldClass} required value={passenger.passportNumber} onChange={(e) => updatePassenger(index, { passportNumber: e.target.value })} />
                </label>
                <label className="text-sm">
                  <span className="mb-1 block font-medium">{t('flights.passportCountry')}</span>
                  <input className={fieldClass} required value={passenger.passportIssuingCountry} onChange={(e) => updatePassenger(index, { passportIssuingCountry: e.target.value })} />
                </label>
                <label className="text-sm">
                  <span className="mb-1 block font-medium">{t('flights.passportExpiry')}</span>
                  <input type="date" className={fieldClass} required value={passenger.passportExpiresOn} onChange={(e) => updatePassenger(index, { passportExpiresOn: e.target.value })} />
                </label>
              </>
            ) : null}
          </div>
        </section>
      ))}

      {offer.availableServices.length > 0 ? (
        <section className="rounded-2xl border border-cynophel-navy/10 bg-white p-6">
          <h2 className="font-semibold text-cynophel-navy">{t('flights.addons')}</h2>
          <div className="mt-3 space-y-2">
            {offer.availableServices.map((service) => (
              <label key={service.id} className="flex items-center gap-3 text-sm">
                <input
                  type="checkbox"
                  checked={selectedServices.includes(service.id)}
                  onChange={() => toggleService(service.id)}
                />
                <span>
                  {service.name} — {formatMoney(service.totalAmount, service.totalCurrency)}
                </span>
              </label>
            ))}
          </div>
        </section>
      ) : null}

      {error ? <p className="text-sm text-red-600">{error}</p> : null}

      <Button type="submit" disabled={bookMutation.isPending}>
        {bookMutation.isPending ? t('flights.booking') : t('flights.confirmPay')}
      </Button>

      {bookMutation.isPending ? <LoadingState /> : null}

      <p className="text-xs text-cynophel-muted">{t('flights.duffelNote')}</p>
    </form>
  )
}
