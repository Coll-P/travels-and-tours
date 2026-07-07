import type { NextFunction, Request, Response } from 'express'
import { getUserFromAccessToken } from '../lib/supabase.js'

export interface AuthenticatedRequest extends Request {
  userId?: string
  userEmail?: string
}

export async function requireAuth(req: AuthenticatedRequest, res: Response, next: NextFunction) {
  const header = req.headers.authorization
  const token = header?.startsWith('Bearer ') ? header.slice(7) : null

  if (!token) {
    return res.status(401).json({ error: 'Authentication required' })
  }

  try {
    const user = await getUserFromAccessToken(token)
    req.userId = user.id
    req.userEmail = user.email ?? undefined
    return next()
  } catch {
    return res.status(401).json({ error: 'Invalid or expired session' })
  }
}
