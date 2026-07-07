import { Router } from 'express'
import { getAzamPayEnvironment, isAzamPayConfigured } from '../services/azampay/config.js'
import { generateAzamPayToken } from '../services/azampay/token.service.js'
import { handleAzamPayCallback, initiateAzamPayCheckout } from '../services/azampay/checkout.service.js'
import { requireAuth, type AuthenticatedRequest } from '../middleware/auth.js'
import { requireAdmin } from '../middleware/admin.js'
import { getSupabaseAdmin } from '../lib/supabase.js'
import type { AzamPayCheckoutInput, MobileProvider } from '../types/booking.js'

export const paymentsRouter = Router()

paymentsRouter.post('/azampay/token', async (_req, res) => {
  const allowRoute =
    process.env.NODE_ENV !== 'production' ||
    process.env.AZAMPAY_ENABLE_TOKEN_ROUTE === 'true'

  if (!allowRoute) {
    return res.status(404).json({ error: 'Not found' })
  }

  if (!isAzamPayConfigured()) {
    return res.status(503).json({
      error: 'AzamPay is not configured',
      hint: 'Set AZAMPAY_APP_NAME, AZAMPAY_CLIENT_ID, and AZAMPAY_CLIENT_SECRET in backend/.env',
    })
  }

  try {
    const result = await generateAzamPayToken()

    return res.json({
      ok: true,
      environment: getAzamPayEnvironment(),
      expiresAt: result.expiresAt?.toISOString() ?? null,
      tokenPreview: `${result.accessToken.slice(0, 12)}...`,
      accessToken: result.accessToken,
    })
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Unknown error'
    return res.status(502).json({
      ok: false,
      error: message,
    })
  }
})

paymentsRouter.post('/azampay-checkout', requireAuth, async (req: AuthenticatedRequest, res) => {
  try {
    if (!req.userId) return res.status(401).json({ error: 'Authentication required' })

    const body = req.body as {
      bookingId?: string
      paymentChannel?: 'mobile_money' | 'card'
      provider?: MobileProvider
      phoneNumber?: string
    }

    const result = await initiateAzamPayCheckout({
      bookingId: body.bookingId!,
      userId: req.userId,
      paymentChannel: body.paymentChannel ?? 'mobile_money',
      provider: body.provider,
      phoneNumber: body.phoneNumber,
    } satisfies AzamPayCheckoutInput)

    return res.json({ ok: true, ...result })
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Checkout failed'
    return res.status(400).json({ ok: false, error: message })
  }
})

paymentsRouter.post('/azampay-callback', async (req, res) => {
  try {
    const result = await handleAzamPayCallback(req.body)
    return res.json(result)
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Callback processing failed'
    return res.status(400).json({ ok: false, error: message })
  }
})

paymentsRouter.get('/ledger', requireAdmin, async (req, res) => {
  try {
    const status = req.query.status as string | undefined
    const from = req.query.from as string | undefined
    const to = req.query.to as string | undefined

    let query = getSupabaseAdmin()
      .from('payments')
      .select('*, bookings(booking_number, contact_name, contact_email, booking_type)')
      .order('created_at', { ascending: false })
      .limit(100)

    if (status) query = query.eq('status', status)
    if (from) query = query.gte('created_at', from)
    if (to) query = query.lte('created_at', to)

    const { data, error } = await query
    if (error) throw error

    return res.json({ ok: true, payments: data ?? [] })
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Could not load ledger'
    return res.status(400).json({ ok: false, error: message })
  }
})
