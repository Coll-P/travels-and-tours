export interface QuotePreview {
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

const TZ_VAT_RATE = 0.18

function nightsBetween(start: string, end: string): number {
  const startMs = Date.parse(start)
  const endMs = Date.parse(end)
  const diff = Math.round((endMs - startMs) / (1000 * 60 * 60 * 24))
  return Math.max(diff, 1)
}

export function computeLocalQuote(input: {
  startDate: string
  endDate: string
  adults: number
  children: number
  unitPrice: number
  currency: string
  pricingMode: 'per_night' | 'per_person'
  maxGuests: number
  blockedDates: string[]
}): QuotePreview {
  const guests = input.adults + input.children
  const nights = nightsBetween(input.startDate, input.endDate)

  let blocked = false
  if (input.blockedDates.length > 0) {
    const start = Date.parse(input.startDate)
    const end = Date.parse(input.endDate)
    for (let t = start; t <= end; t += 86400000) {
      const key = new Date(t).toISOString().slice(0, 10)
      if (input.blockedDates.includes(key)) {
        blocked = true
        break
      }
    }
  }

  const subtotal =
    input.pricingMode === 'per_night'
      ? input.unitPrice * nights
      : input.unitPrice * guests

  const taxAmount = Math.round(subtotal * TZ_VAT_RATE * 100) / 100
  const totalPrice = Math.round((subtotal + taxAmount) * 100) / 100

  return {
    startDate: input.startDate,
    endDate: input.endDate,
    nights,
    adults: input.adults,
    children: input.children,
    currency: input.currency,
    subtotal,
    taxAmount,
    taxRate: TZ_VAT_RATE,
    totalPrice,
    available: !blocked && guests <= input.maxGuests && input.endDate >= input.startDate,
  }
}

export function quoteErrorMessage(error: unknown): string {
  if (error instanceof TypeError && error.message.includes('fetch')) {
    return 'Cannot reach the booking API. Start the backend with: cd backend && npm run dev'
  }
  if (error instanceof Error) {
    if (error.message.includes('Supabase is not configured')) {
      return 'Backend is missing Supabase credentials. Add SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY to backend/.env'
    }
    return error.message
  }
  return 'Could not load pricing'
}
