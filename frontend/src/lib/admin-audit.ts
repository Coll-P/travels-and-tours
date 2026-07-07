import { apiFetch, getApiBaseUrl } from '@/lib/api'
import type { AuditLogFilters, AuditLogItem, AuditLogSummary } from '@/types/audit-admin'

const BASE = '/api/v1/admin/audit'

function buildQuery(filters: AuditLogFilters = {}): string {
  const params = new URLSearchParams()
  if (filters.module && filters.module !== 'all') params.set('module', filters.module)
  if (filters.action) params.set('action', filters.action)
  if (filters.from) params.set('from', filters.from)
  if (filters.to) params.set('to', filters.to)
  if (filters.search?.trim()) params.set('search', filters.search.trim())
  const query = params.toString()
  return query ? `?${query}` : ''
}

export async function fetchAuditSummary(accessToken: string) {
  return apiFetch<{ summary: AuditLogSummary }>(`${BASE}/summary`, { accessToken })
}

export async function fetchAuditLogs(accessToken: string, filters?: AuditLogFilters) {
  return apiFetch<{ items: AuditLogItem[] }>(`${BASE}/logs${buildQuery(filters)}`, { accessToken })
}

export async function fetchAuditDetail(accessToken: string, id: string) {
  return apiFetch<{ item: AuditLogItem }>(`${BASE}/${id}`, { accessToken })
}

export async function exportAuditLogsCsv(accessToken: string, filters?: AuditLogFilters) {
  const response = await fetch(`${getApiBaseUrl()}${BASE}/export${buildQuery(filters)}`, {
    headers: { Authorization: `Bearer ${accessToken}` },
  })

  if (!response.ok) {
    const payload = (await response.json().catch(() => ({}))) as { error?: string }
    throw new Error(payload.error ?? `Export failed (${response.status})`)
  }

  return response.text()
}
