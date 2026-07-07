export type UsersTab = 'all' | 'tourists' | 'hosts' | 'inactive' | 'cynocash'

export interface UsersCynocashSummary {
  totalUsers: number
  activeUsers: number
  touristCount: number
  hostCount: number
  adminCount: number
  totalCynocashBalance: number
  cynocashHolders: number
  recentLedgerCount: number
}

export interface UserListItem {
  id: string
  email: string
  full_name: string | null
  phone: string | null
  role: string
  account_type: string
  is_active: boolean
  created_at: string
  last_sign_in_at: string | null
  cynocash_eligible: boolean
  cynocash_balance: number
  cynocash_tx_count: number
  booking_count: number
  total_spent: number
  total_spent_currency: string
}

export interface CynocashLedgerEntry {
  id: string
  user_id: string
  points: number
  reason: string
  booking_id: string | null
  admin_note: string | null
  created_by: string | null
  created_at: string
}

export interface UserDetail extends UserListItem {
  locale: string | null
  country_code: string | null
  admin_role: string | null
  cynocash_ledger: CynocashLedgerEntry[]
  recent_bookings: {
    id: string
    booking_number: string
    booking_type: string
    status: string
    total_price: number
    currency: string
    created_at: string
  }[]
}

export interface UserListFilters {
  tab?: UsersTab
  search?: string
}

export interface RecentLedgerRow extends CynocashLedgerEntry {
  profiles?: { email: string; full_name: string | null } | { email: string; full_name: string | null }[]
}
