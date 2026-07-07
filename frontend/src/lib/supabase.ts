/** @deprecated Import from `@/lib/supabase/client` instead */
export { createClient, isSupabaseConfigured } from '@/lib/supabase/client'

import { createClient } from '@/lib/supabase/client'

export function requireSupabase() {
  return createClient()
}
