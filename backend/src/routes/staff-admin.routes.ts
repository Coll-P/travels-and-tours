import { Router } from 'express'
import { inviteStaff, listStaff, toggleStaffActive, updateStaffRole } from '../services/staff-admin.service.js'
import type { AdminRole } from '../lib/admin-roles.js'
import { requireAdmin, type AdminRequest } from '../middleware/admin.js'
import { logAdminAudit } from '../lib/admin-audit.js'

export const staffAdminRouter = Router()

const VALID_ROLES = new Set<AdminRole>([
  'super_admin',
  'senior_admin',
  'content_admin',
  'finance_admin',
  'support_admin',
])

function requireSuperAdmin(req: AdminRequest, res: import('express').Response, next: import('express').NextFunction) {
  if (req.adminRole !== 'super_admin') {
    return res.status(403).json({ error: 'Super Admin access required' })
  }
  return next()
}

staffAdminRouter.use(requireAdmin)
staffAdminRouter.use(requireSuperAdmin)

staffAdminRouter.get('/', async (_req, res) => {
  try {
    const items = await listStaff()
    res.json({ items })
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Failed to load staff'
    res.status(500).json({ error: message })
  }
})

staffAdminRouter.post('/', async (req: AdminRequest, res) => {
  try {
    const body = req.body as { email?: string; full_name?: string; admin_role?: AdminRole }
    if (!body.email?.trim()) return res.status(400).json({ error: 'Email is required' })
    if (!body.admin_role || !VALID_ROLES.has(body.admin_role)) {
      return res.status(400).json({ error: 'Valid admin_role is required' })
    }

    const item = await inviteStaff({
      email: body.email,
      fullName: body.full_name,
      adminRole: body.admin_role,
    })

    void logAdminAudit({
      actorId: req.userId!,
      actorEmail: req.userEmail,
      module: 'audit_logs',
      action: 'invite_staff',
      entityType: 'profile',
      entityId: item.id,
      summary: `Invited staff ${item.email} as ${body.admin_role}`,
    })

    res.status(201).json({ item })
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Failed to invite staff'
    res.status(400).json({ error: message })
  }
})

staffAdminRouter.patch('/:id/role', async (req: AdminRequest, res) => {
  try {
    const body = req.body as { admin_role?: AdminRole }
    if (!body.admin_role || !VALID_ROLES.has(body.admin_role)) {
      return res.status(400).json({ error: 'Valid admin_role is required' })
    }

    const item = await updateStaffRole(String(req.params.id), body.admin_role, req.userId!)
    void logAdminAudit({
      actorId: req.userId!,
      actorEmail: req.userEmail,
      module: 'audit_logs',
      action: 'update_staff_role',
      entityType: 'profile',
      entityId: item.id,
      summary: `Changed staff role for ${item.email} to ${body.admin_role}`,
    })
    res.json({ item })
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Failed to update staff role'
    res.status(400).json({ error: message })
  }
})

staffAdminRouter.post('/:id/toggle-active', async (req: AdminRequest, res) => {
  try {
    const item = await toggleStaffActive(String(req.params.id), req.userId!)
    void logAdminAudit({
      actorId: req.userId!,
      actorEmail: req.userEmail,
      module: 'audit_logs',
      action: item.is_active ? 'reactivate_staff' : 'deactivate_staff',
      entityType: 'profile',
      entityId: item.id,
      summary: `${item.is_active ? 'Reactivated' : 'Deactivated'} staff ${item.email}`,
    })
    res.json({ item })
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Failed to update staff status'
    res.status(400).json({ error: message })
  }
})
