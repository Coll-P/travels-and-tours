import { getSupabaseAdmin } from '../lib/supabase.js'
import { isCynocashEligibleRole } from '../lib/cynocash.js'
import { sendEmail } from './notification.service.js'
import type {
  CynocashLedgerEntry,
  UserDetail,
  UserListFilters,
  UserListItem,
  UsersCynocashSummary,
} from '../types/users-cynocash.js'

const PROFILE_SELECT =
  'id, email, full_name, phone, role, account_type, is_active, created_at, last_sign_in_at, locale, country_code, admin_role'

async function getBookingCounts(): Promise<Map<string, number>> {
  const client = getSupabaseAdmin()
  const { data, error } = await client.from('bookings').select('user_id')
  if (error) throw error

  const counts = new Map<string, number>()
  for (const row of data ?? []) {
    counts.set(row.user_id, (counts.get(row.user_id) ?? 0) + 1)
  }
  return counts
}

async function getTotalSpentByUser(): Promise<Map<string, { total: number; currency: string }>> {
  const client = getSupabaseAdmin()
  const { data, error } = await client
    .from('bookings')
    .select('user_id, total_price, currency, status')
    .in('status', ['confirmed', 'completed'])

  if (error) throw error

  const totals = new Map<string, { total: number; currency: string }>()
  for (const row of data ?? []) {
    if (!row.user_id) continue
    const current = totals.get(row.user_id) ?? { total: 0, currency: String(row.currency ?? 'USD') }
    current.total += Number(row.total_price ?? 0)
    totals.set(row.user_id, current)
  }
  return totals
}

async function getAdminUserIds(): Promise<Set<string>> {
  const client = getSupabaseAdmin()
  const { data, error } = await client.from('profiles').select('id').eq('role', 'admin')
  if (error) throw error
  return new Set((data ?? []).map((row) => row.id))
}

async function getCynocashBalances(): Promise<
  Map<string, { balance: number; txCount: number; lastActivity: string | null }>
> {
  const client = getSupabaseAdmin()
  const [adminIds, ledgerResult] = await Promise.all([
    getAdminUserIds(),
    client.from('cynocash_ledger').select('user_id, points, created_at'),
  ])

  if (ledgerResult.error) throw ledgerResult.error

  const map = new Map<string, { balance: number; txCount: number; lastActivity: string | null }>()
  for (const row of ledgerResult.data ?? []) {
    if (adminIds.has(row.user_id)) continue
    const current = map.get(row.user_id) ?? { balance: 0, txCount: 0, lastActivity: null }
    current.balance += row.points ?? 0
    current.txCount += 1
    if (!current.lastActivity || row.created_at > current.lastActivity) {
      current.lastActivity = row.created_at
    }
    map.set(row.user_id, current)
  }
  return map
}

function matchesSearch(user: UserListItem, search: string): boolean {
  const needle = search.trim().toLowerCase()
  if (!needle) return true
  const haystack = [user.email, user.full_name, user.phone, user.id].filter(Boolean).join(' ').toLowerCase()
  return haystack.includes(needle)
}

function mapUserRow(
  profile: Record<string, unknown>,
  cynocash: { balance: number; txCount: number },
  bookingCount: number,
  spent: { total: number; currency: string },
): UserListItem {
  const role = String(profile.role)
  const eligible = isCynocashEligibleRole(role)

  return {
    id: String(profile.id),
    email: String(profile.email),
    full_name: (profile.full_name as string | null) ?? null,
    phone: (profile.phone as string | null) ?? null,
    role,
    account_type: String(profile.account_type),
    is_active: profile.is_active !== false,
    created_at: String(profile.created_at),
    last_sign_in_at: (profile.last_sign_in_at as string | null) ?? null,
    cynocash_eligible: eligible,
    cynocash_balance: eligible ? cynocash.balance : 0,
    cynocash_tx_count: eligible ? cynocash.txCount : 0,
    booking_count: bookingCount,
    total_spent: spent.total,
    total_spent_currency: spent.currency,
  }
}

export async function getUsersCynocashSummary(): Promise<UsersCynocashSummary> {
  const client = getSupabaseAdmin()
  const { data: profiles, error } = await client.from('profiles').select('id, role, is_active')
  if (error) throw error

  const cynocash = await getCynocashBalances()
  const rows = profiles ?? []
  const eligibleRows = rows.filter((r) => isCynocashEligibleRole(r.role))

  let totalCynocashBalance = 0
  let cynocashHolders = 0
  for (const row of eligibleRows) {
    const entry = cynocash.get(row.id)
    if (!entry) continue
    totalCynocashBalance += entry.balance
    if (entry.balance > 0) cynocashHolders += 1
  }

  const thirtyDaysAgo = new Date()
  thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30)
  const adminIds = await getAdminUserIds()
  const { data: recentLedger } = await client
    .from('cynocash_ledger')
    .select('user_id, created_at')
    .gte('created_at', thirtyDaysAgo.toISOString())

  const recentLedgerCount = (recentLedger ?? []).filter((row) => !adminIds.has(row.user_id)).length

  return {
    totalUsers: rows.length,
    activeUsers: rows.filter((r) => r.is_active !== false).length,
    touristCount: rows.filter((r) => r.role === 'tourist').length,
    hostCount: rows.filter((r) => r.role === 'host').length,
    adminCount: rows.filter((r) => r.role === 'admin').length,
    totalCynocashBalance,
    cynocashHolders,
    recentLedgerCount,
  }
}

export async function listUsers(filters: UserListFilters = {}): Promise<UserListItem[]> {
  const client = getSupabaseAdmin()
  const limit = filters.limit ?? 200

  let query = client.from('profiles').select(PROFILE_SELECT).order('created_at', { ascending: false }).limit(limit)

  if (filters.role) query = query.eq('role', filters.role)
  if (filters.tab === 'tourists') query = query.eq('role', 'tourist')
  if (filters.tab === 'hosts') query = query.eq('role', 'host')
  if (filters.tab === 'inactive') query = query.eq('is_active', false)

  const { data, error } = await query
  if (error) throw error

  const [cynocashMap, bookingCounts, spentMap] = await Promise.all([
    getCynocashBalances(),
    getBookingCounts(),
    getTotalSpentByUser(),
  ])

  let items = (data ?? []).map((profile) => {
    const cynocash = cynocashMap.get(profile.id) ?? { balance: 0, txCount: 0, lastActivity: null }
    const spent = spentMap.get(profile.id) ?? { total: 0, currency: 'USD' }
    return mapUserRow(profile, cynocash, bookingCounts.get(profile.id) ?? 0, spent)
  })

  if (filters.tab === 'cynocash') {
    items = items.filter(
      (u) => u.cynocash_eligible && (u.cynocash_balance > 0 || u.cynocash_tx_count > 0),
    )
    items.sort((a, b) => b.cynocash_balance - a.cynocash_balance)
  }

  if (filters.search?.trim()) {
    items = items.filter((item) => matchesSearch(item, filters.search!))
  }

  return items
}

export async function getUserDetail(id: string): Promise<UserDetail> {
  const client = getSupabaseAdmin()

  const { data: profile, error } = await client.from('profiles').select(PROFILE_SELECT).eq('id', id).maybeSingle()
  if (error) throw error
  if (!profile) throw new Error('User not found')

  const [cynocashMap, bookingCounts, spentMap] = await Promise.all([
    getCynocashBalances(),
    getBookingCounts(),
    getTotalSpentByUser(),
  ])
  const cynocash = cynocashMap.get(id) ?? { balance: 0, txCount: 0, lastActivity: null }
  const spent = spentMap.get(id) ?? { total: 0, currency: 'USD' }

  const eligible = isCynocashEligibleRole(String(profile.role))

  const { data: ledger, error: ledgerError } = eligible
    ? await client
        .from('cynocash_ledger')
        .select('id, user_id, points, reason, booking_id, admin_note, created_by, created_at')
        .eq('user_id', id)
        .order('created_at', { ascending: false })
        .limit(50)
    : { data: [], error: null }

  if (ledgerError) throw ledgerError

  const { data: bookings, error: bookingsError } = await client
    .from('bookings')
    .select('id, booking_number, booking_type, status, total_price, currency, created_at')
    .eq('user_id', id)
    .order('created_at', { ascending: false })
    .limit(10)

  if (bookingsError) throw bookingsError

  return {
    ...mapUserRow(profile, cynocash, bookingCounts.get(id) ?? 0, spent),
    locale: (profile.locale as string | null) ?? null,
    country_code: (profile.country_code as string | null) ?? null,
    admin_role: (profile.admin_role as string | null) ?? null,
    cynocash_ledger: (ledger ?? []) as CynocashLedgerEntry[],
    recent_bookings: bookings ?? [],
  }
}

export async function toggleUserActive(id: string, actorId: string) {
  if (id === actorId) throw new Error('You cannot deactivate your own account')

  const client = getSupabaseAdmin()
  const { data: profile, error: fetchError } = await client
    .from('profiles')
    .select('id, is_active, admin_role, role')
    .eq('id', id)
    .maybeSingle()

  if (fetchError) throw fetchError
  if (!profile) throw new Error('User not found')
  if (profile.admin_role) throw new Error('Admin staff accounts cannot be deactivated here')

  const nextActive = profile.is_active === false

  const { data, error } = await client
    .from('profiles')
    .update({ is_active: nextActive })
    .eq('id', id)
    .select(PROFILE_SELECT)
    .single()

  if (error) throw error

  const cynocashMap = await getCynocashBalances()
  const bookingCounts = await getBookingCounts()
  const spentMap = await getTotalSpentByUser()
  const cynocash = cynocashMap.get(id) ?? { balance: 0, txCount: 0, lastActivity: null }
  const spent = spentMap.get(id) ?? { total: 0, currency: 'USD' }

  return mapUserRow(data, cynocash, bookingCounts.get(id) ?? 0, spent)
}

export async function emailUser(
  userId: string,
  input: { subject: string; message: string },
): Promise<{ ok: boolean }> {
  const subject = input.subject.trim()
  const message = input.message.trim()
  if (!subject) throw new Error('Subject is required')
  if (!message) throw new Error('Message is required')

  const client = getSupabaseAdmin()
  const { data: profile, error } = await client
    .from('profiles')
    .select('id, email, full_name, role')
    .eq('id', userId)
    .maybeSingle()

  if (error) throw error
  if (!profile) throw new Error('User not found')
  if (!profile.email) throw new Error('User has no email address')

  const html = `<p>${message.replace(/\n/g, '<br>')}</p>`
  const result = await sendEmail({
    to: profile.email,
    subject,
    html,
  })

  if (!result.ok) {
    throw new Error(result.error ?? 'Email could not be sent')
  }

  return { ok: true }
}

export async function adjustCynocash(
  userId: string,
  adminId: string,
  input: { points: number; reason: string; admin_note?: string },
) {
  if (!Number.isInteger(input.points) || input.points === 0) {
    throw new Error('Points must be a non-zero whole number')
  }
  if (!input.reason.trim()) throw new Error('Reason is required')

  const client = getSupabaseAdmin()
  const { data: profile, error: profileError } = await client
    .from('profiles')
    .select('id, role')
    .eq('id', userId)
    .maybeSingle()

  if (profileError) throw profileError
  if (!profile) throw new Error('User not found')
  if (!isCynocashEligibleRole(profile.role)) {
    throw new Error('Admin accounts are not eligible for Cynocash rewards')
  }

  const cynocashMap = await getCynocashBalances()
  const current = cynocashMap.get(userId)?.balance ?? 0
  if (current + input.points < 0) {
    throw new Error('Adjustment would make balance negative')
  }

  const { error } = await client.from('cynocash_ledger').insert({
    user_id: userId,
    points: input.points,
    reason: input.reason.trim(),
    admin_note: input.admin_note?.trim() || null,
    created_by: adminId,
  })

  if (error) throw error
  return getUserDetail(userId)
}

export async function listRecentCynocashLedger(limit = 50) {
  const client = getSupabaseAdmin()
  const { data, error } = await client
    .from('cynocash_ledger')
    .select(
      'id, user_id, points, reason, booking_id, admin_note, created_by, created_at, profiles!cynocash_ledger_user_id_fkey(email, full_name, role)',
    )
    .order('created_at', { ascending: false })
    .limit(limit * 2)

  if (error) throw error

  return (data ?? [])
    .filter((row) => {
      const profile = Array.isArray(row.profiles) ? row.profiles[0] : row.profiles
      return profile?.role !== 'admin'
    })
    .slice(0, limit)
}

export function usersToCsv(items: UserListItem[]): string {
  const headers = [
    'Email',
    'Name',
    'Role',
    'Active',
    'Cynocash balance',
    'Bookings',
    'Total spent',
    'Joined',
    'Last sign-in',
  ]

  const rows = items.map((u) => [
    u.email,
    u.full_name ?? '',
    u.role,
    u.is_active ? 'yes' : 'no',
    String(u.cynocash_eligible ? u.cynocash_balance : 'N/A'),
    String(u.booking_count),
    u.total_spent > 0 ? `${u.total_spent_currency} ${u.total_spent}` : '0',
    u.created_at,
    u.last_sign_in_at ?? '',
  ])

  const escape = (value: string) => `"${value.replace(/"/g, '""')}"`
  return [headers, ...rows].map((row) => row.map(escape).join(',')).join('\n')
}
