import { isSupabaseConfigured } from '@/lib/supabase/client'
import { useTranslation } from 'react-i18next'

export function SetupBanner() {
  const { t } = useTranslation()

  if (isSupabaseConfigured()) return null

  return (
    <div className="border-b border-amber-200 bg-amber-50 px-4 py-2 text-center text-sm text-amber-900">
      {t('setup.banner')}
    </div>
  )
}
