import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { useAuth } from '@/context/AuthContext'
import { Input } from '@/components/ui/Input'
import { Button } from '@/components/ui/Button'
import { PageHeader } from '@/components/content/PageHeader'

export function SignInPage() {
  const { t } = useTranslation()
  const navigate = useNavigate()
  const { signIn, signInWithGoogle, isConfigured, accountType } = useAuth()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)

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
    navigate('/account')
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
            <Input
              label={t('auth.password')}
              type="password"
              autoComplete="current-password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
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
          <Link to="/sign-up" className="font-semibold text-cynophel-green-dark hover:underline">
            {t('nav.signUp')}
          </Link>
        </p>
      </div>
    </>
  )
}
