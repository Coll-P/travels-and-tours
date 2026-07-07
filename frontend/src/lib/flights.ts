import { apiFetch } from '@/lib/api'

export type FlightCabinClass = 'economy' | 'premium_economy' | 'business' | 'first'

export interface FlightSearchPassenger {
  type: 'adult' | 'child' | 'infant_without_seat'
  age?: number
}

export interface FlightSearchParams {
  origin: string
  destination: string
  departureDate: string
  returnDate?: string
  passengers: FlightSearchPassenger[]
  cabinClass?: FlightCabinClass
}

export interface FlightSegmentSummary {
  id: string
  originCode: string
  originName: string
  destinationCode: string
  destinationName: string
  departingAt: string
  arrivingAt: string
  duration: string
  airline: string
  airlineLogo?: string | null
  flightNumber: string
  aircraft?: string | null
}

export interface FlightSliceSummary {
  originCode: string
  originName: string
  destinationCode: string
  destinationName: string
  duration: string
  stops: number
  segments: FlightSegmentSummary[]
}

export interface FlightOfferSummary {
  id: string
  offerRequestId: string
  owner: string
  ownerLogo?: string | null
  totalAmount: string
  totalCurrency: string
  baseAmount: string
  taxAmount: string | null
  expiresAt: string
  slices: FlightSliceSummary[]
  passengerIds: string[]
  cabinClass?: string | null
  conditions?: {
    changeAllowed?: boolean | null
    refundAllowed?: boolean | null
  }
  baggage?: string[]
}

export interface FlightOfferDetail extends FlightOfferSummary {
  passengers: Array<{ id: string; type?: string | null; age?: number | null }>
  identityDocumentsRequired: boolean
  availableServices: Array<{
    id: string
    type: string
    name: string
    totalAmount: string
    totalCurrency: string
  }>
}

export interface FlightPassengerInput {
  offerPassengerId: string
  title: 'mr' | 'mrs' | 'ms' | 'miss' | 'dr'
  givenName: string
  familyName: string
  bornOn: string
  gender: 'm' | 'f'
  email: string
  phoneNumber: string
  passportNumber?: string
  passportIssuingCountry?: string
  passportExpiresOn?: string
  nationality?: string
  infantPassengerId?: string
}

export const POPULAR_AIRPORTS = [
  { code: 'DAR', label: 'Dar es Salaam (DAR)' },
  { code: 'JRO', label: 'Kilimanjaro (JRO)' },
  { code: 'ZNZ', label: 'Zanzibar (ZNZ)' },
  { code: 'NBO', label: 'Nairobi (NBO)' },
  { code: 'JNB', label: 'Johannesburg (JNB)' },
  { code: 'ADD', label: 'Addis Ababa (ADD)' },
  { code: 'LHR', label: 'London Heathrow (LHR)' },
  { code: 'DXB', label: 'Dubai (DXB)' },
]

export function formatFlightTime(iso: string): string {
  return new Date(iso).toLocaleString(undefined, {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
    hour: '2-digit',
    minute: '2-digit',
  })
}

export function formatMoney(amount: string, currency: string): string {
  const value = Number(amount)
  if (Number.isNaN(value)) return `${amount} ${currency}`
  return new Intl.NumberFormat(undefined, { style: 'currency', currency }).format(value)
}

export function totalDurationMinutes(offer: FlightOfferSummary): number {
  return offer.slices.reduce((sum, slice) => {
    const match = slice.duration.match(/(\d+)h|(\d+)m/g)
    if (!match) return sum
    let mins = 0
    for (const part of match) {
      if (part.endsWith('h')) mins += Number(part) * 60
      if (part.endsWith('m')) mins += Number(part)
    }
    return sum + mins
  }, 0)
}

export async function searchFlights(params: FlightSearchParams) {
  return apiFetch<{ offerRequestId: string; offers: FlightOfferSummary[] }>('/api/v1/flights/search', {
    method: 'POST',
    body: JSON.stringify(params),
  })
}

export async function getFlightOffer(offerId: string) {
  return apiFetch<{ offer: FlightOfferDetail }>(`/api/v1/flights/offers/${offerId}`)
}

export async function bookFlight(
  input: {
    offerId: string
    passengers: FlightPassengerInput[]
    serviceIds?: string[]
    redeemPoints?: number
  },
  accessToken: string,
) {
  return apiFetch<{ booking: {
    bookingId: string
    bookingNumber: string
    duffelOrderId: string
    bookingReference: string | null
    status: string
    totalAmount: string
    totalCurrency: string
  } }>('/api/v1/flights/book', {
    method: 'POST',
    accessToken,
    body: JSON.stringify(input),
  })
}

export function getFlightTicketUrl(bookingId: string): string {
  const base = process.env.NEXT_PUBLIC_API_BASE_URL ?? 'http://localhost:3001'
  return `${base.replace(/\/$/, '')}/api/v1/flights/ticket/${bookingId}`
}
