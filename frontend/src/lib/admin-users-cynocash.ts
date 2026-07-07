import { apiFetch, getApiBaseUrl } from '@/lib/api'
import type {
  RecentLedgerRow,
  UserDetail,
  UserListFilters,
  UserListItem,
  UsersCynocashSummary,
} from '@/types/users-cynocash'

const BASE = '/api/v1/admin/users-cynocash'

function buildQuery(filters: UserListFilters = {}): string {
  const params = new URLSearchParams()
  if (filters.tab && filters.tab !== 'all') params.set('tab', filters.tab)
  if (filters.search?.trim()) params.set('search', filters.search.trim())
  const query = params.toString()
  return query ? `?${query}` : ''
}

export async function fetchUsersSummary(accessToken: string) {
  return apiFetch<{ summary: UsersCynocashSummary }>(`${BASE}/summary`, { accessToken })
}

export async function fetchUsers(accessToken: string, filters?: UserListFilters) {
  return apiFetch<{ items: UserListItem[] }>(`${BASE}/users${buildQuery(filters)}`, { accessToken })
}

export async function fetchUserDetail(accessToken: string, id: string) {
  return apiFetch<{ item: UserDetail }>(`${BASE}/users/${id}`, { accessToken })
}

export async function fetchRecentCynocashLedger(accessToken: string, limit = 30) {
  return apiFetch<{ items: RecentLedgerRow[] }>(`${BASE}/cynocash/ledger?limit=${limit}`, {
    accessToken,
  })
}

export async function toggleUserActive(accessToken: string, id: string) {
  return apiFetch<{ item: UserListItem }>(`${BASE}/users/${id}/toggle-active`, {
    accessToken,
    method: 'POST',
  })
}

export async function adjustUserCynocash(
  accessToken: string,
  id: string,
  body: { points: number; reason: string; admin_note?: string },
) {
  return apiFetch<{ item: UserDetail }>(`${BASE}/users/${id}/cynocash/adjust`, {
    accessToken,
    method: 'POST',
    body: JSON.stringify(body),
  })
}

export async function emailUser(
  accessToken: string,
  id: string,
  body: { subject: string; message: string },
) {
  return apiFetch<{ ok: boolean }>(`${BASE}/users/${id}/email`, {
    accessToken,
    method: 'POST',
    body: JSON.stringify(body),
  })
}

export async function exportUsersCsv(accessToken: string, filters?: UserListFilters) {
  const response = await fetch(`${getApiBaseUrl()}${BASE}/users/export${buildQuery(filters)}`, {
    headers: { Authorization: `Bearer ${accessToken}` },
  })

  if (!response.ok) {
    const payload = (await response.json().catch(() => ({}))) as { error?: string }
    throw new Error(payload.error ?? `Export failed (${response.status})`)
  }

  return response.text()
}
