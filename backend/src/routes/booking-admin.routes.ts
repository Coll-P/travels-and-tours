import { Router } from 'express'
import {
  approveCancellationRequest,
  bookingsToCsv,
  getBookingDetail,
  getBookingSummary,
  listBookings,
  logBookingCommunication,
  rejectCancellationRequest,
  updateBookingNotes,
  updateBookingStatus,
} from '../services/booking-admin.service.js'
import type {
  BookingCommunicationInput,
  BookingLedgerFilters,
  BookingTab,
  UpdateBookingStatusInput,
} from '../types/booking-admin.js'
import type { BookingStatus, BookingType, PaymentStatus } from '../types/database.js'
import { requireAdmin, requireAdminModule, type AdminRequest } from '../middleware/admin.js'
import { logAdminAudit } from '../lib/admin-audit.js'

export const bookingAdminRouter = Router()

function paramId(value: string | string[]): string {
  return Array.isArray(value) ? value[0] : value
}

const VALID_TABS = new Set<BookingTab>([
  'all',
  'pending',
  'confirmed',
  'cancelled',
  'completed',
  'cancellations',
  'upcoming',
])

const VALID_STATUSES = new Set<BookingStatus>([
  'draft',
  'pending',
  'confirmed',
  'cancelled',
  'completed',
  'refunded',
])

const VALID_PAYMENT_STATUSES = new Set<PaymentStatus>([
  'pending',
  'paid',
  'failed',
  'refunded',
  'partial',
])

const VALID_BOOKING_TYPES = new Set<BookingType>([
  'property',
  'package',
  'safari',
  'tour',
  'flight',
  'event',
  'restaurant',
])

function parseFilters(req: AdminRequest): BookingLedgerFilters {
  const tab =
    typeof req.query.tab === 'string' && VALID_TABS.has(req.query.tab as BookingTab)
      ? (req.query.tab as BookingTab)
      : 'all'

  const status =
    typeof req.query.status === 'string' && VALID_STATUSES.has(req.query.status as BookingStatus)
      ? (req.query.status as BookingStatus)
      : undefined

  const payment_status =
    typeof req.query.payment_status === 'string' &&
    VALID_PAYMENT_STATUSES.has(req.query.payment_status as PaymentStatus)
      ? (req.query.payment_status as PaymentStatus)
      : undefined

  const booking_type =
    typeof req.query.booking_type === 'string' &&
    VALID_BOOKING_TYPES.has(req.query.booking_type as BookingType)
      ? (req.query.booking_type as BookingType)
      : undefined

  return {
    tab,
    status,
    payment_status,
    booking_type,
    from: typeof req.query.from === 'string' ? req.query.from : undefined,
    to: typeof req.query.to === 'string' ? req.query.to : undefined,
    search: typeof req.query.search === 'string' ? req.query.search : undefined,
    limit: typeof req.query.limit === 'string' ? Number(req.query.limit) : undefined,
  }
}

bookingAdminRouter.use(requireAdmin)
bookingAdminRouter.use(requireAdminModule('bookings', 'view'))

bookingAdminRouter.get('/summary', async (_req, res) => {
  try {
    const summary = await getBookingSummary()
    res.json({ summary })
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Failed to load booking summary'
    res.status(500).json({ error: message })
  }
})

bookingAdminRouter.get('/queue', async (req, res) => {
  try {
    const items = await listBookings(parseFilters(req))
    res.json({ items })
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Failed to load bookings'
    res.status(500).json({ error: message })
  }
})

bookingAdminRouter.get('/export', async (req, res) => {
  try {
    const items = await listBookings(parseFilters(req))
    const csv = bookingsToCsv(items)
    res.setHeader('Content-Type', 'text/csv; charset=utf-8')
    res.setHeader('Content-Disposition', 'attachment; filename="cynophel-bookings.csv"')
    res.send(csv)
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Failed to export bookings'
    res.status(500).json({ error: message })
  }
})

bookingAdminRouter.post(
  '/cancellation-requests/:requestId/approve',
  requireAdminModule('bookings', 'edit'),
  async (req: AdminRequest, res) => {
    try {
      const body = req.body as { admin_notes?: string }
      const item = await approveCancellationRequest(
        paramId(req.params.requestId),
        req.userId!,
        body.admin_notes,
      )
      void logAdminAudit({
        actorId: req.userId!,
        actorEmail: req.userEmail,
        module: 'bookings',
        action: 'approve_cancellation',
        entityType: 'booking',
        entityId: item.id,
        summary: `Approved cancellation for ${item.booking_number}`,
      })
      res.json({ item })
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Failed to approve cancellation'
      res.status(400).json({ error: message })
    }
  },
)

bookingAdminRouter.post(
  '/cancellation-requests/:requestId/reject',
  requireAdminModule('bookings', 'edit'),
  async (req: AdminRequest, res) => {
    try {
      const body = req.body as { admin_notes?: string }
      const item = await rejectCancellationRequest(paramId(req.params.requestId), body.admin_notes)
      void logAdminAudit({
        actorId: req.userId!,
        actorEmail: req.userEmail,
        module: 'bookings',
        action: 'reject_cancellation',
        entityType: 'booking',
        entityId: item.id,
        summary: `Rejected cancellation for ${item.booking_number}`,
      })
      res.json({ item })
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Failed to reject cancellation'
      res.status(400).json({ error: message })
    }
  },
)

bookingAdminRouter.get('/:id', async (req, res) => {
  try {
    const item = await getBookingDetail(paramId(req.params.id))
    res.json({ item })
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Booking not found'
    res.status(message === 'Booking not found' ? 404 : 500).json({ error: message })
  }
})

bookingAdminRouter.patch('/:id/status', requireAdminModule('bookings', 'edit'), async (req: AdminRequest, res) => {
  try {
    const body = req.body as UpdateBookingStatusInput
    if (!body.status || !VALID_STATUSES.has(body.status)) {
      return res.status(400).json({ error: 'Valid status is required' })
    }
    const item = await updateBookingStatus(paramId(req.params.id), body, req.userId!)
    void logAdminAudit({
      actorId: req.userId!,
      actorEmail: req.userEmail,
      module: 'bookings',
      action: 'update_status',
      entityType: 'booking',
      entityId: item.id,
      summary: `Changed booking ${item.booking_number} status to ${body.status}`,
      metadata: { status: body.status, note: body.admin_note ?? null },
    })
    res.json({ item })
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Failed to update booking status'
    res.status(400).json({ error: message })
  }
})

bookingAdminRouter.patch('/:id/notes', requireAdminModule('bookings', 'edit'), async (req: AdminRequest, res) => {
  try {
    const body = req.body as { admin_notes?: string }
    const item = await updateBookingNotes(paramId(req.params.id), body.admin_notes ?? '')
    res.json({ item })
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Failed to update notes'
    res.status(400).json({ error: message })
  }
})

bookingAdminRouter.post('/:id/communicate', requireAdminModule('bookings', 'edit'), async (req: AdminRequest, res) => {
  try {
    const body = req.body as BookingCommunicationInput
    if (!body.channel || !['email', 'whatsapp'].includes(body.channel)) {
      return res.status(400).json({ error: 'Valid channel (email or whatsapp) is required' })
    }
    if (!body.message?.trim()) {
      return res.status(400).json({ error: 'Message is required' })
    }
    const item = await logBookingCommunication(paramId(req.params.id), req.userId!, body)
    void logAdminAudit({
      actorId: req.userId!,
      actorEmail: req.userEmail,
      module: 'bookings',
      action: 'communicate',
      entityType: 'booking',
      entityId: item.id,
      summary: `Logged ${body.channel} communication for ${item.booking_number}`,
    })
    res.json({ item })
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Failed to log communication'
    res.status(400).json({ error: message })
  }
})
