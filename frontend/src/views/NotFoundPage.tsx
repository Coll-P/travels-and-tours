'use client'

import Link from 'next/link'
import { useTranslation } from 'react-i18next'
import { Button } from '@/components/ui/Button'

export function NotFoundPage() {
  const { t } = useTranslation()

  return (
    <div className="mx-auto flex min-h-[50vh] max-w-lg flex-col items-center justify-center px-4 py-16 text-center">
      <p className="text-5xl font-bold text-cynophel-navy">404</p>
      <h1 className="mt-4 text-xl font-semibold text-cynophel-navy">{t('common.notFound')}</h1>
      <Link href="/" className="mt-8">
        <Button>{t('brand.name')}</Button>
      </Link>
    </div>
  )
}
