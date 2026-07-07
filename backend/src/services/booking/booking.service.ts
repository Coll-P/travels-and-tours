import { getSupabaseAdmin } from '../../lib/supabase.js'
import { isRangeAvailable, nightsBetween } from './availability.service.js'
import type { CreateBookingInput, QuoteInput, QuoteResult } from '../../types/booking.js'
import {
  calculateRedeem,
  debitRedeemForBooking,
  getUserCynocashBalance,
} from '../cynocash.service.js'

const TZ_VAT_RATE = Number(process.env.TZ_VAT_RATE ?? '0.18')
const USD_TO_TZS = Number(process.env.EXCHANGE_RATE_USD_TZS ?? '2500')

function parsePackagePrice(value: string): number {
  const match = value.replace(/,/g, '').match(/(\d+(?:\.\d+)?)/)
  return match ? Number(match[1]) : 0
}

function parseMaxGuests(value: string | null | undefined, fallback: number): number {
  if (!value) return fallback
  const match = value.replace(/,/g, '').match(/(\d+)/)
  return match ? Number(match[1]) : fallback
}

async function loadResource(resourceType: QuoteInput['resourceType'], resourceId: string, resourceSlug?: string) {
  const supabase = getSupabaseAdmin()

  if (resourceType === 'property') {
    let query = supabase
      .from('properties')
      .select('id, name, price_per_night, currency, max_guests, available, published')
      .eq('published', true)

    const byId = await query.eq('id', resourceId).maybeSingle()
    if (byId.error) throw byId.error
    if (byId.data) {
      const data = byId.data
      if (!data.available) throw new Error('Property is not available')
      return {
        id: data.id as string,
        name: data.name as string,
        unitPrice: Number(data.price_per_night),
        currency: (data.currency as string) ?? 'USD',
        maxGuests: Number(data.max_guests ?? 10),
        pricingMode: 'per_night' as const,
      }
    }

    if (resourceSlug) {
      const bySlug = await supabase
        .from('properties')
        .select('id, name, price_per_night, currency, max_guests, available, published')
        .eq('slug', resourceSlug)
        .eq('published', true)
        .maybeSingle()
      if (bySlug.error) throw bySlug.error
      if (bySlug.data) {
        const data = bySlug.data
        if (!data.available) throw new Error('Property is not available')
        return {
          id: data.id as string,
          name: data.name as string,
          unitPrice: Number(data.price_per_night),
          currency: (data.currency as string) ?? 'USD',
          maxGuests: Number(data.max_guests ?? 10),
          pricingMode: 'per_night' as const,
        }
      }
    }

    throw new Error('Property is not available')
  }

  if (resourceType === 'safari') {
    const columns =
      'id, title, price, price_display, currency, group_size, max_group_size, duration_days, published'
    const byId = await supabase
      .from('safaris')
      .select(columns)
      .eq('id', resourceId)
      .eq('published', true)
      .maybeSingle()
    if (byId.error) throw byId.error

    let row = byId.data
    if (!row && resourceSlug) {
      const bySlug = await supabase
        .from('safaris')
        .select(columns)
        .eq('slug', resourceSlug)
        .eq('published', true)
        .maybeSingle()
      if (bySlug.error) throw bySlug.error
      row = bySlug.data
    }

    if (!row) throw new Error('Safari is not available')

    const unitPrice = row.price != null ? Number(row.price) : parsePackagePrice(String(row.price_display ?? '0'))
    return {
      id: row.id as string,
      name: row.title as string,
      unitPrice,
      currency: (row.currency as string) ?? 'USD',
      maxGuests: row.max_group_size != null ? Number(row.max_group_size) : parseMaxGuests(row.group_size as string | null, 12),
      pricingMode: 'per_person' as const,
    }
  }

  if (resourceType === 'tour') {
    const columns = 'id, title, price, price_display, currency, group_size, published'
    const byId = await supabase
      .from('tours')
      .select(columns)
      .eq('id', resourceId)
      .eq('published', true)
      .maybeSingle()
    if (byId.error) throw byId.error

    let row = byId.data
    if (!row && resourceSlug) {
      const bySlug = await supabase
        .from('tours')
        .select(columns)
        .eq('slug', resourceSlug)
        .eq('published', true)
        .maybeSingle()
      if (bySlug.error) throw bySlug.error
      row = bySlug.data
    }

    if (!row) throw new Error('Tour is not available')

    const unitPrice = row.price != null ? Number(row.price) : parsePackagePrice(String(row.price_display ?? '0'))
    return {
      id: row.id as string,
      name: row.title as string,
      unitPrice,
      currency: (row.currency as string) ?? 'USD',
      maxGuests: parseMaxGuests(row.group_size as string | null, 20),
      pricingMode: 'per_person' as const,
    }
  }

  let pkgQuery = supabase
    .from('packages')
    .select('id, title, price_per_person, published')
    .eq('published', true)

  const byId = await pkgQuery.eq('id', resourceId).maybeSingle()
  if (byId.error) throw byId.error
  if (byId.data) {
    return {
      id: byId.data.id as string,
      name: byId.data.title as string,
      unitPrice: parsePackagePrice(String(byId.data.price_per_person)),
      currency: 'USD',
      maxGuests: 20,
      pricingMode: 'per_person' as const,
    }
  }

  if (resourceSlug) {
    const bySlug = await supabase
      .from('packages')
      .select('id, title, price_per_person, published')
      .eq('slug', resourceSlug)
      .eq('published', true)
      .maybeSingle()
    if (bySlug.error) throw bySlug.error
    if (bySlug.data) {
      return {
        id: bySlug.data.id as string,
        name: bySlug.data.title as string,
        unitPrice: parsePackagePrice(String(bySlug.data.price_per_person)),
        currency: 'USD',
        maxGuests: 20,
        pricingMode: 'per_person' as const,
      }
    }
  }

  throw new Error('Package is not available')
}

export function convertToTzs(amount: number, currency: string): number {
  if (currency === 'TZS') return Math.round(amount)
  return Math.round(amount * USD_TO_TZS)
}

export async function buildQuote(input: QuoteInput): Promise<QuoteResult> {
  const resource = await loadResource(input.resourceType, input.resourceId, input.resourceSlug)
  const guests = input.adults + input.children

  if (guests > resource.maxGuests) {
    throw new Error(`Maximum ${resource.maxGuests} guests allowed`)
  }

  if (input.endDate < input.startDate) {
    throw new Error('End date must be on or after start date')
  }

  // Tours are per-person, single-day experiences with no overnight availability
  // calendar, so they are always bookable for any chosen date.
  const available =
    input.resourceType === 'tour' || input.resourceType === 'safari'
      ? true
      : await isRangeAvailable(
          input.resourceType,
          input.resourceId,
          input.startDate,
          input.endDate,
        )

  const nights = nightsBetween(input.startDate, input.endDate)
  const subtotal =
    resource.pricingMode === 'per_night'
      ? resource.unitPrice * nights
      : resource.unitPrice * guests

  const taxAmount = Math.round(subtotal * TZ_VAT_RATE * 100) / 100
  const grossTotal = Math.round((subtotal + taxAmount) * 100) / 100

  let cynocashRedeemed = 0
  let cynocashDiscount = 0
  let payableTotal = grossTotal
  let cynocashBalance: number | undefined

  if (input.userId && input.redeemPoints && input.redeemPoints > 0) {
    cynocashBalance = await getUserCynocashBalance(input.userId)
    const redeem = calculateRedeem(input.redeemPoints, cynocashBalance, grossTotal)
    cynocashRedeemed = redeem.points
    cynocashDiscount = redeem.discountUsd
    payableTotal = redeem.payableUsd
  }

  return {
    resourceType: input.resourceType,
    resourceId: resource.id,
    resourceName: resource.name,
    startDate: input.startDate,
    endDate: input.endDate,
    nights,
    adults: input.adults,
    children: input.children,
    guests,
    currency: resource.currency,
    subtotal,
    taxAmount,
    taxRate: TZ_VAT_RATE,
    totalPrice: grossTotal,
    available,
    cynocashRedeemed: cynocashRedeemed || undefined,
    cynocashDiscount: cynocashDiscount || undefined,
    payableTotal: cynocashRedeemed ? payableTotal : undefined,
    cynocashBalance,
  }
}

export async function createBooking(input: CreateBookingInput) {
  const quote = await buildQuote({ ...input, userId: input.userId })
  if (!quote.available) {
    throw new Error('Selected dates are no longer available')
  }

  const redeemPoints = quote.cynocashRedeemed ?? 0
  const cynocashDiscount = quote.cynocashDiscount ?? 0
  const payableTotal = quote.payableTotal ?? quote.totalPrice

  const supabase = getSupabaseAdmin()
  const { data, error } = await supabase
    .from('bookings')
    .insert({
      user_id: input.userId,
      booking_type: input.resourceType,
      reference_id: input.resourceId,
      start_date: input.startDate,
      end_date: input.endDate,
      guests: quote.guests,
      adults: input.adults,
      children: input.children,
      subtotal: quote.subtotal,
      tax_amount: quote.taxAmount,
      total_price: payableTotal,
      cynocash_redeemed_points: redeemPoints,
      cynocash_discount: cynocashDiscount,
      currency: quote.currency,
      status: 'pending',
      payment_status: 'pending',
      payment_channel: input.paymentChannel,
      contact_name: input.contactName,
      contact_email: input.contactEmail,
      contact_phone: input.contactPhone ?? null,
      special_requests: input.specialRequests ?? null,
      metadata: {
        resource_name: quote.resourceName,
        tax_rate: quote.taxRate,
        nights: quote.nights,
        gross_total: quote.totalPrice,
        cynocash_redeemed: redeemPoints,
        cynocash_discount: cynocashDiscount,
      },
    })
    .select('*')
    .single()

  if (error) throw error
  return data
}

export async function getBookingForUser(bookingId: string, userId: string) {
  const supabase = getSupabaseAdmin()
  const { data, error } = await supabase
    .from('bookings')
    .select('*')
    .eq('id', bookingId)
    .eq('user_id', userId)
    .maybeSingle()

  if (error) throw error
  if (!data) throw new Error('Booking not found')
  return data
}

export async function confirmBooking(bookingId: string, paymentId: string) {
  const supabase = getSupabaseAdmin()
  const now = new Date().toISOString()

  const { data: existing, error: fetchError } = await supabase
    .from('bookings')
    .select('*')
    .eq('id', bookingId)
    .single()

  if (fetchError) throw fetchError

  const redeemPoints = Number(existing.cynocash_redeemed_points ?? 0)
  if (redeemPoints > 0) {
    await debitRedeemForBooking(existing.user_id as string, bookingId, redeemPoints)
  }

  const { data, error } = await supabase
    .from('bookings')
    .update({
      status: 'confirmed',
      payment_status: 'paid',
      confirmed_at: now,
    })
    .eq('id', bookingId)
    .select('*')
    .single()

  if (error) throw error

  await supabase
    .from('payments')
    .update({ status: 'paid', paid_at: now })
    .eq('id', paymentId)

  const metadata = (existing.metadata as Record<string, unknown> | null) ?? {}
  const { notifyOnBookingConfirmed } = await import('../reminder.service.js')
  void notifyOnBookingConfirmed({
    id: existing.id as string,
    booking_number: String(existing.booking_number),
    booking_type: String(existing.booking_type),
    reference_id: String(existing.reference_id),
    start_date: String(existing.start_date),
    end_date: (existing.end_date as string | null) ?? null,
    contact_email: String(existing.contact_email ?? ''),
    contact_phone: (existing.contact_phone as string | null) ?? null,
    contact_name: String(existing.contact_name ?? 'Guest'),
    metadata,
    status: 'confirmed',
  })

  return data
}

export async function failBookingPayment(bookingId: string, paymentId: string) {
  const supabase = getSupabaseAdmin()

  await supabase.from('payments').update({ status: 'failed' }).eq('id', paymentId)
  await supabase
    .from('bookings')
    .update({ payment_status: 'failed', status: 'cancelled', cancelled_at: new Date().toISOString() })
    .eq('id', bookingId)
}
