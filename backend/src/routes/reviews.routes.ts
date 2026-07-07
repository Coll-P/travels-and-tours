import { Router } from 'express'
import { requireAuth, type AuthenticatedRequest } from '../middleware/auth.js'
import { requireAdmin, requireAdminModule, type AdminRequest } from '../middleware/admin.js'
import { getSupabaseAdmin } from '../lib/supabase.js'
import { earnOnReview } from '../services/cynocash.service.js'
import {
  getReviewSummaries,
  listPendingReviews,
  listPublishedReviews,
  setReviewPublished,
  userHasReviewed,
} from '../services/reviews.service.js'

export const reviewsRouter = Router()

reviewsRouter.get('/summary', async (req, res) => {
  try {
    const type = String(req.query.type ?? '')
    const idsRaw = String(req.query.ids ?? '')
    const ids = idsRaw.split(',').map((s) => s.trim()).filter(Boolean)
    if (!type || !ids.length) {
      return res.status(400).json({ error: 'type and ids query params are required' })
    }
    const summaries = await getReviewSummaries(type, ids)
    return res.json({ summaries })
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Could not load review summaries'
    return res.status(400).json({ error: message })
  }
})

reviewsRouter.get('/', async (req, res) => {
  try {
    const type = String(req.query.type ?? '')
    const id = String(req.query.id ?? '')
    if (!type || !id) {
      return res.status(400).json({ error: 'type and id query params are required' })
    }
    const limit = typeof req.query.limit === 'string' ? Number(req.query.limit) : 20
    const items = await listPublishedReviews(type, id, limit)
    return res.json({ items })
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Could not load reviews'
    return res.status(400).json({ error: message })
  }
})

reviewsRouter.get('/mine/check', requireAuth, async (req: AuthenticatedRequest, res) => {
  try {
    if (!req.userId) return res.status(401).json({ error: 'Authentication required' })
    const type = String(req.query.type ?? '')
    const id = String(req.query.id ?? '')
    if (!type || !id) return res.status(400).json({ error: 'type and id are required' })
    const reviewed = await userHasReviewed(req.userId, type, id)
    return res.json({ reviewed })
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Could not check review status'
    return res.status(400).json({ error: message })
  }
})

reviewsRouter.post('/', requireAuth, async (req: AuthenticatedRequest, res) => {
  try {
    if (!req.userId) return res.status(401).json({ error: 'Authentication required' })

    const body = req.body as {
      reviewableType?: string
      reviewableId?: string
      bookingId?: string
      rating?: number
      title?: string
      body?: string
    }

    if (!body.reviewableType || !body.reviewableId || !body.rating) {
      return res.status(400).json({ error: 'reviewableType, reviewableId, and rating are required' })
    }

    if (body.rating < 1 || body.rating > 5) {
      return res.status(400).json({ error: 'Rating must be between 1 and 5' })
    }

    const supabase = getSupabaseAdmin()
    const { data, error } = await supabase
      .from('reviews')
      .insert({
        user_id: req.userId,
        booking_id: body.bookingId ?? null,
        reviewable_type: body.reviewableType,
        reviewable_id: body.reviewableId,
        rating: body.rating,
        title: body.title?.trim() || null,
        comment: body.body?.trim() || null,
        published: false,
      })
      .select('*')
      .single()

    if (error) {
      if (error.code === '23505') {
        return res.status(400).json({ error: 'You have already reviewed this item' })
      }
      throw error
    }

    const earned = await earnOnReview(req.userId, data.id as string, body.bookingId ?? null)

    return res.status(201).json({
      ok: true,
      review: data,
      cynocashEarned: earned,
      pendingModeration: true,
    })
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Could not submit review'
    return res.status(400).json({ ok: false, error: message })
  }
})

export const reviewsAdminRouter = Router()
reviewsAdminRouter.use(requireAdmin)
reviewsAdminRouter.use(requireAdminModule('bookings', 'view'))

reviewsAdminRouter.get('/pending', async (_req, res) => {
  try {
    const items = await listPendingReviews()
    res.json({ items })
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Failed to load pending reviews'
    res.status(500).json({ error: message })
  }
})

reviewsAdminRouter.post(
  '/:id/publish',
  requireAdminModule('bookings', 'edit'),
  async (req: AdminRequest, res) => {
    try {
      const item = await setReviewPublished(String(req.params.id), true)
      res.json({ item })
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Failed to publish review'
      res.status(400).json({ error: message })
    }
  },
)

reviewsAdminRouter.post(
  '/:id/reject',
  requireAdminModule('bookings', 'edit'),
  async (req: AdminRequest, res) => {
    try {
      const supabase = getSupabaseAdmin()
      const { error } = await supabase.from('reviews').delete().eq('id', String(req.params.id))
      if (error) throw error
      res.json({ ok: true })
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Failed to reject review'
      res.status(400).json({ error: message })
    }
  },
)
