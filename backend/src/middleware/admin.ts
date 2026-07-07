import type { NextFunction, Response } from 'express'
import { getSupabaseAdmin, getUserFromAccessToken } from '../lib/supabase.js'
import {
  canEditModule,
  getModuleAccess,
  type AdminModule,
  type AdminRole,
} from '../lib/admin-roles.js'
import type { AuthenticatedRequest } from './auth.js'

export interface AdminRequest extends AuthenticatedRequest {
  adminRole?: AdminRole
}

export async function requireAdmin(req: AdminRequest, res: Response, next: NextFunction) {
  const header = req.headers.authorization
  const token = header?.startsWith('Bearer ') ? header.slice(7) : null

  if (!token) {
    return res.status(401).json({ error: 'Authentication required' })
  }

  try {
    const user = await getUserFromAccessToken(token)
    req.userId = user.id
    req.userEmail = user.email ?? undefined

    const { data, error } = await getSupabaseAdmin()
      .from('profiles')
      .select('role, admin_role, is_active')
      .eq('id', user.id)
      .maybeSingle()

    if (
      error ||
      data?.role !== 'admin' ||
      !data?.admin_role ||
      data.is_active === false
    ) {
      return res.status(403).json({ error: 'Admin access required' })
    }

    req.adminRole = data.admin_role as AdminRole
    return next()
  } catch {
    return res.status(401).json({ error: 'Invalid or expired session' })
  }
}

export function requireAdminModule(module: AdminModule, mode: 'view' | 'edit' = 'view') {
  return (req: AdminRequest, res: Response, next: NextFunction) => {
    const role = req.adminRole
    const access = getModuleAccess(role, module)

    if (access === 'none') {
      return res.status(403).json({ error: 'You do not have access to this module' })
    }

    if (mode === 'edit' && !canEditModule(role, module)) {
      return res.status(403).json({ error: 'View-only access — changes are not permitted' })
    }

    return next()
  }
}
