'use client'

import { useTranslation } from 'react-i18next'
import { PageHeader } from '@/components/content/PageHeader'
import Link from 'next/link'
import { Button } from '@/components/ui/Button'

export function HotelsPage() {
  const { t } = useTranslation()

  return (
    <>
      <PageHeader title={t('nav.hotels')} subtitle={t('hubs.stays.hotelsSubtitle')} soft />
      <div className="mx-auto max-w-lg px-4 py-16 text-center sm:px-6">
        <div className="rounded-3xl border border-cynophel-navy/8 bg-white p-10 shadow-sm">
          <p className="text-4xl" aria-hidden>🏨</p>
          <h2 className="mt-4 text-xl font-semibold text-cynophel-navy">{t('hubs.stays.hotelsComing')}</h2>
          <p className="mt-3 text-sm leading-relaxed text-cynophel-muted">{t('hubs.stays.hotelsComingBody')}</p>
          <Link href="/stays/bnb" className="mt-8 inline-block">
            <Button>{t('nav.bnb')}</Button>
          </Link>
        </div>
      </div>
    </>
  )
}
