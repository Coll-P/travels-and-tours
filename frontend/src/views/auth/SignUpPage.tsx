'use client'

import { useState } from 'react'
import Link from 'next/link'
import { useRouter, useParams } from 'next/navigation'
import { useTranslation } from 'react-i18next'
import { useAuth } from '@/context/AuthContext'
import type { AccountType } from '@/lib/constants'
import { accountDashboardPath } from '@/lib/constants'
import { Input } from '@/components/ui/Input'
import { Button } from '@/components/ui/Button'
import { PageHeader } from '@/components/content/PageHeader'

export function SignUpPage() {
  const { type: typeParam } = useParams<{ type: string }>()
  const type = typeParam ?? 'traveler'
  const accountType: AccountType = type === 'host' ? 'host' : 'traveler'
  const { t } = useTranslation()
  const router = useRouter()
  const { signUp, signInWithGoogle, isConfigured } = useAuth()
  const [fullName, setFullName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [success, setSuccess] = useState(false)
  const [loading, setLoading] = useState(false)

  const title =
    accountType === 'host' ? t('auth.hostSignUpTitle') : t('auth.travelerSignUpTitle')
  const subtitle =
    accountType === 'host' ? t('auth.hostSignUpSubtitle') : t('auth.travelerSignUpSubtitle')

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setError(null)
    const result = await signUp(email, password, fullName, accountType)
    setLoading(false)
    if (result.error) {
      setError(result.error)
      return
    }
    setSuccess(true)
    setTimeout(() => router.push(accountDashboardPath(accountType)), 1500)
  }

  const handleGoogle = async () => {
    setError(null)
    const result = await signInWithGoogle(accountType)
    if (result.error) setError(result.error)
  }

  return (
    <>
      <PageHeader title={title} subtitle={subtitle} soft />
      <div className="mx-auto max-w-md px-4 py-10 sm:px-6">
        {!isConfigured ? (
          <p className="rounded-2xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-900">
            {t('setup.authRequired')}
          </p>
        ) : success ? (
          <p className="rounded-2xl border border-cynophel-green/30 bg-cynophel-green/10 px-4 py-3 text-sm text-cynophel-navy">
            {t('auth.signUpSuccess')}
          </p>
        ) : (
          <form
            onSubmit={(e) => void handleSubmit(e)}
            className="space-y-4 rounded-3xl border border-cynophel-navy/8 bg-white p-6 shadow-sm"
          >
            <Input
              label={t('auth.fullName')}
              autoComplete="name"
              required
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
            />
            <Input
              label={t('auth.email')}
              type="email"
              autoComplete="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
            <Input
              label={t('auth.password')}
              type="password"
              autoComplete="new-password"
              required
              minLength={8}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
            {error ? <p className="text-sm text-red-600">{error}</p> : null}
            <Button type="submit" className="w-full" disabled={loading}>
              {loading ? t('common.loading') : t('nav.signUp')}
            </Button>
            <Button type="button" variant="outline" className="w-full" onClick={() => void handleGoogle()}>
              {t('auth.continueGoogle')}
            </Button>
          </form>
        )}
        <p className="mt-6 text-center text-sm text-cynophel-muted">
          {t('auth.hasAccount')}{' '}
          <Link href="/login" className="font-semibold text-cynophel-green-dark hover:underline">
            {t('nav.signIn')}
          </Link>
        </p>
      </div>
    </>
  )
}
