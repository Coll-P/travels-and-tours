import type { Offer, OfferSlice, OfferSliceSegment } from '@duffel/api/booking/Offers/OfferTypes'
import { randomUUID } from 'node:crypto'
import { getDuffelClient } from '../../lib/duffel.js'
import { getSupabaseAdmin } from '../../lib/supabase.js'
import { calculateRedeem, debitRedeemForBooking, getUserCynocashBalance } from '../cynocash.service.js'
import { notifyOnBookingConfirmed } from '../reminder.service.js'
import { CYNOCASH_EARN_FLIGHT } from '../../lib/cynocash-rules.js'
import type {
  FlightBookInput,
  FlightBookResult,
  FlightCabinClass,
  FlightOfferDetail,
  FlightOfferSummary,
  FlightSearchInput,
  FlightSegmentSummary,
  FlightSliceSummary,
} from '../../types/flight.js'

function parseIsoDurationMinutes(iso: string): number {
  const match = iso.match(/PT(?:(\d+)H)?(?:(\d+)M)?/)
  const hours = match?.[1] ? Number(match[1]) : 0
  const minutes = match?.[2] ? Number(match[2]) : 0
  return hours * 60 + minutes
}

function formatDuration(iso: string | null | undefined): string {
  if (!iso) return '—'
  const total = parseIsoDurationMinutes(iso)
  const hours = Math.floor(total / 60)
  const minutes = total % 60
  if (hours && minutes) return `${hours}h ${minutes}m`
  if (hours) return `${hours}h`
  return `${minutes}m`
}

function placeLabel(place: { iata_code?: string | null; name?: string }): { code: string; name: string } {
  return { code: place.iata_code ?? '', name: place.name ?? place.iata_code ?? '' }
}

function summarizeSegment(segment: OfferSliceSegment): FlightSegmentSummary {
  const origin = placeLabel(segment.origin)
  const destination = placeLabel(segment.destination)
  return {
    id: segment.id,
    originCode: origin.code,
    originName: origin.name,
    destinationCode: destination.code,
    destinationName: destination.name,
    departingAt: segment.departing_at,
    arrivingAt: segment.arriving_at,
    duration: formatDuration(segment.duration),
    airline: segment.marketing_carrier.name,
    airlineLogo: segment.marketing_carrier.logo_symbol_url ?? null,
    flightNumber: `${segment.marketing_carrier.iata_code ?? ''}${segment.marketing_carrier_flight_number}`,
    aircraft: segment.aircraft?.name ?? null,
  }
}

function summarizeSlice(slice: OfferSlice): FlightSliceSummary {
  const segments = slice.segments.map(summarizeSegment)
  const origin = placeLabel(slice.origin)
  const destination = placeLabel(slice.destination)
  return {
    originCode: origin.code,
    originName: origin.name,
    destinationCode: destination.code,
    destinationName: destination.name,
    duration: formatDuration(slice.duration),
    stops: Math.max(0, segments.length - 1),
    segments,
  }
}

function summarizeBaggage(offer: Offer): string[] {
  const lines: string[] = []
  for (const slice of offer.slices) {
    for (const segment of slice.segments) {
      for (const passenger of segment.passengers ?? []) {
        for (const bag of passenger.baggages ?? []) {
          const qty = bag.quantity ?? 1
          const type = bag.type?.replace(/_/g, ' ') ?? 'baggage'
          lines.push(`${qty}× ${type}`)
        }
      }
    }
  }
  return [...new Set(lines)]
}

export function normalizeOffer(offer: Offer, offerRequestId: string): FlightOfferDetail {
  const slices = offer.slices.map(summarizeSlice)
  return {
    id: offer.id,
    offerRequestId,
    owner: offer.owner.name,
    ownerLogo: offer.owner.logo_symbol_url ?? null,
    totalAmount: offer.total_amount,
    totalCurrency: offer.total_currency,
    baseAmount: offer.base_amount,
    taxAmount: offer.tax_amount,
    expiresAt: offer.expires_at,
    slices,
    passengerIds: offer.passengers.map((p) => p.id),
    cabinClass: offer.slices[0]?.fare_brand_name ?? offer.slices[0]?.segments[0]?.passengers?.[0]?.cabin_class ?? null,
    conditions: {
      changeAllowed: offer.conditions.change_before_departure?.allowed ?? null,
      refundAllowed: offer.conditions.refund_before_departure?.allowed ?? null,
    },
    baggage: summarizeBaggage(offer),
    passengers: offer.passengers.map((p) => ({ id: p.id, type: p.type ?? null, age: p.age ?? null })),
    identityDocumentsRequired: offer.passenger_identity_documents_required,
    availableServices: (offer.available_services ?? []).map((service) => ({
      id: service.id,
      type: service.type,
      name: service.type.replace(/_/g, ' '),
      totalAmount: service.total_amount,
      totalCurrency: service.total_currency,
    })),
  }
}

function toDuffelPassengers(passengers: FlightSearchInput['passengers']) {
  return passengers.map((p) => {
    if (p.type === 'adult') return { type: 'adult' as const }
    return { age: p.age ?? (p.type === 'infant_without_seat' ? 1 : 10) }
  })
}

export async function searchFlights(input: FlightSearchInput): Promise<{
  offerRequestId: string
  offers: FlightOfferSummary[]
}> {
  const duffel = getDuffelClient()
  const slices = [
    {
      origin: input.origin.trim().toUpperCase(),
      destination: input.destination.trim().toUpperCase(),
      departure_date: input.departureDate,
      departure_time: null,
      arrival_time: null,
    },
  ]

  if (input.returnDate) {
    slices.push({
      origin: input.destination.trim().toUpperCase(),
      destination: input.origin.trim().toUpperCase(),
      departure_date: input.returnDate,
      departure_time: null,
      arrival_time: null,
    })
  }

  const response = await duffel.offerRequests.create({
    slices,
    passengers: toDuffelPassengers(input.passengers),
    cabin_class: (input.cabinClass ?? 'economy') as FlightCabinClass,
    return_offers: true,
  })

  const offerRequestId = response.data.id
  const offers = (response.data.offers ?? []).map((offer) =>
    normalizeOffer(offer as Offer, offerRequestId),
  )

  return { offerRequestId, offers }
}

export async function getFlightOffer(offerId: string): Promise<FlightOfferDetail> {
  const duffel = getDuffelClient()
  const response = await duffel.offers.get(offerId, { return_available_services: true })
  return normalizeOffer(response.data, offerId)
}

export async function bookFlight(userId: string, input: FlightBookInput): Promise<FlightBookResult> {
  const duffel = getDuffelClient()
  const offer = await getFlightOffer(input.offerId)

  let cynocashRedeemed = 0
  let cynocashDiscount = 0
  let payableTotal = Number(offer.totalAmount)

  if (input.redeemPoints && input.redeemPoints > 0) {
    const balance = await getUserCynocashBalance(userId)
    const redeem = calculateRedeem(input.redeemPoints, balance, payableTotal)
    cynocashRedeemed = redeem.points
    cynocashDiscount = redeem.discountUsd
    payableTotal = redeem.payableUsd
  }

  const duffelPassengers = input.passengers.map((p) => ({
    id: p.offerPassengerId,
    title: p.title,
    given_name: p.givenName,
    family_name: p.familyName,
    born_on: p.bornOn,
    gender: p.gender,
    email: p.email,
    phone_number: p.phoneNumber,
    infant_passenger_id: p.infantPassengerId,
    identity_documents:
      p.passportNumber && p.passportIssuingCountry && p.passportExpiresOn
        ? [
            {
              type: 'passport' as const,
              unique_identifier: p.passportNumber,
              issuing_country_code: p.passportIssuingCountry,
              expires_on: p.passportExpiresOn,
            },
          ]
        : undefined,
  }))

  const orderResponse = await duffel.orders.create({
    type: 'instant',
    selected_offers: [input.offerId],
    passengers: duffelPassengers,
    services: (input.serviceIds ?? []).map((id) => ({ id, quantity: 1 })),
    payments: [
      {
        type: 'balance',
        amount: offer.totalAmount,
        currency: offer.totalCurrency,
      },
    ],
    metadata: {
      cynophel_user_id: userId,
    },
  })

  const order = orderResponse.data
  const bookingReference = order.booking_reference ?? null
  const firstSlice = offer.slices[0]
  const lastSlice = offer.slices[offer.slices.length - 1]
  const startDate = firstSlice?.segments[0]?.departingAt.slice(0, 10) ?? new Date().toISOString().slice(0, 10)
  const endDate = lastSlice?.segments[lastSlice.segments.length - 1]?.arrivingAt.slice(0, 10) ?? startDate

  const supabase = getSupabaseAdmin()
  const { data: booking, error } = await supabase
    .from('bookings')
    .insert({
      user_id: userId,
      booking_type: 'flight',
      reference_id: randomUUID(),
      start_date: startDate,
      end_date: endDate,
      guests: input.passengers.length,
      total_price: Number(offer.totalAmount),
      currency: offer.totalCurrency,
      status: 'confirmed',
      payment_status: 'paid',
      contact_name: `${input.passengers[0]?.givenName ?? ''} ${input.passengers[0]?.familyName ?? ''}`.trim(),
      contact_email: input.passengers[0]?.email,
      contact_phone: input.passengers[0]?.phoneNumber,
      confirmed_at: new Date().toISOString(),
      cynocash_redeemed_points: cynocashRedeemed || null,
      cynocash_discount: cynocashDiscount || null,
      metadata: {
        provider: 'duffel',
        duffel_order_id: order.id,
        duffel_offer_id: offer.id,
        booking_reference: bookingReference,
        offer,
        passengers: input.passengers,
        payable_total: payableTotal,
      },
    })
    .select('id, booking_number, reference_id')
    .single()

  if (error) throw new Error(error.message)

  if (cynocashRedeemed > 0) {
    await debitRedeemForBooking(userId, booking.id, cynocashRedeemed)
  }

  await supabase.from('cynocash_ledger').insert({
    user_id: userId,
    points: CYNOCASH_EARN_FLIGHT,
    reason: 'earn_flight_complete',
    booking_id: booking.id,
  })

  void notifyOnBookingConfirmed({
    id: booking.id,
    booking_number: booking.booking_number,
    booking_type: 'flight',
    reference_id: booking.reference_id as string,
    start_date: startDate,
    end_date: endDate,
    contact_email: input.passengers[0]?.email ?? '',
    contact_phone: input.passengers[0]?.phoneNumber ?? null,
    contact_name: `${input.passengers[0]?.givenName ?? ''} ${input.passengers[0]?.familyName ?? ''}`.trim() || 'Guest',
    metadata: {
      resource_name: `${firstSlice?.originCode} → ${lastSlice?.destinationCode} flight`,
      location: `${firstSlice?.originName ?? ''} to ${lastSlice?.destinationName ?? ''}`,
    },
    status: 'confirmed',
  })

  return {
    bookingId: booking.id,
    bookingNumber: booking.booking_number,
    duffelOrderId: order.id,
    bookingReference,
    status: 'confirmed',
    totalAmount: offer.totalAmount,
    totalCurrency: offer.totalCurrency,
    offer,
  }
}

export async function getFlightTicketHtml(bookingId: string, userId: string): Promise<string> {
  const supabase = getSupabaseAdmin()
  const { data, error } = await supabase
    .from('bookings')
    .select('booking_number, metadata, contact_name, start_date, end_date, total_price, currency')
    .eq('id', bookingId)
    .eq('user_id', userId)
    .eq('booking_type', 'flight')
    .maybeSingle()

  if (error) throw error
  if (!data) throw new Error('Flight booking not found')

  const meta = data.metadata as {
    booking_reference?: string
    offer?: FlightOfferDetail
    passengers?: Array<{ givenName: string; familyName: string }>
  }

  const pnr = meta.booking_reference ?? 'Pending'
  const offer = meta.offer
  const passengers = meta.passengers ?? []

  const legs = (offer?.slices ?? [])
    .flatMap((slice) => slice.segments)
    .map(
      (seg) =>
        `<tr><td>${seg.airline} ${seg.flightNumber}</td><td>${seg.originCode} → ${seg.destinationCode}</td><td>${new Date(seg.departingAt).toLocaleString()}</td><td>${new Date(seg.arrivingAt).toLocaleString()}</td></tr>`,
    )
    .join('')

  return `<!DOCTYPE html>
<html><head><meta charset="utf-8"><title>E-ticket ${data.booking_number}</title>
<style>body{font-family:Arial,sans-serif;max-width:720px;margin:40px auto;color:#0b1f33}
h1{font-size:22px}table{width:100%;border-collapse:collapse;margin-top:16px}
td,th{border:1px solid #ddd;padding:8px;text-align:left}.muted{color:#666;font-size:14px}</style></head>
<body>
<h1>Cynophel e-ticket</h1>
<p class="muted">Cynophel Consultancy Ltd · United Kingdom</p>
<p><strong>Booking:</strong> ${data.booking_number}<br><strong>PNR:</strong> ${pnr}<br><strong>Passenger:</strong> ${data.contact_name}</p>
<p><strong>Travel dates:</strong> ${data.start_date} – ${data.end_date}<br><strong>Total paid:</strong> ${data.total_price} ${data.currency}</p>
<h2>Itinerary</h2>
<table><thead><tr><th>Flight</th><th>Route</th><th>Departs</th><th>Arrives</th></tr></thead><tbody>${legs}</tbody></table>
<h2>Passengers</h2><ul>${passengers.map((p) => `<li>${p.givenName} ${p.familyName}</li>`).join('')}</ul>
<p class="muted">Present this document at check-in. Powered by Duffel.</p>
</body></html>`
}
