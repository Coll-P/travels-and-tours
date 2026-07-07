import { getSupabaseAdmin } from './supabase.js'
import type { AdminModule } from './admin-roles.js'

export interface AdminAuditInput {
  actorId: string
  actorEmail?: string | null
  module: AdminModule | string
  action: string
  entityType?: string | null
  entityId?: string | null
  summary: string
  metadata?: Record<string, unknown>
}

export async function logAdminAudit(input: AdminAuditInput): Promise<void> {
  try {
    const supabase = getSupabaseAdmin()
    const { error } = await supabase.from('admin_audit_logs').insert({
      actor_id: input.actorId,
      actor_email: input.actorEmail ?? null,
      module: input.module,
      action: input.action,
      entity_type: input.entityType ?? null,
      entity_id: input.entityId ?? null,
      summary: input.summary,
      metadata: input.metadata ?? {},
    })

    if (error) {
      console.error('[admin-audit] failed to write log:', error.message)
    }
  } catch (error) {
    console.error('[admin-audit] unexpected error:', error)
  }
}
