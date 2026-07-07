'use client'

import { useTranslation } from 'react-i18next'

export function LoadingState() {
  const { t } = useTranslation()
  return (
    <div className="flex min-h-[40vh] items-center justify-center">
      <p className="text-sm font-medium text-cynophel-muted">{t('common.loading')}</p>
    </div>
  )
}

export function EmptyState({ message }: { message: string }) {
  return (
    <div className="flex min-h-[30vh] items-center justify-center rounded-2xl border border-dashed border-cynophel-navy/15 bg-white p-8 text-center">
      <p className="text-sm text-cynophel-muted">{message}</p>
    </div>
  )
}
