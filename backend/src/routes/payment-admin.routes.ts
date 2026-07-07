import { Router } from 'express'
import {
  getPaymentDetail,
  getPaymentSummary,
  listPayments,
  paymentsToCsv,
  reconcilePayment,
  refundPayment,
  updatePaymentNotes,
} from '../services/payment-admin.service.js'
import type { PaymentLedgerFilters, PaymentLedgerStatus } from '../types/payment-admin.js'
import { requireAdmin, requireAdminModule, type AdminRequest } from '../middleware/admin.js'
import { logAdminAudit } from '../lib/admin-audit.js'

export const paymentAdminRouter = Router()

function paramId(value: string | string[]): string {
  return Array.isArray(value) ? value[0] : value
}

const VALID_TABS = new Set(['all', 'pending', 'paid', 'unreconciled', 'failed', 'refunded'])
const VALID_STATUSES = new Set(['pending', 'paid', 'failed', 'refunded', 'partial'])

function parseFilters(req: AdminRequest): PaymentLedgerFilters {
  const tab = typeof req.query.tab === 'string' && VALID_TABS.has(req.query.tab)
    ? (req.query.tab as PaymentLedgerFilters['tab'])
    : 'all'

  const status =
    typeof req.query.status === 'string' && VALID_STATUSES.has(req.query.status)
      ? (req.query.status as PaymentLedgerStatus)
      : undefined

  return {
    tab,
    status,
    from: typeof req.query.from === 'string' ? req.query.from : undefined,
    to: typeof req.query.to === 'string' ? req.query.to : undefined,
    search: typeof req.query.search === 'string' ? req.query.search : undefined,
    method: typeof req.query.method === 'string' ? req.query.method : undefined,
    limit: typeof req.query.limit === 'string' ? Number(req.query.limit) : undefined,
  }
}

paymentAdminRouter.use(requireAdmin)
paymentAdminRouter.use(requireAdminModule('payments', 'view'))

paymentAdminRouter.get('/summary', async (_req, res) => {
  try {
    const summary = await getPaymentSummary()
    res.json({ summary })
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Failed to load payment summary'
    res.status(500).json({ error: message })
  }
})

paymentAdminRouter.get('/ledger', async (req, res) => {
  try {
    const items = await listPayments(parseFilters(req))
    res.json({ items })
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Failed to load payment ledger'
    res.status(500).json({ error: message })
  }
})

paymentAdminRouter.get('/export', async (req, res) => {
  try {
    const items = await listPayments(parseFilters(req))
    const csv = paymentsToCsv(items)
    res.setHeader('Content-Type', 'text/csv; charset=utf-8')
    res.setHeader('Content-Disposition', 'attachment; filename="cynophel-payments.csv"')
    res.send(csv)
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Failed to export payments'
    res.status(500).json({ error: message })
  }
})

paymentAdminRouter.get('/:id', async (req, res) => {
  try {
    const item = await getPaymentDetail(paramId(req.params.id))
    res.json({ item })
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Payment not found'
    res.status(message === 'Payment not found' ? 404 : 500).json({ error: message })
  }
})

paymentAdminRouter.post('/:id/reconcile', requireAdminModule('payments', 'edit'), async (req: AdminRequest, res) => {
  try {
    const body = req.body as { admin_notes?: string }
    const item = await reconcilePayment(paramId(req.params.id), req.userId!, body.admin_notes)
    void logAdminAudit({
      actorId: req.userId!,
      actorEmail: req.userEmail,
      module: 'payments',
      action: 'reconcile',
      entityType: 'payment',
      entityId: item.id,
      summary: `Reconciled payment for booking ${item.bookings?.booking_number ?? item.booking_id}`,
    })
    res.json({ item })
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Failed to reconcile payment'
    res.status(400).json({ error: message })
  }
})

paymentAdminRouter.post('/:id/refund', requireAdminModule('payments', 'edit'), async (req: AdminRequest, res) => {
  try {
    const body = req.body as { reason?: string }
    if (!body.reason?.trim()) {
      return res.status(400).json({ error: 'Refund reason is required' })
    }
    const item = await refundPayment(paramId(req.params.id), req.userId!, body.reason)
    void logAdminAudit({
      actorId: req.userId!,
      actorEmail: req.userEmail,
      module: 'payments',
      action: 'refund',
      entityType: 'payment',
      entityId: item.id,
      summary: `Refunded payment for booking ${item.bookings?.booking_number ?? item.booking_id}`,
      metadata: { reason: body.reason.trim() },
    })
    res.json({ item })
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Failed to refund payment'
    res.status(400).json({ error: message })
  }
})

paymentAdminRouter.patch('/:id/notes', requireAdminModule('payments', 'edit'), async (req: AdminRequest, res) => {
  try {
    const body = req.body as { admin_notes?: string }
    const item = await updatePaymentNotes(paramId(req.params.id), body.admin_notes ?? '')
    void logAdminAudit({
      actorId: req.userId!,
      actorEmail: req.userEmail,
      module: 'payments',
      action: 'update_notes',
      entityType: 'payment',
      entityId: item.id,
      summary: `Updated payment notes for booking ${item.bookings?.booking_number ?? item.booking_id}`,
    })
    res.json({ item })
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Failed to update notes'
    res.status(400).json({ error: message })
  }
})
