import { Router } from 'express'
import {
  auditLogsToCsv,
  getAuditDetail,
  getAuditSummary,
  listAuditLogs,
} from '../services/audit-admin.service.js'
import type { AuditLogFilters, AuditModuleFilter } from '../types/audit-admin.js'
import type { AdminModule } from '../lib/admin-roles.js'
import { requireAdmin, requireAdminModule, type AdminRequest } from '../middleware/admin.js'

export const auditAdminRouter = Router()

function paramId(value: string | string[]): string {
  return Array.isArray(value) ? value[0] : value
}

const VALID_MODULES = new Set<AdminModule>([
  'host_verification',
  'host_accounts',
  'payments',
  'users_cynocash',
  'content',
  'bookings',
  'audit_logs',
])

function parseFilters(req: AdminRequest): AuditLogFilters {
  const module =
    typeof req.query.module === 'string' && VALID_MODULES.has(req.query.module as AdminModule)
      ? (req.query.module as AuditModuleFilter)
      : 'all'

  return {
    module,
    action: typeof req.query.action === 'string' ? req.query.action : undefined,
    from: typeof req.query.from === 'string' ? req.query.from : undefined,
    to: typeof req.query.to === 'string' ? req.query.to : undefined,
    search: typeof req.query.search === 'string' ? req.query.search : undefined,
    limit: typeof req.query.limit === 'string' ? Number(req.query.limit) : undefined,
  }
}

auditAdminRouter.use(requireAdmin)
auditAdminRouter.use(requireAdminModule('audit_logs', 'view'))

auditAdminRouter.get('/summary', async (_req, res) => {
  try {
    const summary = await getAuditSummary()
    res.json({ summary })
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Failed to load audit summary'
    res.status(500).json({ error: message })
  }
})

auditAdminRouter.get('/logs', async (req, res) => {
  try {
    const items = await listAuditLogs(parseFilters(req))
    res.json({ items })
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Failed to load audit logs'
    res.status(500).json({ error: message })
  }
})

auditAdminRouter.get('/export', requireAdminModule('audit_logs', 'edit'), async (req, res) => {
  try {
    const items = await listAuditLogs(parseFilters(req))
    const csv = auditLogsToCsv(items)
    res.setHeader('Content-Type', 'text/csv; charset=utf-8')
    res.setHeader('Content-Disposition', 'attachment; filename="cynophel-audit-logs.csv"')
    res.send(csv)
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Failed to export audit logs'
    res.status(500).json({ error: message })
  }
})

auditAdminRouter.get('/:id', async (req, res) => {
  try {
    const item = await getAuditDetail(paramId(req.params.id))
    res.json({ item })
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Audit log not found'
    res.status(message === 'Audit log not found' ? 404 : 500).json({ error: message })
  }
})
