import { Router } from 'express'
import { requireAuth, type AuthenticatedRequest } from '../middleware/auth.js'
import { requireAdmin } from '../middleware/admin.js'
import { buildQuote, createBooking } from '../services/booking/booking.service.js'
import {
  createAdminBlock,
  deleteAdminBlock,
  getBlockedDates,
} from '../services/booking/availability.service.js'
import { getUserCynocashBalance } from '../services/cynocash.service.js'
import { getSupabaseAdmin } from '../lib/supabase.js'
import type { BookableResourceType } from '../types/booking.js'

export const bookingsRouter = Router()

bookingsRouter.post('/quote', async (req, res) => {
  try {
    const { resourceType, resourceId, resourceSlug, startDate, endDate, adults, children, redeemPoints, userId } =
      req.body as {
      resourceType?: BookableResourceType
      resourceId?: string
      resourceSlug?: string
      startDate?: string
      endDate?: string
      adults?: number
      children?: number
      redeemPoints?: number
      userId?: string
    }

    if (!resourceType || !resourceId || !startDate || !endDate) {
      return res.status(400).json({ error: 'Missing required quote fields' })
    }

    const quote = await buildQuote({
      resourceType,
      resourceId,
      resourceSlug,
      startDate,
      endDate,
      adults: Number(adults ?? 1),
      children: Number(children ?? 0),
      redeemPoints: redeemPoints ? Number(redeemPoints) : undefined,
      userId,
    })

    return res.json({ ok: true, quote })
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Quote failed'
    return res.status(400).json({ ok: false, error: message })
  }
})

bookingsRouter.get('/cynocash/balance', requireAuth, async (req: AuthenticatedRequest, res) => {
  try {
    if (!req.userId) return res.status(401).json({ error: 'Authentication required' })
    const balance = await getUserCynocashBalance(req.userId)
    return res.json({ ok: true, balance })
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Could not load balance'
    return res.status(400).json({ ok: false, error: message })
  }
})

bookingsRouter.get('/availability/:resourceType/:resourceId', async (req, res) => {
  try {
    const resourceType = req.params.resourceType as BookableResourceType
    const resourceId = req.params.resourceId
    const from = String(req.query.from ?? new Date().toISOString().slice(0, 10))
    const to = String(
      req.query.to ??
        new Date(Date.now() + 180 * 24 * 60 * 60 * 1000).toISOString().slice(0, 10),
    )

    const blockedDates = await getBlockedDates(resourceType, resourceId, from, to)
    return res.json({ ok: true, blockedDates })
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Availability lookup failed'
    return res.status(400).json({ ok: false, error: message })
  }
})

bookingsRouter.post('/', requireAuth, async (req: AuthenticatedRequest, res) => {
  try {
    const body = req.body as {
      resourceType?: BookableResourceType
      resourceId?: string
      resourceSlug?: string
      startDate?: string
      endDate?: string
      adults?: number
      children?: number
      contactName?: string
      contactEmail?: string
      contactPhone?: string
      specialRequests?: string
      paymentChannel?: 'mobile_money' | 'card'
      redeemPoints?: number
    }

    if (!req.userId) return res.status(401).json({ error: 'Authentication required' })

    const quote = await buildQuote({
      resourceType: body.resourceType!,
      resourceId: body.resourceId!,
      resourceSlug: body.resourceSlug,
      startDate: body.startDate!,
      endDate: body.endDate!,
      adults: Number(body.adults ?? 1),
      children: Number(body.children ?? 0),
      redeemPoints: body.redeemPoints ? Number(body.redeemPoints) : undefined,
      userId: req.userId,
    })

    if (!quote.available) {
      return res.status(400).json({ ok: false, error: 'Selected dates are not available' })
    }

    const booking = await createBooking({
      resourceType: body.resourceType!,
      resourceId: quote.resourceId,
      startDate: body.startDate!,
      endDate: body.endDate!,
      adults: Number(body.adults ?? 1),
      children: Number(body.children ?? 0),
      userId: req.userId,
      contactName: body.contactName ?? req.userEmail ?? 'Guest',
      contactEmail: body.contactEmail ?? req.userEmail ?? '',
      contactPhone: body.contactPhone,
      specialRequests: body.specialRequests,
      paymentChannel: body.paymentChannel ?? 'mobile_money',
      redeemPoints: body.redeemPoints ? Number(body.redeemPoints) : undefined,
    })

    return res.status(201).json({ ok: true, booking })
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Booking failed'
    return res.status(400).json({ ok: false, error: message })
  }
})

bookingsRouter.get('/mine', requireAuth, async (req: AuthenticatedRequest, res) => {
  try {
    if (!req.userId) return res.status(401).json({ error: 'Authentication required' })

    const { data, error } = await getSupabaseAdmin()
      .from('bookings')
      .select('*')
      .eq('user_id', req.userId)
      .order('created_at', { ascending: false })

    if (error) throw error
    return res.json({ ok: true, bookings: data ?? [] })
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Could not load bookings'
    return res.status(400).json({ ok: false, error: message })
  }
})

bookingsRouter.post('/:bookingId/cancel-request', requireAuth, async (req: AuthenticatedRequest, res) => {
  try {
    if (!req.userId) return res.status(401).json({ error: 'Authentication required' })

    const { reason } = req.body as { reason?: string }
    const bookingId = req.params.bookingId

    const { data, error } = await getSupabaseAdmin()
      .from('cancellation_requests')
      .insert({
        booking_id: bookingId,
        user_id: req.userId,
        reason: reason ?? null,
      })
      .select('*')
      .single()

    if (error) throw error
    return res.status(201).json({ ok: true, request: data })
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Cancellation request failed'
    return res.status(400).json({ ok: false, error: message })
  }
})

bookingsRouter.post('/admin/blocks', requireAdmin, async (req: AuthenticatedRequest, res) => {
  try {
    const body = req.body as {
      resourceType?: BookableResourceType
      resourceId?: string
      startDate?: string
      endDate?: string
      blockReason?: 'maintenance' | 'admin_hold' | 'private'
      notes?: string
    }

    const block = await createAdminBlock({
      resourceType: body.resourceType!,
      resourceId: body.resourceId!,
      startDate: body.startDate!,
      endDate: body.endDate!,
      blockReason: body.blockReason ?? 'admin_hold',
      notes: body.notes,
      createdBy: req.userId!,
    })

    return res.status(201).json({ ok: true, block })
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Could not create block'
    return res.status(400).json({ ok: false, error: message })
  }
})

bookingsRouter.delete('/admin/blocks/:blockId', requireAdmin, async (req, res) => {
  try {
    const blockId = String(req.params.blockId)
    await deleteAdminBlock(blockId)
    return res.json({ ok: true })
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Could not delete block'
    return res.status(400).json({ ok: false, error: message })
  }
})
