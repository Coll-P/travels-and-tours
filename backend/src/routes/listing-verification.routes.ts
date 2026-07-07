import { Router } from 'express'
import {
  approveVerification,
  flagEscalationsIfNeeded,
  getVerificationDetail,
  listApprovedVerifications,
  listRejectedVerifications,
  listVerificationQueue,
  openVerificationForReview,
  rejectVerification,
  requestVerificationInfo,
  updateVerificationLocation,
  updateVerificationPhotos,
} from '../services/listing-verification.service.js'
import { REJECTION_REASONS } from '../types/listing-verification.js'
import { requireAdmin, requireAdminModule, type AdminRequest } from '../middleware/admin.js'
import { logAdminAudit } from '../lib/admin-audit.js'

export const listingVerificationRouter = Router()

function paramId(value: string | string[]): string {
  return Array.isArray(value) ? value[0] : value
}

listingVerificationRouter.use(requireAdmin)
listingVerificationRouter.use(requireAdminModule('host_verification', 'view'))

listingVerificationRouter.get('/meta', (_req, res) => {
  res.json({ rejectionReasons: REJECTION_REASONS })
})

listingVerificationRouter.get('/queue', async (_req, res) => {
  try {
    const escalated = await flagEscalationsIfNeeded()
    const items = await listVerificationQueue()
    res.json({ items, escalated })
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Failed to load queue'
    res.status(500).json({ error: message })
  }
})

listingVerificationRouter.get('/approved', async (req, res) => {
  try {
    const search = typeof req.query.search === 'string' ? req.query.search : undefined
    const items = await listApprovedVerifications(search)
    res.json({ items })
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Failed to load approved log'
    res.status(500).json({ error: message })
  }
})

listingVerificationRouter.get('/rejected', async (req, res) => {
  try {
    const search = typeof req.query.search === 'string' ? req.query.search : undefined
    const items = await listRejectedVerifications(search)
    res.json({ items })
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Failed to load rejected log'
    res.status(500).json({ error: message })
  }
})

listingVerificationRouter.get('/:id', async (req, res) => {
  try {
    const item = await getVerificationDetail(paramId(req.params.id))
    if (!item) return res.status(404).json({ error: 'Verification record not found' })
    res.json({ item })
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Failed to load verification'
    res.status(500).json({ error: message })
  }
})

listingVerificationRouter.post(
  '/:id/open',
  requireAdminModule('host_verification', 'edit'),
  async (req: AdminRequest, res) => {
    try {
      if (!req.userId) return res.status(401).json({ error: 'Authentication required' })
      const item = await openVerificationForReview(paramId(req.params.id), req.userId)
      res.json({ item })
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Failed to open review'
      res.status(500).json({ error: message })
    }
  },
)

listingVerificationRouter.post(
  '/:id/approve',
  requireAdminModule('host_verification', 'edit'),
  async (req: AdminRequest, res) => {
    try {
      if (!req.userId) return res.status(401).json({ error: 'Authentication required' })
      const body = req.body as {
        admin_notes?: string
        latitude?: number | null
        longitude?: number | null
        removed_image_urls?: string[]
      }
      const item = await approveVerification(paramId(req.params.id), req.userId, body)
      void logAdminAudit({
        actorId: req.userId,
        actorEmail: req.userEmail,
        module: 'host_verification',
        action: 'approve',
        entityType: 'listing_verification',
        entityId: item.id,
        summary: `Approved listing verification ${item.id}`,
      })
      res.json({ item })
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Failed to approve listing'
      res.status(500).json({ error: message })
    }
  },
)

listingVerificationRouter.post(
  '/:id/reject',
  requireAdminModule('host_verification', 'edit'),
  async (req: AdminRequest, res) => {
    try {
      if (!req.userId) return res.status(401).json({ error: 'Authentication required' })
      const body = req.body as {
        rejection_reason?: string
        rejection_note?: string
      }
      if (!body.rejection_reason) {
        return res.status(400).json({ error: 'rejection_reason is required' })
      }
      const item = await rejectVerification(paramId(req.params.id), req.userId, {
        rejection_reason: body.rejection_reason as (typeof REJECTION_REASONS)[number],
        rejection_note: body.rejection_note,
      })
      void logAdminAudit({
        actorId: req.userId,
        actorEmail: req.userEmail,
        module: 'host_verification',
        action: 'reject',
        entityType: 'listing_verification',
        entityId: item.id,
        summary: `Rejected listing verification ${item.id}`,
        metadata: { reason: body.rejection_reason },
      })
      res.json({ item })
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Failed to reject listing'
      res.status(500).json({ error: message })
    }
  },
)

listingVerificationRouter.post(
  '/:id/request-info',
  requireAdminModule('host_verification', 'edit'),
  async (req: AdminRequest, res) => {
    try {
      if (!req.userId) return res.status(401).json({ error: 'Authentication required' })
      const body = req.body as { message?: string }
      if (!body.message?.trim()) {
        return res.status(400).json({ error: 'message is required' })
      }
      const item = await requestVerificationInfo(paramId(req.params.id), req.userId, body.message.trim())
      res.json({ item })
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Failed to request info'
      res.status(500).json({ error: message })
    }
  },
)

listingVerificationRouter.patch(
  '/:id/photos',
  requireAdminModule('host_verification', 'edit'),
  async (req: AdminRequest, res) => {
    try {
      const body = req.body as { removed_image_urls?: string[] }
      if (!Array.isArray(body.removed_image_urls)) {
        return res.status(400).json({ error: 'removed_image_urls array is required' })
      }
      const item = await updateVerificationPhotos(paramId(req.params.id), body.removed_image_urls)
      res.json({ item })
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Failed to update photos'
      res.status(500).json({ error: message })
    }
  },
)

listingVerificationRouter.patch(
  '/:id/location',
  requireAdminModule('host_verification', 'edit'),
  async (req: AdminRequest, res) => {
    try {
      const body = req.body as { latitude?: number; longitude?: number }
      if (body.latitude == null || body.longitude == null) {
        return res.status(400).json({ error: 'latitude and longitude are required' })
      }
      const item = await updateVerificationLocation(
        paramId(req.params.id),
        body.latitude,
        body.longitude,
      )
      res.json({ item })
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Failed to update location'
      res.status(500).json({ error: message })
    }
  },
)
