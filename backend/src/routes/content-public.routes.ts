import { Router } from 'express'
import { getSupabaseAdmin } from '../lib/supabase.js'
import { CONTENT_CACHE_TTL, cacheGetOrSet } from '../lib/cache.js'

export const contentPublicRouter = Router()

contentPublicRouter.get('/events', async (_req, res) => {
  try {
    const items = await cacheGetOrSet('content:events', CONTENT_CACHE_TTL, async () => {
      const { data, error } = await getSupabaseAdmin()
        .from('events')
        .select('*')
        .eq('published', true)
        .order('start_date', { ascending: true })
      if (error) throw error
      return data ?? []
    })
    res.setHeader('Cache-Control', 'public, max-age=1800, stale-while-revalidate=3600')
    res.json({ items })
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Failed to load events'
    res.status(500).json({ error: message })
  }
})

contentPublicRouter.get('/packages', async (_req, res) => {
  try {
    const items = await cacheGetOrSet('content:packages', CONTENT_CACHE_TTL, async () => {
      const { data, error } = await getSupabaseAdmin()
        .from('packages')
        .select('*')
        .eq('published', true)
        .order('title', { ascending: true })
      if (error) throw error
      return data ?? []
    })
    res.setHeader('Cache-Control', 'public, max-age=1800, stale-while-revalidate=3600')
    res.json({ items })
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Failed to load packages'
    res.status(500).json({ error: message })
  }
})
