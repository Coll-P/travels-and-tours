import { getSupabaseAdmin } from '../lib/supabase.js'
import type { AuditLogFilters, AuditLogItem, AuditLogSummary } from '../types/audit-admin.js'

const LOG_SELECT = `
  id,
  actor_id,
  actor_email,
  module,
  action,
  entity_type,
  entity_id,
  summary,
  metadata,
  created_at,
  profiles (id, email, full_name)
`

function normalizeOne<T>(value: T | T[] | null): T | null {
  if (!value) return null
  if (Array.isArray(value)) return value[0] ?? null
  return value
}

function mapRow(row: Record<string, unknown>): AuditLogItem {
  const { profiles, metadata, ...rest } = row
  return {
    ...(rest as Omit<AuditLogItem, 'profiles' | 'metadata'>),
    metadata: (metadata as Record<string, unknown>) ?? {},
    profiles: normalizeOne(profiles as AuditLogItem['profiles']),
  }
}

function matchesSearch(item: AuditLogItem, search: string): boolean {
  const needle = search.trim().toLowerCase()
  if (!needle) return true

  const haystack = [
    item.summary,
    item.action,
    item.module,
    item.entity_type,
    item.entity_id,
    item.actor_email,
    item.profiles?.full_name,
    item.profiles?.email,
  ]
    .filter(Boolean)
    .join(' ')
    .toLowerCase()

  return haystack.includes(needle)
}

export async function getAuditSummary(): Promise<AuditLogSummary> {
  const supabase = getSupabaseAdmin()
  const { data, error } = await supabase
    .from('admin_audit_logs')
    .select('module, created_at')
    .order('created_at', { ascending: false })
    .limit(5000)

  if (error) throw error

  const rows = data ?? []
  const now = Date.now()
  const dayMs = 24 * 60 * 60 * 1000

  const moduleCounts: Record<string, number> = {}
  let last24hCount = 0
  let last7dCount = 0

  for (const row of rows) {
    const created = new Date(row.created_at as string).getTime()
    const age = now - created
    if (age <= dayMs) last24hCount += 1
    if (age <= 7 * dayMs) last7dCount += 1
    const module = row.module as string
    moduleCounts[module] = (moduleCounts[module] ?? 0) + 1
  }

  return {
    totalCount: rows.length,
    last24hCount,
    last7dCount,
    moduleCounts,
  }
}

export async function listAuditLogs(filters: AuditLogFilters = {}): Promise<AuditLogItem[]> {
  const supabase = getSupabaseAdmin()
  const limit = filters.limit ?? 200

  let query = supabase
    .from('admin_audit_logs')
    .select(LOG_SELECT)
    .order('created_at', { ascending: false })
    .limit(limit)

  if (filters.module && filters.module !== 'all') {
    query = query.eq('module', filters.module)
  }
  if (filters.action) query = query.eq('action', filters.action)
  if (filters.from) query = query.gte('created_at', filters.from)
  if (filters.to) query = query.lte('created_at', filters.to)

  const { data, error } = await query
  if (error) throw error

  let items = (data ?? []).map((row) => mapRow(row as Record<string, unknown>))

  if (filters.search?.trim()) {
    items = items.filter((item) => matchesSearch(item, filters.search!))
  }

  return items
}

export async function getAuditDetail(id: string): Promise<AuditLogItem> {
  const supabase = getSupabaseAdmin()
  const { data, error } = await supabase
    .from('admin_audit_logs')
    .select(LOG_SELECT)
    .eq('id', id)
    .maybeSingle()

  if (error) throw error
  if (!data) throw new Error('Audit log not found')

  return mapRow(data as Record<string, unknown>)
}

export function auditLogsToCsv(items: AuditLogItem[]): string {
  const headers = [
    'Timestamp',
    'Module',
    'Action',
    'Summary',
    'Actor',
    'Entity type',
    'Entity ID',
  ]

  const rows = items.map((item) => [
    item.created_at,
    item.module,
    item.action,
    item.summary,
    item.profiles?.full_name ?? item.actor_email ?? '',
    item.entity_type ?? '',
    item.entity_id ?? '',
  ])

  const escape = (value: string) => `"${value.replace(/"/g, '""')}"`
  return [headers, ...rows].map((row) => row.map(escape).join(',')).join('\n')
}
