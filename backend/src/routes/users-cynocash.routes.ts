import { Router } from 'express'
import {
  adjustCynocash,
  emailUser,
  getUserDetail,
  getUsersCynocashSummary,
  listRecentCynocashLedger,
  listUsers,
  toggleUserActive,
  usersToCsv,
} from '../services/users-cynocash.service.js'
import type { UserListFilters, UserRoleFilter, UsersTab } from '../types/users-cynocash.js'
import { requireAdmin, requireAdminModule, type AdminRequest } from '../middleware/admin.js'
import { logAdminAudit } from '../lib/admin-audit.js'

export const usersCynocashRouter = Router()

function paramId(value: string | string[]): string {
  return Array.isArray(value) ? value[0] : value
}

const VALID_TABS = new Set(['all', 'tourists', 'hosts', 'inactive', 'cynocash'])
const VALID_ROLES = new Set(['tourist', 'host', 'admin'])

function parseFilters(req: AdminRequest): UserListFilters {
  const tab =
    typeof req.query.tab === 'string' && VALID_TABS.has(req.query.tab)
      ? (req.query.tab as UsersTab)
      : 'all'

  const role =
    typeof req.query.role === 'string' && VALID_ROLES.has(req.query.role)
      ? (req.query.role as UserRoleFilter)
      : undefined

  return {
    tab,
    role,
    search: typeof req.query.search === 'string' ? req.query.search : undefined,
    limit: typeof req.query.limit === 'string' ? Number(req.query.limit) : undefined,
  }
}

usersCynocashRouter.use(requireAdmin)
usersCynocashRouter.use(requireAdminModule('users_cynocash', 'view'))

usersCynocashRouter.get('/summary', async (_req, res) => {
  try {
    const summary = await getUsersCynocashSummary()
    res.json({ summary })
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Failed to load summary'
    res.status(500).json({ error: message })
  }
})

usersCynocashRouter.get('/users', async (req, res) => {
  try {
    const items = await listUsers(parseFilters(req))
    res.json({ items })
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Failed to load users'
    res.status(500).json({ error: message })
  }
})

usersCynocashRouter.get('/users/export', async (req, res) => {
  try {
    const items = await listUsers(parseFilters(req))
    const csv = usersToCsv(items)
    res.setHeader('Content-Type', 'text/csv; charset=utf-8')
    res.setHeader('Content-Disposition', 'attachment; filename="cynophel-users.csv"')
    res.send(csv)
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Failed to export users'
    res.status(500).json({ error: message })
  }
})

usersCynocashRouter.get('/cynocash/ledger', async (req, res) => {
  try {
    const limit = typeof req.query.limit === 'string' ? Number(req.query.limit) : 50
    const items = await listRecentCynocashLedger(limit)
    res.json({ items })
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Failed to load Cynocash ledger'
    res.status(500).json({ error: message })
  }
})

usersCynocashRouter.get('/users/:id', async (req, res) => {
  try {
    const item = await getUserDetail(paramId(req.params.id))
    res.json({ item })
  } catch (error) {
    const message = error instanceof Error ? error.message : 'User not found'
    res.status(message === 'User not found' ? 404 : 500).json({ error: message })
  }
})

usersCynocashRouter.post(
  '/users/:id/toggle-active',
  requireAdminModule('users_cynocash', 'edit'),
  async (req: AdminRequest, res) => {
    try {
      const item = await toggleUserActive(paramId(req.params.id), req.userId!)
      void logAdminAudit({
        actorId: req.userId!,
        actorEmail: req.userEmail,
        module: 'users_cynocash',
        action: item.is_active ? 'reactivate_user' : 'deactivate_user',
        entityType: 'profile',
        entityId: item.id,
        summary: `${item.is_active ? 'Reactivated' : 'Deactivated'} user ${item.email}`,
      })
      res.json({ item })
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Failed to update user'
      res.status(400).json({ error: message })
    }
  },
)

usersCynocashRouter.post(
  '/users/:id/cynocash/adjust',
  requireAdminModule('users_cynocash', 'edit'),
  async (req: AdminRequest, res) => {
    try {
      const body = req.body as { points?: number; reason?: string; admin_note?: string }
      if (body.points == null) return res.status(400).json({ error: 'Points are required' })
      const item = await adjustCynocash(paramId(req.params.id), req.userId!, {
        points: Number(body.points),
        reason: body.reason ?? '',
        admin_note: body.admin_note,
      })
      void logAdminAudit({
        actorId: req.userId!,
        actorEmail: req.userEmail,
        module: 'users_cynocash',
        action: 'adjust_cynocash',
        entityType: 'profile',
        entityId: item.id,
        summary: `Adjusted Cynocash for ${item.email} by ${body.points} points`,
        metadata: { points: body.points, reason: body.reason ?? '' },
      })
      res.json({ item })
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Failed to adjust Cynocash'
      res.status(400).json({ error: message })
    }
  },
)

usersCynocashRouter.post(
  '/users/:id/email',
  requireAdminModule('users_cynocash', 'edit'),
  async (req: AdminRequest, res) => {
    try {
      const body = req.body as { subject?: string; message?: string }
      const userId = paramId(req.params.id)
      const detail = await getUserDetail(userId)
      const result = await emailUser(userId, {
        subject: body.subject ?? '',
        message: body.message ?? '',
      })
      void logAdminAudit({
        actorId: req.userId!,
        actorEmail: req.userEmail,
        module: 'users_cynocash',
        action: 'email_user',
        entityType: 'profile',
        entityId: userId,
        summary: `Emailed user ${detail.email}: ${body.subject ?? ''}`,
      })
      res.json(result)
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Failed to send email'
      res.status(400).json({ error: message })
    }
  },
)
