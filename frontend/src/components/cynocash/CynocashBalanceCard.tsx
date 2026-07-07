'use client'

import Link from 'next/link'
import { useTranslation } from 'react-i18next'
import { useAuth } from '@/context/AuthContext'
import { useCynocashBalance } from '@/hooks/useCynocash'
import { isCynocashEligibleRole } from '@/lib/cynocash'
import { LoadingState } from '@/components/content/LoadingState'

export function CynocashBalanceCard({ compact = false }: { compact?: boolean }) {
  const { t } = useTranslation()
  const { user, profile } = useAuth()
  const { data, isLoading, isError } = useCynocashBalance()

  if (user && !isCynocashEligibleRole(profile?.role)) {
    return null
  }

  if (!user) {
    return (
      <div className={`rounded-3xl border border-cynophel-green/30 bg-cynophel-green/10 ${compact ? 'p-5' : 'p-6'}`}>
        <h2 className="font-semibold text-cynophel-navy">{t('cynocash.yourBalance')}</h2>
        <p className="mt-2 text-sm text-cynophel-muted">{t('cynocash.signInForBalance')}</p>
        <Link
          href="/login"
          className="mt-4 inline-block text-sm font-bold text-cynophel-green-dark hover:underline"
        >
          {t('nav.signIn')} →
        </Link>
      </div>
    )
  }

  if (isLoading) {
    return (
      <div className={`rounded-3xl border border-cynophel-green/30 bg-cynophel-green/10 ${compact ? 'p-5' : 'p-6'}`}>
        <LoadingState />
      </div>
    )
  }

  const balance = isError ? 0 : (data?.balance ?? 0)
  const txCount = data?.transactionCount ?? 0

  return (
    <div className={`rounded-3xl border border-cynophel-green/30 bg-cynophel-green/10 ${compact ? 'p-5' : 'p-6'}`}>
      <p className="text-xs font-bold uppercase tracking-widest text-cynophel-muted">
        {t('cynocash.yourBalance')}
      </p>
      <p className="mt-2 text-3xl font-bold text-cynophel-navy sm:text-4xl">
        {balance.toLocaleString()} <span className="text-lg font-semibold text-cynophel-green-dark">CC</span>
      </p>
      <p className="mt-2 text-sm text-cynophel-muted">
        {txCount > 0
          ? t('cynocash.transactions', { count: txCount })
          : t('cynocash.noTransactionsYet')}
      </p>

      <div className="mt-4 rounded-2xl bg-white/70 p-4">
        <p className="text-xs font-bold uppercase tracking-widest text-cynophel-muted">
          {t('cynocash.howToEarnTitle')}
        </p>
        <ul className="mt-2 space-y-1.5 text-sm text-cynophel-navy">
          {(t('cynocash.earnList', { returnObjects: true }) as string[]).map((item) => (
            <li key={item} className="flex gap-2">
              <span className="text-cynophel-green-dark">+</span>
              <span>{item}</span>
            </li>
          ))}
        </ul>
      </div>

      <Link
        href="/cynocash#earn"
        className="mt-4 inline-block text-sm font-bold text-cynophel-green-dark hover:underline"
      >
        {t('cynocash.fullRulesLink')} →
      </Link>
    </div>
  )
}
