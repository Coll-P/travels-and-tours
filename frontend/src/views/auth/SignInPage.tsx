'use client'

import { useState } from 'react'
import Link from 'next/link'
import { useRouter, useSearchParams } from 'next/navigation'
import { useTranslation } from 'react-i18next'
import { useAuth } from '@/context/AuthContext'
import { Input } from '@/components/ui/Input'
import { Button } from '@/components/ui/Button'
import { PageHeader } from '@/components/content/PageHeader'

export function SignInPage() {
  const { t } = useTranslation()
  const router = useRouter()
  const searchParams = useSearchParams()
  const { signIn, signInWithGoogle, isConfigured, accountType } = useAuth()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState<string | null>(
    searchParams.get('error') === 'auth_callback_failed' ? t('auth.callbackFailed') : null,
  )
  const [loading, setLoading] = useState(false)

  const redirectTo = searchParams.get('redirect') || '/account'

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setError(null)
    const result = await signIn(email, password)
    setLoading(false)
    if (result.error) {
      setError(result.error)
      return
    }
    router.push(redirectTo.startsWith('/') ? redirectTo : '/account')
  }

  const handleGoogle = async () => {
    setError(null)
    const result = await signInWithGoogle(accountType)
    if (result.error) setError(result.error)
  }

  return (
    <>
      <PageHeader title={t('auth.signInTitle')} subtitle={t('auth.signInSubtitle')} soft />
      <div className="mx-auto max-w-md px-4 py-10 sm:px-6">
        {!isConfigured ? (
          <p className="rounded-2xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-900">
            {t('setup.authRequired')}
          </p>
        ) : (
          <form
            onSubmit={(e) => void handleSubmit(e)}
            className="space-y-4 rounded-3xl border border-cynophel-navy/8 bg-white p-6 shadow-sm"
          >
            <Input
              label={t('auth.email')}
              type="email"
              autoComplete="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
            <div>
              <Input
                label={t('auth.password')}
                type="password"
                autoComplete="current-password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
              <div className="mt-2 text-right">
                <Link
                  href="/forgot-password"
                  className="text-sm font-semibold text-cynophel-green-dark hover:underline"
                >
                  {t('auth.forgotPassword')}
                </Link>
              </div>
            </div>
            {error ? <p className="text-sm text-red-600">{error}</p> : null}
            <Button type="submit" className="w-full" disabled={loading}>
              {loading ? t('common.loading') : t('nav.signIn')}
            </Button>
            <Button type="button" variant="outline" className="w-full" onClick={() => void handleGoogle()}>
              {t('auth.continueGoogle')}
            </Button>
          </form>
        )}
        <p className="mt-6 text-center text-sm text-cynophel-muted">
          {t('auth.noAccount')}{' '}
          <Link href="/sign-up" className="font-semibold text-cynophel-green-dark hover:underline">
            {t('nav.signUp')}
          </Link>
        </p>
      </div>
    </>
  )
}
