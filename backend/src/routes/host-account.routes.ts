import { Router } from 'express'
import {
  approveHostAccount,
  banHostAccount,
  getHostAccountDetail,
  listActiveHostAccounts,
  listHostAccountAlerts,
  listPendingHostAccounts,
  listRestrictedHostAccounts,
  markHostSubscriptionUnpaid,
  rejectHostBusiness,
  rejectHostIdentity,
  rejectHostLicence,
  sendLicenceReminder,
  suspendHostAccount,
  verifyHostBusiness,
  verifyHostIdentity,
  verifyHostLicence,
  verifyHostSubscription,
} from '../services/host-account.service.js'
import {
  HOST_ACCOUNT_STATUSES,
  HOST_SUBSCRIPTION_TIERS,
  type HostSubscriptionTier,
} from '../types/host-account.js'
import { requireAdmin, requireAdminModule, type AdminRequest } from '../middleware/admin.js'

export const hostAccountRouter = Router()

function paramId(value: string | string[]): string {
  return Array.isArray(value) ? value[0] : value
}

hostAccountRouter.use(requireAdmin)
hostAccountRouter.use(requireAdminModule('host_accounts', 'view'))

hostAccountRouter.get('/meta', (_req, res) => {
  res.json({
    accountStatuses: HOST_ACCOUNT_STATUSES,
    subscriptionTiers: HOST_SUBSCRIPTION_TIERS,
  })
})

hostAccountRouter.get('/pending', async (_req, res) => {
  try {
    const items = await listPendingHostAccounts()
    res.json({ items })
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Failed to load pending hosts'
    res.status(500).json({ error: message })
  }
})

hostAccountRouter.get('/active', async (req, res) => {
  try {
    const search = typeof req.query.search === 'string' ? req.query.search : undefined
    const items = await listActiveHostAccounts(search)
    res.json({ items })
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Failed to load active hosts'
    res.status(500).json({ error: message })
  }
})

hostAccountRouter.get('/restricted', async (_req, res) => {
  try {
    const items = await listRestrictedHostAccounts()
    res.json({ items })
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Failed to load restricted hosts'
    res.status(500).json({ error: message })
  }
})

hostAccountRouter.get('/alerts', async (_req, res) => {
  try {
    const alerts = await listHostAccountAlerts()
    res.json(alerts)
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Failed to load alerts'
    res.status(500).json({ error: message })
  }
})

hostAccountRouter.get('/:id', async (req, res) => {
  try {
    const item = await getHostAccountDetail(paramId(req.params.id))
    if (!item) return res.status(404).json({ error: 'Host account not found' })
    res.json({ item })
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Failed to load host account'
    res.status(500).json({ error: message })
  }
})

hostAccountRouter.post(
  '/:id/identity/verify',
  requireAdminModule('host_accounts', 'edit'),
  async (req: AdminRequest, res) => {
    try {
      if (!req.userId) return res.status(401).json({ error: 'Authentication required' })
      const item = await verifyHostIdentity(paramId(req.params.id), req.userId)
      res.json({ item })
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Failed to verify identity'
      res.status(500).json({ error: message })
    }
  },
)

hostAccountRouter.post(
  '/:id/identity/reject',
  requireAdminModule('host_accounts', 'edit'),
  async (req: AdminRequest, res) => {
    try {
      if (!req.userId) return res.status(401).json({ error: 'Authentication required' })
      const body = req.body as { note?: string }
      const item = await rejectHostIdentity(paramId(req.params.id), req.userId, body.note)
      res.json({ item })
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Failed to reject identity'
      res.status(500).json({ error: message })
    }
  },
)

hostAccountRouter.post(
  '/:id/business/verify',
  requireAdminModule('host_accounts', 'edit'),
  async (req: AdminRequest, res) => {
    try {
      if (!req.userId) return res.status(401).json({ error: 'Authentication required' })
      const item = await verifyHostBusiness(paramId(req.params.id), req.userId)
      res.json({ item })
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Failed to verify business registration'
      res.status(500).json({ error: message })
    }
  },
)

hostAccountRouter.post(
  '/:id/business/reject',
  requireAdminModule('host_accounts', 'edit'),
  async (req: AdminRequest, res) => {
    try {
      if (!req.userId) return res.status(401).json({ error: 'Authentication required' })
      const body = req.body as { note?: string }
      const item = await rejectHostBusiness(paramId(req.params.id), req.userId, body.note)
      res.json({ item })
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Failed to reject business registration'
      res.status(500).json({ error: message })
    }
  },
)

hostAccountRouter.post(
  '/:id/licence/verify',
  requireAdminModule('host_accounts', 'edit'),
  async (req: AdminRequest, res) => {
    try {
      if (!req.userId) return res.status(401).json({ error: 'Authentication required' })
      const body = req.body as { tourism_licence_number?: string; tourism_licence_expiry?: string }
      const item = await verifyHostLicence(paramId(req.params.id), req.userId, body)
      res.json({ item })
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Failed to verify licence'
      res.status(500).json({ error: message })
    }
  },
)

hostAccountRouter.post(
  '/:id/licence/reject',
  requireAdminModule('host_accounts', 'edit'),
  async (req: AdminRequest, res) => {
    try {
      if (!req.userId) return res.status(401).json({ error: 'Authentication required' })
      const body = req.body as { note?: string }
      const item = await rejectHostLicence(paramId(req.params.id), req.userId, body.note)
      res.json({ item })
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Failed to reject licence'
      res.status(500).json({ error: message })
    }
  },
)

hostAccountRouter.post(
  '/:id/subscription/verify',
  requireAdminModule('host_accounts', 'edit'),
  async (req: AdminRequest, res) => {
    try {
      if (!req.userId) return res.status(401).json({ error: 'Authentication required' })
      const body = req.body as {
        subscription_tier?: string
        subscription_amount?: number
        subscription_currency?: string
        subscription_paid_at?: string
        subscription_renews_at?: string
        subscription_payment_method?: string
      }
      const item = await verifyHostSubscription(paramId(req.params.id), req.userId, {
        subscription_tier: body.subscription_tier as HostSubscriptionTier | undefined,
        subscription_amount: body.subscription_amount,
        subscription_currency: body.subscription_currency,
        subscription_paid_at: body.subscription_paid_at,
        subscription_renews_at: body.subscription_renews_at,
        subscription_payment_method: body.subscription_payment_method,
      })
      res.json({ item })
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Failed to verify subscription'
      res.status(500).json({ error: message })
    }
  },
)

hostAccountRouter.post(
  '/:id/subscription/unpaid',
  requireAdminModule('host_accounts', 'edit'),
  async (req: AdminRequest, res) => {
    try {
      const item = await markHostSubscriptionUnpaid(paramId(req.params.id))
      res.json({ item })
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Failed to mark subscription unpaid'
      res.status(500).json({ error: message })
    }
  },
)

hostAccountRouter.post(
  '/:id/approve',
  requireAdminModule('host_accounts', 'edit'),
  async (req: AdminRequest, res) => {
    try {
      if (!req.userId) return res.status(401).json({ error: 'Authentication required' })
      const body = req.body as { admin_notes?: string }
      const item = await approveHostAccount(paramId(req.params.id), req.userId, body.admin_notes)
      res.json({ item })
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Failed to approve host account'
      res.status(400).json({ error: message })
    }
  },
)

hostAccountRouter.post(
  '/:id/suspend',
  requireAdminModule('host_accounts', 'edit'),
  async (req: AdminRequest, res) => {
    try {
      if (!req.userId) return res.status(401).json({ error: 'Authentication required' })
      const body = req.body as { reason?: string }
      if (!body.reason?.trim()) return res.status(400).json({ error: 'reason is required' })
      const item = await suspendHostAccount(paramId(req.params.id), req.userId, body.reason.trim())
      res.json({ item })
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Failed to suspend host'
      res.status(500).json({ error: message })
    }
  },
)

hostAccountRouter.post(
  '/:id/ban',
  requireAdminModule('host_accounts', 'edit'),
  async (req: AdminRequest, res) => {
    try {
      if (!req.userId) return res.status(401).json({ error: 'Authentication required' })
      const body = req.body as { reason?: string }
      if (!body.reason?.trim()) return res.status(400).json({ error: 'reason is required' })
      const item = await banHostAccount(paramId(req.params.id), req.userId, body.reason.trim())
      res.json({ item })
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Failed to ban host'
      res.status(500).json({ error: message })
    }
  },
)

hostAccountRouter.post(
  '/:id/licence-reminder',
  requireAdminModule('host_accounts', 'edit'),
  async (req: AdminRequest, res) => {
    try {
      const item = await sendLicenceReminder(paramId(req.params.id))
      res.json({ item })
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Failed to send reminder'
      res.status(500).json({ error: message })
    }
  },
)
