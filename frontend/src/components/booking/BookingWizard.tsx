'use client'

import { useEffect, useMemo, useState } from 'react'
import { useRouter } from 'next/navigation'
import { useTranslation } from 'react-i18next'
import { useMutation, useQuery } from '@tanstack/react-query'
import { useAuth } from '@/context/AuthContext'
import { apiFetch } from '@/lib/api'
import { computeLocalQuote, quoteErrorMessage } from '@/lib/booking'
import { addDays } from '@/lib/safaris'
import { BookingDatePicker } from '@/components/booking/BookingDatePicker'
import { Button } from '@/components/ui/Button'
import { Input } from '@/components/ui/Input'
import { LoadingState } from '@/components/content/LoadingState'
import { useCynocashBalance } from '@/hooks/useCynocash'
import { captureEvent } from '@/lib/posthog'

export interface BookingWizardProps {
  resourceType: 'property' | 'package' | 'tour' | 'safari'
  resourceId: string
  resourceSlug: string
  resourceName: string
  unitPrice: number
  currency: string
  maxGuests: number
  pricingMode: 'per_night' | 'per_person'
  /** 'range' = check-in/check-out; 'single' = one date (tours); 'safari' = start date + fixed duration. */
  bookingMode?: 'range' | 'single' | 'safari'
  durationDays?: number
}

type Step = 1 | 2 | 3 | 4 | 5 | 6 | 7
type PaymentChannel = 'mobile_money' | 'card'
type MobileProvider = 'Mpesa' | 'Tigo' | 'Airtel' | 'Halopesa' | 'Azampesa'

interface Quote {
  startDate: string
  endDate: string
  nights: number
  adults: number
  children: number
  currency: string
  subtotal: number
  taxAmount: number
  taxRate: number
  totalPrice: number
  available: boolean
  cynocashRedeemed?: number
  cynocashDiscount?: number
  payableTotal?: number
  cynocashBalance?: number
}

const STEPS: Step[] = [1, 2, 3, 4, 5, 6, 7]

export function BookingWizard({
  resourceType,
  resourceId,
  resourceSlug,
  resourceName,
  unitPrice,
  currency,
  maxGuests,
  pricingMode,
  bookingMode = 'range',
  durationDays = 1,
}: BookingWizardProps) {
  const { t } = useTranslation()
  const router = useRouter()
  const { user, profile, session, loading: authLoading } = useAuth()
  const isSingleDate = bookingMode === 'single'
  const isSafari = bookingMode === 'safari'

  const [step, setStep] = useState<Step>(1)
  const [startDate, setStartDate] = useState('')
  const [endDate, setEndDate] = useState('')
  const [blockedDates, setBlockedDates] = useState<string[]>([])
  const [adults, setAdults] = useState(1)
  const [children, setChildren] = useState(0)
  const [contactName, setContactName] = useState('')
  const [contactEmail, setContactEmail] = useState('')
  const [contactPhone, setContactPhone] = useState('')
  const [paymentChannel, setPaymentChannel] = useState<PaymentChannel>('mobile_money')
  const [provider, setProvider] = useState<MobileProvider>('Mpesa')
  const [phoneNumber, setPhoneNumber] = useState('')
  const [bookingId, setBookingId] = useState<string | null>(null)
  const [bookingNumber, setBookingNumber] = useState<string | null>(null)
  const [checkoutMessage, setCheckoutMessage] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [redeemPoints, setRedeemPoints] = useState(0)

  useEffect(() => {
    captureEvent('booking_funnel_started', {
      resource_type: resourceType,
      resource_slug: resourceSlug,
      resource_name: resourceName,
    })
  }, [resourceType, resourceSlug, resourceName])

  const cynocashQuery = useCynocashBalance()

  useEffect(() => {
    setContactName(profile?.full_name ?? '')
    setContactEmail(user?.email ?? profile?.email ?? '')
    setContactPhone(profile?.phone ?? '')
  }, [profile, user])

  const quoteQuery = useQuery({
    queryKey: ['quote', resourceType, resourceId, resourceSlug, startDate, endDate, adults, children, redeemPoints, user?.id],
    enabled: Boolean(startDate && endDate && step >= 3),
    retry: 1,
    queryFn: async () => {
      const res = await apiFetch<{ quote: Quote }>('/api/v1/bookings/quote', {
        method: 'POST',
        body: JSON.stringify({
          resourceType,
          resourceId,
          resourceSlug,
          startDate,
          endDate,
          adults,
          children,
          redeemPoints: redeemPoints > 0 ? redeemPoints : undefined,
          userId: user?.id,
        }),
      })
      return res.quote
    },
  })

  const localQuote = useMemo(() => {
    if (!startDate || !endDate) return null
    return computeLocalQuote({
      startDate,
      endDate,
      adults,
      children,
      unitPrice,
      currency,
      pricingMode,
      maxGuests,
      blockedDates,
    })
  }, [startDate, endDate, adults, children, unitPrice, currency, pricingMode, maxGuests, blockedDates])

  const quote = quoteQuery.data ?? localQuote
  const quoteSource = quoteQuery.data ? 'api' : quoteQuery.isError && localQuote ? 'local' : null

  const createBooking = useMutation({
    mutationFn: async () => {
      if (!session?.access_token) throw new Error('Please sign in to complete your booking')
      const res = await apiFetch<{ booking: { id: string; booking_number: string } }>(
        '/api/v1/bookings',
        {
          method: 'POST',
          accessToken: session.access_token,
          body: JSON.stringify({
            resourceType,
            resourceId,
            resourceSlug,
            startDate,
            endDate,
            adults,
            children,
            contactName,
            contactEmail,
            contactPhone,
            paymentChannel,
            redeemPoints: redeemPoints > 0 ? redeemPoints : undefined,
          }),
        },
      )
      return res.booking
    },
  })

  const checkout = useMutation({
    mutationFn: async (id: string) => {
      if (!session?.access_token) throw new Error('Session expired')
      return apiFetch<{
        channel: PaymentChannel
        checkoutUrl?: string | null
        message?: string
        bookingNumber: string
      }>('/api/v1/payments/azampay-checkout', {
        method: 'POST',
        accessToken: session.access_token,
        body: JSON.stringify({
          bookingId: id,
          paymentChannel,
          provider: paymentChannel === 'mobile_money' ? provider : undefined,
          phoneNumber: paymentChannel === 'mobile_money' ? phoneNumber : undefined,
        }),
      })
    },
  })

  const formatMoney = (amount: number, quoteCurrency: string) =>
    new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: quoteCurrency,
      maximumFractionDigits: 0,
    }).format(amount)

  const goNext = async () => {
    setError(null)

    if (step === 4 && !user) {
      router.push(`/login?redirect=${encodeURIComponent(window.location.pathname)}`)
      return
    }

    if (step === 5) {
      try {
        const booking = await createBooking.mutateAsync()
        setBookingId(booking.id)
        setBookingNumber(booking.booking_number)
        captureEvent('booking_created', {
          resource_type: resourceType,
          resource_slug: resourceSlug,
          booking_id: booking.id,
          booking_number: booking.booking_number,
        })
        setStep(6)
        const result = await checkout.mutateAsync(booking.id)
        setCheckoutMessage(result.message ?? null)
        if (result.channel === 'card' && result.checkoutUrl) {
          window.location.href = result.checkoutUrl
          return
        }
        setStep(7)
      } catch (e) {
        setError(e instanceof Error ? e.message : 'Payment could not be started')
      }
      return
    }

    setStep((s) => Math.min(7, s + 1) as Step)
  }

  const goBack = () => setStep((s) => Math.max(1, s - 1) as Step)

  if (authLoading) return <LoadingState />

  const step3Error = quoteQuery.isError ? quoteErrorMessage(quoteQuery.error) : null
  const canContinueStep3 = Boolean(quote?.available)

  return (
    <div className="mx-auto max-w-3xl px-4 py-10 sm:px-6">
      <div className="mb-8">
        <p className="text-xs font-bold uppercase tracking-widest text-cynophel-muted">
          {t('booking.title')}
        </p>
        <h1 className="mt-2 text-2xl font-bold text-cynophel-navy sm:text-3xl">{resourceName}</h1>
        <div className="mt-4 flex flex-wrap gap-2">
          {STEPS.map((n) => (
            <span
              key={n}
              className={`rounded-full px-3 py-1 text-xs font-bold ${
                step === n
                  ? 'bg-cynophel-navy text-white'
                  : step > n
                    ? 'bg-cynophel-green/20 text-cynophel-navy'
                    : 'bg-cynophel-surface text-cynophel-muted'
              }`}
            >
              {n}
            </span>
          ))}
        </div>
      </div>

      <div className="rounded-3xl border border-cynophel-navy/10 bg-white p-6 shadow-sm sm:p-8">
        {step === 1 ? (
          <section>
            <h2 className="text-lg font-semibold text-cynophel-navy">
              {isSingleDate || isSafari ? t('booking.stepDate') : t('booking.stepDates')}
            </h2>
            <div className="mt-4">
              {isSingleDate ? (
                <label className="block max-w-xs">
                  <span className="mb-1 block text-sm font-medium text-cynophel-navy">
                    {t('booking.experienceDate')}
                  </span>
                  <input
                    type="date"
                    min={new Date().toISOString().slice(0, 10)}
                    value={startDate}
                    onChange={(e) => {
                      setStartDate(e.target.value)
                      setEndDate(e.target.value)
                    }}
                    className="w-full rounded-xl border border-cynophel-navy/15 px-3 py-2 text-sm"
                  />
                </label>
              ) : isSafari ? (
                <div className="max-w-xs space-y-3">
                  <label className="block">
                    <span className="mb-1 block text-sm font-medium text-cynophel-navy">
                      {t('booking.departureDate')}
                    </span>
                    <input
                      type="date"
                      min={new Date().toISOString().slice(0, 10)}
                      value={startDate}
                      onChange={(e) => {
                        const next = e.target.value
                        setStartDate(next)
                        if (next) {
                          setEndDate(addDays(next, Math.max(durationDays - 1, 0)))
                        }
                      }}
                      className="w-full rounded-xl border border-cynophel-navy/15 px-3 py-2 text-sm"
                    />
                  </label>
                  {startDate && endDate ? (
                    <p className="text-sm text-cynophel-muted">
                      {t('booking.safariEndHint', { days: durationDays, end: endDate })}
                    </p>
                  ) : null}
                </div>
              ) : (
                <BookingDatePicker
                  resourceType={resourceType as 'property' | 'package'}
                  resourceId={resourceId}
                  startDate={startDate}
                  endDate={endDate}
                  onStartDateChange={setStartDate}
                  onEndDateChange={setEndDate}
                  onBlockedDatesChange={setBlockedDates}
                />
              )}
            </div>
          </section>
        ) : null}

        {step === 2 ? (
          <section className="grid gap-4 sm:grid-cols-2">
            <h2 className="sm:col-span-2 text-lg font-semibold text-cynophel-navy">
              {t('booking.stepGuests')}
            </h2>
            <Input
              label={t('booking.adults')}
              type="number"
              min={1}
              value={adults}
              onChange={(e) => setAdults(Number(e.target.value))}
            />
            <Input
              label={t('booking.children')}
              type="number"
              min={0}
              value={children}
              onChange={(e) => setChildren(Number(e.target.value))}
            />
          </section>
        ) : null}

        {step === 3 ? (
          <section>
            <h2 className="text-lg font-semibold text-cynophel-navy">{t('booking.stepReview')}</h2>

            {quoteQuery.isLoading && !localQuote ? <LoadingState /> : null}

            {step3Error ? (
              <div className="mt-4 rounded-2xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900">
                <p className="font-semibold">{t('booking.quoteApiWarning')}</p>
                <p className="mt-1">{step3Error}</p>
                {localQuote ? (
                  <p className="mt-2 text-amber-800">{t('booking.quoteLocalFallback')}</p>
                ) : null}
                <button
                  type="button"
                  className="mt-3 font-bold text-cynophel-navy underline"
                  onClick={() => void quoteQuery.refetch()}
                >
                  {t('booking.retry')}
                </button>
              </div>
            ) : null}

            {quote ? (
              <dl className="mt-4 space-y-3 text-sm">
                {quoteSource === 'local' ? (
                  <p className="rounded-xl bg-cynophel-surface px-3 py-2 text-xs text-cynophel-muted">
                    {t('booking.estimatedPricing')}
                  </p>
                ) : null}
                <div className="flex justify-between">
                  <dt className="text-cynophel-muted">{isSingleDate ? t('booking.date') : t('booking.dates')}</dt>
                  <dd className="font-medium text-cynophel-navy">
                    {isSingleDate ? quote.startDate : `${quote.startDate} → ${quote.endDate}`}
                  </dd>
                </div>
                {isSafari ? (
                  <div className="flex justify-between">
                    <dt className="text-cynophel-muted">{t('content.duration')}</dt>
                    <dd className="font-medium text-cynophel-navy">
                      {durationDays} {t('content.days')}
                    </dd>
                  </div>
                ) : null}
                <div className="flex justify-between">
                  <dt className="text-cynophel-muted">{t('booking.guests')}</dt>
                  <dd className="font-medium text-cynophel-navy">
                    {quote.adults} adults, {quote.children} children
                  </dd>
                </div>
                <div className="flex justify-between">
                  <dt className="text-cynophel-muted">{t('booking.subtotal')}</dt>
                  <dd>{formatMoney(quote.subtotal, quote.currency)}</dd>
                </div>
                <div className="flex justify-between">
                  <dt className="text-cynophel-muted">
                    {t('booking.tax')} ({Math.round(quote.taxRate * 100)}%)
                  </dt>
                  <dd>{formatMoney(quote.taxAmount, quote.currency)}</dd>
                </div>
                <div className="flex justify-between border-t border-cynophel-navy/10 pt-3 text-base font-bold">
                  <dt>{t('booking.total')}</dt>
                  <dd className="text-cynophel-green-dark">
                    {formatMoney(quote.payableTotal ?? quote.totalPrice, quote.currency)}
                  </dd>
                </div>
                {quote.cynocashDiscount ? (
                  <div className="flex justify-between text-sm text-cynophel-green-dark">
                    <dt>{t('booking.cynocashDiscount')}</dt>
                    <dd>-{formatMoney(quote.cynocashDiscount, quote.currency)}</dd>
                  </div>
                ) : null}
                {user && (cynocashQuery.data?.balance ?? 0) >= 10 ? (
                  <div className="mt-4 rounded-xl bg-cynophel-surface p-3">
                    <p className="text-xs font-bold uppercase text-cynophel-muted">{t('booking.cynocashTitle')}</p>
                    <p className="mt-1 text-sm text-cynophel-navy">
                      {t('booking.cynocashBalance', { count: cynocashQuery.data?.balance ?? 0 })}
                    </p>
                    <input
                      type="number"
                      min={0}
                      max={cynocashQuery.data?.balance ?? 0}
                      step={10}
                      value={redeemPoints || ''}
                      onChange={(e) => setRedeemPoints(Number(e.target.value) || 0)}
                      placeholder={t('booking.cynocashPlaceholder')}
                      className="mt-2 w-full rounded-xl border border-cynophel-navy/15 px-3 py-2 text-sm"
                    />
                  </div>
                ) : null}
                {!quote.available ? (
                  <p className="text-sm text-red-600">{t('booking.unavailable')}</p>
                ) : null}
              </dl>
            ) : !quoteQuery.isLoading ? (
              <p className="mt-4 text-sm text-cynophel-muted">{t('booking.quoteMissing')}</p>
            ) : null}
          </section>
        ) : null}

        {step === 4 ? (
          <section className="space-y-4">
            <h2 className="text-lg font-semibold text-cynophel-navy">{t('booking.stepContact')}</h2>
            <Input label={t('booking.fullName')} value={contactName} onChange={(e) => setContactName(e.target.value)} />
            <Input label={t('booking.email')} type="email" value={contactEmail} onChange={(e) => setContactEmail(e.target.value)} />
            <Input label={t('booking.phone')} type="tel" value={contactPhone} onChange={(e) => setContactPhone(e.target.value)} />
          </section>
        ) : null}

        {step === 5 ? (
          <section className="space-y-4">
            <h2 className="text-lg font-semibold text-cynophel-navy">{t('booking.stepPayment')}</h2>
            <div className="grid gap-3 sm:grid-cols-2">
              <button
                type="button"
                onClick={() => setPaymentChannel('mobile_money')}
                className={`rounded-2xl border p-4 text-left ${
                  paymentChannel === 'mobile_money'
                    ? 'border-cynophel-green bg-cynophel-green/10'
                    : 'border-cynophel-navy/10'
                }`}
              >
                <p className="font-semibold text-cynophel-navy">{t('booking.mobileMoney')}</p>
                <p className="mt-1 text-sm text-cynophel-muted">{t('booking.mobileMoneyHint')}</p>
              </button>
              <button
                type="button"
                onClick={() => setPaymentChannel('card')}
                className={`rounded-2xl border p-4 text-left ${
                  paymentChannel === 'card'
                    ? 'border-cynophel-green bg-cynophel-green/10'
                    : 'border-cynophel-navy/10'
                }`}
              >
                <p className="font-semibold text-cynophel-navy">{t('booking.card')}</p>
                <p className="mt-1 text-sm text-cynophel-muted">{t('booking.cardHint')}</p>
              </button>
            </div>

            {paymentChannel === 'mobile_money' ? (
              <div className="grid gap-4 sm:grid-cols-2">
                <label className="block sm:col-span-2">
                  <span className="mb-1 block text-sm font-medium">{t('booking.provider')}</span>
                  <select
                    value={provider}
                    onChange={(e) => setProvider(e.target.value as MobileProvider)}
                    className="w-full rounded-xl border border-cynophel-navy/15 px-3 py-2 text-sm"
                  >
                    <option value="Mpesa">M-Pesa</option>
                    <option value="Tigo">Tigo Pesa</option>
                    <option value="Airtel">Airtel Money</option>
                    <option value="Halopesa">HaloPesa</option>
                    <option value="Azampesa">AzamPesa</option>
                  </select>
                </label>
                <Input
                  label={t('booking.walletPhone')}
                  type="tel"
                  value={phoneNumber}
                  onChange={(e) => setPhoneNumber(e.target.value)}
                  className="sm:col-span-2"
                />
              </div>
            ) : null}
          </section>
        ) : null}

        {step === 6 ? (
          <section className="text-center">
            <LoadingState />
            <p className="mt-4 text-sm text-cynophel-muted">{t('booking.processing')}</p>
          </section>
        ) : null}

        {step === 7 ? (
          <section className="text-center">
            <h2 className="text-xl font-bold text-cynophel-navy">{t('booking.confirmedTitle')}</h2>
            <p className="mt-2 text-cynophel-muted">{t('booking.confirmedBody')}</p>
            {bookingNumber ? (
              <p className="mt-4 text-2xl font-bold text-cynophel-green-dark">{bookingNumber}</p>
            ) : null}
            {checkoutMessage ? (
              <p className="mt-3 text-sm text-cynophel-muted">{checkoutMessage}</p>
            ) : null}
            <Button
              type="button"
              className="mt-6"
              onClick={() => router.push(bookingId ? `/book/confirmation/${bookingId}` : '/account/traveler')}
            >
              {t('booking.viewBooking')}
            </Button>
          </section>
        ) : null}

        {error ? <p className="mt-4 text-sm text-red-600">{error}</p> : null}

        {step < 6 && step !== 7 ? (
          <div className="mt-8 flex justify-between gap-3">
            <Button type="button" variant="outline" onClick={goBack} disabled={step === 1}>
              {t('booking.back')}
            </Button>
            <Button
              type="button"
              onClick={() => void goNext()}
              disabled={
                (step === 1 && (!startDate || (!endDate && !isSingleDate))) ||
                (step === 3 && !canContinueStep3) ||
                createBooking.isPending ||
                checkout.isPending
              }
            >
              {step === 5 ? t('booking.payNow') : t('booking.continue')}
            </Button>
          </div>
        ) : null}
      </div>
    </div>
  )
}
