'use client'

import Link from 'next/link'
import { useTranslation } from 'react-i18next'

export function OfflinePage() {
  const { t } = useTranslation()

  return (
    <div className="mx-auto flex min-h-[60vh] max-w-lg flex-col items-center justify-center px-6 text-center">
      <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-cynophel-navy text-2xl text-white">
        ✦
      </div>
      <h1 className="mt-6 text-2xl font-bold text-cynophel-navy">{t('offline.title')}</h1>
      <p className="mt-3 text-sm text-slate-600">{t('offline.body')}</p>
      <Link
        href="/"
        className="mt-6 rounded-xl bg-cynophel-navy px-5 py-2.5 text-sm font-semibold text-white"
      >
        {t('offline.retry')}
      </Link>
    </div>
  )
}
