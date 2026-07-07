'use client'

import { useState } from 'react'
import Link from 'next/link'
import { useTranslation } from 'react-i18next'
import { useAuth } from '@/context/AuthContext'
import { Input } from '@/components/ui/Input'
import { Button } from '@/components/ui/Button'
import { PageHeader } from '@/components/content/PageHeader'

export function ForgotPasswordPage() {
  const { t } = useTranslation()
  const { resetPassword, isConfigured } = useAuth()
  const [email, setEmail] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [sent, setSent] = useState(false)
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setError(null)
    const result = await resetPassword(email)
    setLoading(false)
    if (result.error) {
      setError(result.error)
      return
    }
    setSent(true)
  }

  return (
    <>
      <PageHeader title={t('auth.forgotTitle')} subtitle={t('auth.forgotSubtitle')} soft />
      <div className="mx-auto max-w-md px-4 py-10 sm:px-6">
        {!isConfigured ? (
          <p className="rounded-2xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-900">
            {t('setup.authRequired')}
          </p>
        ) : sent ? (
          <div className="rounded-3xl border border-cynophel-green/30 bg-cynophel-green/10 p-6 text-sm text-cynophel-navy">
            {t('auth.resetEmailSent')}
          </div>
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
            {error ? <p className="text-sm text-red-600">{error}</p> : null}
            <Button type="submit" className="w-full" disabled={loading}>
              {loading ? t('common.loading') : t('auth.sendResetLink')}
            </Button>
          </form>
        )}
        <p className="mt-6 text-center text-sm text-cynophel-muted">
          <Link href="/login" className="font-semibold text-cynophel-green-dark hover:underline">
            {t('auth.backToLogin')}
          </Link>
        </p>
      </div>
    </>
  )
}
