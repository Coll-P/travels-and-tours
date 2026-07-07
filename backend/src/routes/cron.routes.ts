import { Router } from 'express'
import { processBookingReminders } from '../services/reminder.service.js'

export const cronRouter = Router()

function authorizeCron(req: { headers: Record<string, string | string[] | undefined> }): boolean {
  const secret = process.env.CRON_SECRET
  if (!secret) return false
  const header = req.headers['x-cron-secret']
  return header === secret
}

cronRouter.post('/reminders', async (req, res) => {
  if (!authorizeCron(req)) {
    return res.status(401).json({ error: 'Unauthorized' })
  }

  try {
    const result = await processBookingReminders()
    return res.json({ ok: true, ...result })
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Reminder job failed'
    return res.status(500).json({ error: message })
  }
})

// Lightweight in-process scheduler for local/dev (production should use external cron)
if (process.env.ENABLE_INTERNAL_CRON === 'true') {
  const intervalMs = Number(process.env.CRON_INTERVAL_MS ?? 60 * 60 * 1000)
  setInterval(() => {
    void processBookingReminders().catch((error) => {
      console.error('[cron] reminder job failed:', error)
    })
  }, intervalMs)
  console.log(`[cron] Internal reminder scheduler enabled (every ${intervalMs}ms)`)
}
