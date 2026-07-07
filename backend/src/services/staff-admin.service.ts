import { getSupabaseAdmin } from '../lib/supabase.js'
import type { AdminRole } from '../lib/admin-roles.js'
import { notifyStaffInvite } from './notification.service.js'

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

const STAFF_SELECT =
  'id, email, full_name, phone, admin_role, is_active, last_sign_in_at, created_at'

export async function listStaff(): Promise<StaffMember[]> {
  const supabase = getSupabaseAdmin()
  const { data, error } = await supabase
    .from('profiles')
    .select(STAFF_SELECT)
    .eq('role', 'admin')
    .not('admin_role', 'is', null)
    .order('created_at', { ascending: true })

  if (error) throw error
  return (data ?? []) as StaffMember[]
}

export async function inviteStaff(input: {
  email: string
  fullName?: string
  adminRole: AdminRole
  password?: string
}) {
  const supabase = getSupabaseAdmin()
  const email = input.email.trim().toLowerCase()

  const { data: authUser, error: authError } = await supabase.auth.admin.inviteUserByEmail(email, {
    data: {
      account_type: 'traveler',
      full_name: input.fullName?.trim() || null,
    },
  })

  if (authError) throw authError
  if (!authUser.user) throw new Error('Failed to create staff user')

  const { data, error } = await supabase
    .from('profiles')
    .update({
      role: 'admin',
      admin_role: input.adminRole,
      full_name: input.fullName?.trim() || null,
      is_active: true,
    })
    .eq('id', authUser.user.id)
    .select(STAFF_SELECT)
    .single()

  if (error) throw error

  void notifyStaffInvite({ email, role: input.adminRole })

  return data as StaffMember
}

export async function updateStaffRole(id: string, adminRole: AdminRole, actorId: string) {
  if (id === actorId) throw new Error('You cannot change your own role here')

  const supabase = getSupabaseAdmin()
  const { data, error } = await supabase
    .from('profiles')
    .update({ admin_role: adminRole, role: 'admin' })
    .eq('id', id)
    .select(STAFF_SELECT)
    .single()

  if (error) throw error
  return data as StaffMember
}

export async function toggleStaffActive(id: string, actorId: string) {
  if (id === actorId) throw new Error('You cannot deactivate your own account')

  const supabase = getSupabaseAdmin()
  const { data: current, error: fetchError } = await supabase
    .from('profiles')
    .select('id, is_active, admin_role')
    .eq('id', id)
    .eq('role', 'admin')
    .maybeSingle()

  if (fetchError) throw fetchError
  if (!current?.admin_role) throw new Error('Staff member not found')

  const { data, error } = await supabase
    .from('profiles')
    .update({ is_active: current.is_active === false })
    .eq('id', id)
    .select(STAFF_SELECT)
    .single()

  if (error) throw error
  return data as StaffMember
}
