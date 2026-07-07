import { randomUUID } from 'node:crypto'
import { getSupabaseAdmin } from '../../lib/supabase.js'
import { getAzamPayConfig } from './config.js'
import { getAzamPayAccessToken } from './token.service.js'
import { convertToTzs } from '../booking/booking.service.js'
import { getBookingForUser } from '../booking/booking.service.js'
import type { AzamPayCheckoutInput, MobileProvider } from '../../types/booking.js'

function normalizePhone(phone: string): string {
  const digits = phone.replace(/\D/g, '')
  if (digits.startsWith('255')) return digits
  if (digits.startsWith('0')) return `255${digits.slice(1)}`
  if (digits.length === 9) return `255${digits}`
  return digits
}

function mapProviderToMethod(provider: MobileProvider): string {
  const map: Record<MobileProvider, string> = {
    Mpesa: 'mpesa',
    Tigo: 'mpesa',
    Airtel: 'mpesa',
    Halopesa: 'mpesa',
    Azampesa: 'mpesa',
  }
  return map[provider]
}

async function azamPayFetch(path: string, body: Record<string, unknown>) {
  const config = getAzamPayConfig()
  const { accessToken } = await getAzamPayAccessToken()

  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    Accept: 'application/json',
    Authorization: `Bearer ${accessToken}`,
  }

  if (config.apiKey) {
    headers['X-API-KEY'] = config.apiKey
  }

  const response = await fetch(`${config.checkoutBaseUrl}${path}`, {
    method: 'POST',
    headers,
    body: JSON.stringify(body),
  })

  const text = await response.text()
  let payload: Record<string, unknown> = {}
  try {
    payload = JSON.parse(text) as Record<string, unknown>
  } catch {
    payload = { raw: text }
  }

  if (!response.ok) {
    const message =
      (typeof payload.message === 'string' && payload.message) ||
      (typeof payload.error === 'string' && payload.error) ||
      `AzamPay checkout failed (${response.status})`
    throw new Error(message)
  }

  return payload
}

export async function initiateAzamPayCheckout(input: AzamPayCheckoutInput) {
  const booking = await getBookingForUser(input.bookingId, input.userId)
  const externalId = randomUUID()
  const supabase = getSupabaseAdmin()

  const amountTzs = convertToTzs(Number(booking.total_price), String(booking.currency))

  const { data: payment, error: paymentError } = await supabase
    .from('payments')
    .insert({
      booking_id: booking.id,
      amount: booking.total_price,
      currency: booking.currency,
      method: input.paymentChannel === 'card' ? 'card' : mapProviderToMethod(input.provider ?? 'Mpesa'),
      status: 'pending',
      external_id: externalId,
      provider_label: input.provider ?? (input.paymentChannel === 'card' ? 'Card' : null),
      provider_response: {},
    })
    .select('*')
    .single()

  if (paymentError) throw paymentError

  if (input.paymentChannel === 'mobile_money') {
    if (!input.phoneNumber || !input.provider) {
      throw new Error('Phone number and mobile provider are required for mobile money')
    }

    const payload = await azamPayFetch('/azampay/mno/checkout', {
      accountNumber: normalizePhone(input.phoneNumber),
      amount: String(amountTzs),
      currency: 'TZS',
      externalId,
      provider: input.provider,
      additionalProperties: {
        bookingNumber: booking.booking_number,
      },
    })

    await supabase
      .from('payments')
      .update({
        provider_response: payload,
        transaction_id: String(payload.transactionId ?? payload.reference ?? externalId),
        azampay_transaction_id: String(payload.transactionId ?? payload.reference ?? ''),
      })
      .eq('id', payment.id)

    return {
      channel: 'mobile_money' as const,
      bookingId: booking.id,
      bookingNumber: booking.booking_number,
      paymentId: payment.id,
      externalId,
      amountTzs,
      provider: input.provider,
      status: 'pending',
      message: 'USSD push sent to handset. Complete payment on your phone.',
      providerResponse: payload,
    }
  }

  const config = getAzamPayConfig()
  const successUrl = `${process.env.FRONTEND_URL ?? 'http://localhost:3000'}/book/confirmation/${booking.id}`
  const failUrl = `${process.env.FRONTEND_URL ?? 'http://localhost:3000'}/book/confirmation/${booking.id}?status=failed`

  const payload = await azamPayFetch('/api/v1/Partner/PostCheckout', {
    appName: config.appName,
    clientId: config.clientId,
    vendorId: config.clientId,
    language: 'en',
    currency: booking.currency,
    externalId,
    requestOrigin: process.env.FRONTEND_URL ?? 'http://localhost:3000',
    redirectSuccessURL: successUrl,
    redirectFailURL: failUrl,
    vendorName: 'Cynophel Travel and Tours',
    amount: String(booking.total_price),
    cart: {
      items: [
        {
          name: String((booking.metadata as { resource_name?: string })?.resource_name ?? 'Booking'),
          quantity: 1,
          price: String(booking.total_price),
        },
      ],
    },
  })

  const checkoutUrl =
    (typeof payload.data === 'string' && payload.data) ||
    (typeof payload.checkoutUrl === 'string' && payload.checkoutUrl) ||
    (typeof payload.url === 'string' && payload.url) ||
    null

  await supabase
    .from('payments')
    .update({
      provider_response: payload,
      transaction_id: externalId,
    })
    .eq('id', payment.id)

  return {
    channel: 'card' as const,
    bookingId: booking.id,
    bookingNumber: booking.booking_number,
    paymentId: payment.id,
    externalId,
    checkoutUrl,
    status: 'pending',
    providerResponse: payload,
  }
}

export interface AzamPayCallbackPayload {
  externalId?: string
  reference?: string
  transactionstatus?: string
  transactionStatus?: string
  utilityref?: string
  operator?: string
  password?: string
  message?: string
}

export async function handleAzamPayCallback(body: AzamPayCallbackPayload) {
  const config = getAzamPayConfig()

  if (config.callbackPassword && body.password !== config.callbackPassword) {
    throw new Error('Invalid callback password')
  }

  const externalId = body.externalId ?? body.utilityref ?? body.reference
  if (!externalId) {
    throw new Error('Missing external reference in callback')
  }

  const statusRaw = (body.transactionstatus ?? body.transactionStatus ?? '').toLowerCase()
  const isSuccess = ['success', 'completed', 'paid'].includes(statusRaw)

  const supabase = getSupabaseAdmin()
  const { data: payment, error } = await supabase
    .from('payments')
    .select('*, bookings(*)')
    .eq('external_id', externalId)
    .maybeSingle()

  if (error) throw error
  if (!payment) throw new Error('Payment record not found for callback')

  await supabase
    .from('payments')
    .update({
      provider_response: body,
      azampay_transaction_id: body.reference ?? payment.azampay_transaction_id,
      provider_label: body.operator ?? payment.provider_label,
      status: isSuccess ? 'paid' : 'failed',
      paid_at: isSuccess ? new Date().toISOString() : null,
    })
    .eq('id', payment.id)

  const { confirmBooking, failBookingPayment } = await import('../booking/booking.service.js')

  if (isSuccess) {
    await confirmBooking(payment.booking_id, payment.id)
    return { ok: true, bookingId: payment.booking_id, status: 'confirmed' }
  }

  await failBookingPayment(payment.booking_id, payment.id)
  return { ok: true, bookingId: payment.booking_id, status: 'failed' }
}
