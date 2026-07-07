export type AuditModuleFilter =
  | 'all'
  | 'host_verification'
  | 'host_accounts'
  | 'payments'
  | 'users_cynocash'
  | 'content'
  | 'bookings'

export interface AuditLogActor {
  id: string
  email: string
  full_name: string | null
}

export interface AuditLogItem {
  id: string
  actor_id: string | null
  actor_email: string | null
  module: string
  action: string
  entity_type: string | null
  entity_id: string | null
  summary: string
  metadata: Record<string, unknown>
  created_at: string
  profiles: AuditLogActor | null
}

export interface AuditLogSummary {
  totalCount: number
  last24hCount: number
  last7dCount: number
  moduleCounts: Record<string, number>
}

export interface AuditLogFilters {
  module?: AuditModuleFilter
  action?: string
  from?: string
  to?: string
  search?: string
}
