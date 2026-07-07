'use client'

import Link from 'next/link'
import { useTranslation } from 'react-i18next'
import { PageHeader } from '@/components/content/PageHeader'

export function SignUpChooserPage() {
  const { t } = useTranslation()

  return (
    <>
      <PageHeader title={t('auth.chooseAccountTitle')} subtitle={t('auth.chooseAccountSubtitle')} soft />
      <div className="mx-auto max-w-3xl px-4 py-12 sm:px-6">
        <div className="grid gap-5 sm:grid-cols-2">
          <Link
            href="/sign-up/traveler"
            className="group rounded-3xl border border-cynophel-navy/8 bg-white p-8 shadow-sm transition hover:-translate-y-1 hover:border-cynophel-green/40 hover:shadow-lg"
          >
            <span className="text-3xl" aria-hidden>🧳</span>
            <h2 className="mt-4 text-xl font-semibold text-cynophel-navy">{t('auth.travelerCardTitle')}</h2>
            <p className="mt-2 text-sm leading-relaxed text-cynophel-muted">{t('auth.travelerCardBody')}</p>
            <span className="mt-6 inline-block text-sm font-bold text-cynophel-green-dark group-hover:underline">
              {t('auth.travelerSignUp')} →
            </span>
          </Link>
          <Link
            href="/sign-up/host"
            className="group rounded-3xl border border-cynophel-navy/8 bg-white p-8 shadow-sm transition hover:-translate-y-1 hover:border-cynophel-green/40 hover:shadow-lg"
          >
            <span className="text-3xl" aria-hidden>🏡</span>
            <h2 className="mt-4 text-xl font-semibold text-cynophel-navy">{t('auth.hostCardTitle')}</h2>
            <p className="mt-2 text-sm leading-relaxed text-cynophel-muted">{t('auth.hostCardBody')}</p>
            <span className="mt-6 inline-block text-sm font-bold text-cynophel-green-dark group-hover:underline">
              {t('auth.hostSignUp')} →
            </span>
          </Link>
        </div>
        <p className="mt-8 text-center text-sm text-cynophel-muted">
          {t('auth.hasAccount')}{' '}
          <Link href="/login" className="font-semibold text-cynophel-green-dark hover:underline">
            {t('nav.signIn')}
          </Link>
        </p>
      </div>
    </>
  )
}
