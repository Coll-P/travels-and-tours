import { useQuery } from '@tanstack/react-query'
import { useAuth } from '@/context/AuthContext'
import { createClient, isSupabaseConfigured } from '@/lib/supabase/client'
import { isCynocashEligibleRole } from '@/lib/cynocash'
import type { CynocashBalance } from '@/types/property'

async function fetchCynocashBalance(userId: string): Promise<CynocashBalance> {
  const { data, error } = await createClient()
    .from('cynocash_ledger')
    .select('points')
    .eq('user_id', userId)

  if (error) throw error

  const rows = data ?? []
  return {
    balance: rows.reduce((sum, row) => sum + (row.points ?? 0), 0),
    transactionCount: rows.length,
  }
}

export function useCynocashBalance() {
  const { user, isConfigured, profile } = useAuth()
  const eligible = isCynocashEligibleRole(profile?.role)

  return useQuery({
    queryKey: ['cynocash-balance', user?.id],
    queryFn: () => fetchCynocashBalance(user!.id),
    enabled: isConfigured && isSupabaseConfigured() && Boolean(user?.id) && eligible,
    staleTime: 30_000,
  })
}
