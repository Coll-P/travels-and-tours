import { Router } from 'express'
import {
  contentTypes,
  createContent,
  deleteContent,
  getContentDetail,
  getContentSummary,
  listContent,
  toggleContentFeatured,
  toggleContentLive,
  updateContent,
} from '../services/content-admin.service.js'
import {
  createAdminBlock,
  deleteAdminBlock,
  listAvailabilityBlocks,
} from '../services/booking/availability.service.js'
import type { ContentStatusFilter, ContentType, ContentUpsertInput } from '../types/content-admin.js'
import { requireAdmin, requireAdminModule, type AdminRequest } from '../middleware/admin.js'
import { logAdminAudit } from '../lib/admin-audit.js'

export const contentAdminRouter = Router()

function paramId(value: string | string[]): string {
  return Array.isArray(value) ? value[0] : value
}

const VALID_TYPES = new Set<ContentType>([
  'property',
  'event',
  'tour',
  'safari',
  'package',
  'restaurant',
])

const VALID_STATUS = new Set<ContentStatusFilter>(['all', 'live', 'draft', 'featured'])

function parseType(value: string): ContentType {
  if (!VALID_TYPES.has(value as ContentType)) throw new Error('Invalid content type')
  return value as ContentType
}

contentAdminRouter.use(requireAdmin)
contentAdminRouter.use(requireAdminModule('content', 'view'))

contentAdminRouter.get('/meta', (_req, res) => {
  res.json({ types: contentTypes() })
})

contentAdminRouter.get('/summary', async (_req, res) => {
  try {
    const summary = await getContentSummary()
    res.json({ summary })
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Failed to load content summary'
    res.status(500).json({ error: message })
  }
})

contentAdminRouter.get('/:type', async (req, res) => {
  try {
    const type = parseType(paramId(req.params.type))
    const status =
      typeof req.query.status === 'string' && VALID_STATUS.has(req.query.status as ContentStatusFilter)
        ? (req.query.status as ContentStatusFilter)
        : 'all'

    const items = await listContent({
      type,
      status,
      search: typeof req.query.search === 'string' ? req.query.search : undefined,
    })
    res.json({ items })
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Failed to load content'
    res.status(400).json({ error: message })
  }
})

contentAdminRouter.get('/:type/:id', async (req, res) => {
  try {
    const item = await getContentDetail(parseType(paramId(req.params.type)), paramId(req.params.id))
    res.json({ item })
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Content not found'
    res.status(message === 'Content item not found' ? 404 : 400).json({ error: message })
  }
})

contentAdminRouter.get('/property/:id/availability', async (req, res) => {
  try {
    const propertyId = paramId(req.params.id)
    const from = typeof req.query.from === 'string' ? req.query.from : undefined
    const to = typeof req.query.to === 'string' ? req.query.to : undefined
    const blocks = await listAvailabilityBlocks('property', propertyId, from, to)
    res.json({
      blocks: blocks.map((b) => ({
        id: b.id,
        start_date: String(b.start_date).slice(0, 10),
        end_date: String(b.end_date).slice(0, 10),
        block_reason: b.block_reason,
        booking_id: b.booking_id,
        notes: b.notes,
        created_at: b.created_at,
      })),
    })
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Failed to load availability'
    res.status(400).json({ error: message })
  }
})

contentAdminRouter.post(
  '/property/:id/availability',
  requireAdminModule('content', 'edit'),
  async (req: AdminRequest, res) => {
    try {
      const body = req.body as {
        startDate?: string
        endDate?: string
        blockReason?: 'maintenance' | 'admin_hold' | 'private'
        notes?: string
      }
      const block = await createAdminBlock({
        resourceType: 'property',
        resourceId: paramId(req.params.id),
        startDate: body.startDate!,
        endDate: body.endDate!,
        blockReason: body.blockReason ?? 'admin_hold',
        notes: body.notes,
        createdBy: req.userId!,
      })
      void logAdminAudit({
        actorId: req.userId!,
        actorEmail: req.userEmail,
        module: 'content',
        action: 'block_dates',
        entityType: 'property',
        entityId: paramId(req.params.id),
        summary: `Blocked property dates ${body.startDate}–${body.endDate}`,
      })
      res.status(201).json({ block })
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Failed to block dates'
      res.status(400).json({ error: message })
    }
  },
)

contentAdminRouter.delete(
  '/property/:id/availability/:blockId',
  requireAdminModule('content', 'edit'),
  async (req: AdminRequest, res) => {
    try {
      await deleteAdminBlock(paramId(req.params.blockId))
      void logAdminAudit({
        actorId: req.userId!,
        actorEmail: req.userEmail,
        module: 'content',
        action: 'unblock_dates',
        entityType: 'property',
        entityId: paramId(req.params.id),
        summary: `Removed availability block ${paramId(req.params.blockId)}`,
      })
      res.json({ ok: true })
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Failed to remove block'
      res.status(400).json({ error: message })
    }
  },
)

contentAdminRouter.post('/:type', requireAdminModule('content', 'edit'), async (req: AdminRequest, res) => {
  try {
    const type = parseType(paramId(req.params.type))
    const item = await createContent(type, req.body as ContentUpsertInput)
    void logAdminAudit({
      actorId: req.userId!,
      actorEmail: req.userEmail,
      module: 'content',
      action: 'create',
      entityType: type,
      entityId: item.id,
      summary: `Created ${type}: ${item.title}`,
    })
    res.status(201).json({ item })
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Failed to create content'
    res.status(400).json({ error: message })
  }
})

contentAdminRouter.patch('/:type/:id', requireAdminModule('content', 'edit'), async (req: AdminRequest, res) => {
  try {
    const type = parseType(paramId(req.params.type))
    const item = await updateContent(type, paramId(req.params.id), req.body as ContentUpsertInput)
    void logAdminAudit({
      actorId: req.userId!,
      actorEmail: req.userEmail,
      module: 'content',
      action: 'update',
      entityType: type,
      entityId: item.id,
      summary: `Updated ${type}: ${item.title}`,
    })
    res.json({ item })
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Failed to update content'
    res.status(400).json({ error: message })
  }
})

contentAdminRouter.post(
  '/:type/:id/toggle-live',
  requireAdminModule('content', 'edit'),
  async (req: AdminRequest, res) => {
    try {
      const type = parseType(paramId(req.params.type))
      const item = await toggleContentLive(type, paramId(req.params.id))
      void logAdminAudit({
        actorId: req.userId!,
        actorEmail: req.userEmail,
        module: 'content',
        action: item.is_live ? 'publish' : 'unpublish',
        entityType: type,
        entityId: item.id,
        summary: `${item.is_live ? 'Published' : 'Unpublished'} ${type}: ${item.title}`,
      })
      res.json({ item })
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Failed to toggle visibility'
      res.status(400).json({ error: message })
    }
  },
)

contentAdminRouter.post(
  '/:type/:id/toggle-featured',
  requireAdminModule('content', 'edit'),
  async (req: AdminRequest, res) => {
    try {
      const type = parseType(paramId(req.params.type))
      const item = await toggleContentFeatured(type, paramId(req.params.id))
      void logAdminAudit({
        actorId: req.userId!,
        actorEmail: req.userEmail,
        module: 'content',
        action: item.featured ? 'feature' : 'unfeature',
        entityType: type,
        entityId: item.id,
        summary: `${item.featured ? 'Featured' : 'Unfeatured'} ${type}: ${item.title}`,
      })
      res.json({ item })
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Failed to toggle featured'
      res.status(400).json({ error: message })
    }
  },
)

contentAdminRouter.delete('/:type/:id', requireAdminModule('content', 'edit'), async (req: AdminRequest, res) => {
  try {
    const type = parseType(paramId(req.params.type))
    const deleted = await deleteContent(type, paramId(req.params.id))
    void logAdminAudit({
      actorId: req.userId!,
      actorEmail: req.userEmail,
      module: 'content',
      action: 'delete',
      entityType: type,
      entityId: deleted.id,
      summary: `Deleted ${type}: ${deleted.title}`,
    })
    res.json({ ok: true, deleted })
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Failed to delete content'
    res.status(400).json({ error: message })
  }
})
