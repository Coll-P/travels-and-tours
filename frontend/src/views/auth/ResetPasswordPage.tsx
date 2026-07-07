'use client'

import { useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useTranslation } from 'react-i18next'
import { useAuth } from '@/context/AuthContext'
import { Input } from '@/components/ui/Input'
import { Button } from '@/components/ui/Button'
import { PageHeader } from '@/components/content/PageHeader'
import { accountDashboardPath } from '@/lib/constants'

export function ResetPasswordPage() {
  const { t } = useTranslation()
  const router = useRouter()
  const { updatePassword, isConfigured, user, accountType, loading: authLoading } = useAuth()
  const [password, setPassword] = useState('')
  const [confirm, setConfirm] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError(null)

    if (password.length < 8) {
      setError(t('auth.passwordMinLength'))
      return
    }

    if (password !== confirm) {
      setError(t('auth.passwordMismatch'))
      return
    }

    setLoading(true)
    const result = await updatePassword(password)
    setLoading(false)

    if (result.error) {
      setError(result.error)
      return
    }

    router.push(accountDashboardPath(accountType))
  }

  if (!isConfigured) {
    return (
      <div className="mx-auto max-w-md px-4 py-16 text-sm text-amber-900">
        {t('setup.authRequired')}
      </div>
    )
  }

  if (!authLoading && !user) {
    return (
      <div className="mx-auto max-w-md px-4 py-16 text-center">
        <p className="text-sm text-cynophel-muted">{t('auth.resetLinkExpired')}</p>
        <Link href="/forgot-password" className="mt-4 inline-block font-semibold text-cynophel-green-dark hover:underline">
          {t('auth.sendResetLink')}
        </Link>
      </div>
    )
  }

  return (
    <>
      <PageHeader title={t('auth.resetTitle')} subtitle={t('auth.resetSubtitle')} soft />
      <div className="mx-auto max-w-md px-4 py-10 sm:px-6">
        <form
          onSubmit={(e) => void handleSubmit(e)}
          className="space-y-4 rounded-3xl border border-cynophel-navy/8 bg-white p-6 shadow-sm"
        >
          <Input
            label={t('auth.newPassword')}
            type="password"
            autoComplete="new-password"
            required
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />
          <Input
            label={t('auth.confirmPassword')}
            type="password"
            autoComplete="new-password"
            required
            value={confirm}
            onChange={(e) => setConfirm(e.target.value)}
          />
          {error ? <p className="text-sm text-red-600">{error}</p> : null}
          <Button type="submit" className="w-full" disabled={loading}>
            {loading ? t('common.loading') : t('auth.updatePassword')}
          </Button>
        </form>
      </div>
    </>
  )
}
