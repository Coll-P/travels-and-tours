import { apiFetch } from '@/lib/api'
import type { AdminRole } from '@/lib/admin-roles'

const BASE = '/api/v1/admin/staff'

export interface StaffMember {
  id: string
  email: string
  full_name: string | null
  phone: string | null
  admin_role: AdminRole
  is_active: boolean
  last_sign_in_at: string | null
  created_at: string
}

export async function fetchStaff(accessToken: string) {
  return apiFetch<{ items: StaffMember[] }>(BASE, { accessToken })
}

export async function inviteStaff(
  accessToken: string,
  body: { email: string; full_name?: string; admin_role: AdminRole },
) {
  return apiFetch<{ item: StaffMember }>(BASE, {
    accessToken,
    method: 'POST',
    body: JSON.stringify(body),
  })
}

export async function updateStaffRole(accessToken: string, id: string, admin_role: AdminRole) {
  return apiFetch<{ item: StaffMember }>(`${BASE}/${id}/role`, {
    accessToken,
    method: 'PATCH',
    body: JSON.stringify({ admin_role }),
  })
}

export async function toggleStaffActive(accessToken: string, id: string) {
  return apiFetch<{ item: StaffMember }>(`${BASE}/${id}/toggle-active`, {
    accessToken,
    method: 'POST',
  })
}
