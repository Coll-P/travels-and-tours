export type FlightCabinClass = 'economy' | 'premium_economy' | 'business' | 'first'

export interface FlightSearchPassenger {
  type: 'adult' | 'child' | 'infant_without_seat'
  age?: number
}

export interface FlightSearchInput {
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

export interface FlightBookInput {
  offerId: string
  passengers: FlightPassengerInput[]
  serviceIds?: string[]
  redeemPoints?: number
}

export interface FlightBookResult {
  bookingId: string
  bookingNumber: string
  duffelOrderId: string
  bookingReference: string | null
  status: string
  totalAmount: string
  totalCurrency: string
  offer: FlightOfferDetail
}
