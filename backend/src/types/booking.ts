export type BookableResourceType = 'property' | 'package' | 'tour' | 'safari'

export interface QuoteInput {
  resourceType: BookableResourceType
  resourceId: string
  resourceSlug?: string
  startDate: string
  endDate: string
  adults: number
  children: number
  redeemPoints?: number
  userId?: string
}

export interface QuoteResult {
  resourceType: BookableResourceType
  resourceId: string
  resourceName: string
  startDate: string
  endDate: string
  nights: number
  adults: number
  children: number
  guests: number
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

export interface CreateBookingInput extends QuoteInput {
  userId: string
  contactName: string
  contactEmail: string
  contactPhone?: string
  specialRequests?: string
  paymentChannel: 'mobile_money' | 'card'
  redeemPoints?: number
}

export type MobileProvider = 'Mpesa' | 'Tigo' | 'Airtel' | 'Halopesa' | 'Azampesa'

export interface AzamPayCheckoutInput {
  bookingId: string
  userId: string
  paymentChannel: 'mobile_money' | 'card'
  provider?: MobileProvider
  phoneNumber?: string
}
