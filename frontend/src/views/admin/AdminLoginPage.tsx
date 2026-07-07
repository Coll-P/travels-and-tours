'use client'

import { useEffect, useState, type FormEvent } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import { useTranslation } from 'react-i18next'
import { createClient } from '@/lib/supabase/client'
import {
  ADMIN_LOGIN_ERROR,
  enrollTotpFactor,
  getAuthenticatorAssuranceLevel,
  getVerifiedTotpFactor,
  isStaffProfile,
  loadAdminProfile,
  startTotpChallenge,
  totpQrCodeDataUrl,
  verifyTotpCode,
  verifyTotpEnrollment,
} from '@/lib/admin-auth'
import { ADMIN_HOME_PATH } from '@/lib/admin-roles'

type Step = 'credentials' | 'mfa' | 'mfa_setup'

export function AdminLoginPage() {
  const { t } = useTranslation()
  const router = useRouter()
  const searchParams = useSearchParams()
  const redirectTo = searchParams.get('redirect') ?? ADMIN_HOME_PATH

  const [step, setStep] = useState<Step>('credentials')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [code, setCode] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [pending, setPending] = useState(false)
  const [factorId, setFactorId] = useState<string | null>(null)
  const [challengeId, setChallengeId] = useState<string | null>(null)
  const [enrollQr, setEnrollQr] = useState<string | null>(null)
  const [enrollSecret, setEnrollSecret] = useState<string | null>(null)
  const [enrollFactorId, setEnrollFactorId] = useState<string | null>(null)
  const [setupError, setSetupError] = useState<string | null>(null)

  useEffect(() => {
    void (async () => {
      const client = createClient()
      const { data } = await client.auth.getSession()
      if (!data.session) return

      const profile = await loadAdminProfile(data.session.user.id)
      if (!isStaffProfile(profile)) return

      const aal = await getAuthenticatorAssuranceLevel()
      if (aal.currentLevel === 'aal2') {
        router.replace(redirectTo.startsWith('/admin') ? redirectTo : ADMIN_HOME_PATH)
      }
    })()
  }, [router, redirectTo])

  const failLogin = async () => {
    await createClient().auth.signOut()
    setError(ADMIN_LOGIN_ERROR)
    setStep('credentials')
    setPassword('')
    setCode('')
    setFactorId(null)
    setChallengeId(null)
  }

  const handleCredentials = async (e: FormEvent) => {
    e.preventDefault()
    setError(null)
    setPending(true)

    try {
      const client = createClient()
      const { data, error: signInError } = await client.auth.signInWithPassword({
        email: email.trim(),
        password,
      })

      if (signInError || !data.user) {
        await failLogin()
        return
      }

      const profile = await loadAdminProfile(data.user.id)
      if (!isStaffProfile(profile)) {
        await failLogin()
        return
      }

      const factor = await getVerifiedTotpFactor()
      if (!factor) {
        setSetupError(null)
        try {
          const enrollment = await enrollTotpFactor()
          setEnrollFactorId(enrollment.id)
          setEnrollQr(enrollment.totp.qr_code)
          setEnrollSecret(enrollment.totp.secret)
        } catch (err) {
          setEnrollQr(null)
          setEnrollSecret(null)
          setEnrollFactorId(null)
          setSetupError(err instanceof Error ? err.message : t('admin.login.mfaSetupUnavailable'))
        }
        setStep('mfa_setup')
        return
      }

      const challenge = await startTotpChallenge(factor.id)
      setFactorId(factor.id)
      setChallengeId(challenge)
      setStep('mfa')
    } catch {
      await failLogin()
    } finally {
      setPending(false)
    }
  }

  const handleMfa = async (e: FormEvent) => {
    e.preventDefault()
    if (!factorId || !challengeId) return

    setError(null)
    setPending(true)

    try {
      await verifyTotpCode(factorId, challengeId, code.trim())
      const destination = redirectTo.startsWith('/admin') ? redirectTo : ADMIN_HOME_PATH
      router.replace(destination)
    } catch {
      setError(t('admin.login.mfaInvalid'))
      setCode('')
    } finally {
      setPending(false)
    }
  }

  const handleMfaEnroll = async (e: FormEvent) => {
    e.preventDefault()
    if (!enrollFactorId) return

    setError(null)
    setPending(true)

    try {
      await verifyTotpEnrollment(enrollFactorId, code.trim())
      const destination = redirectTo.startsWith('/admin') ? redirectTo : ADMIN_HOME_PATH
      router.replace(destination)
    } catch {
      setError(t('admin.login.mfaInvalid'))
      setCode('')
    } finally {
      setPending(false)
    }
  }

  const inputClass =
    'w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm text-slate-900 outline-none focus:border-slate-500 focus:ring-2 focus:ring-slate-200'

  return (
    <div className="flex min-h-screen items-center justify-center bg-slate-100 px-4">
      <div className="w-full max-w-sm">
        <div className="mb-8 text-center">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-slate-900 text-lg font-bold text-white">
            C
          </div>
          <p className="mt-4 text-xs font-bold uppercase tracking-[0.25em] text-slate-500">
            Cynophel
          </p>
          <h1 className="mt-1 text-xl font-semibold text-slate-900">{t('admin.login.portalLabel')}</h1>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
          {step === 'credentials' ? (
            <form onSubmit={(e) => void handleCredentials(e)} className="space-y-4">
              <label className="block">
                <span className="mb-1 block text-xs font-semibold uppercase tracking-wide text-slate-500">
                  {t('admin.login.email')}
                </span>
                <input
                  type="email"
                  required
                  autoComplete="username"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className={inputClass}
                />
              </label>
              <label className="block">
                <span className="mb-1 block text-xs font-semibold uppercase tracking-wide text-slate-500">
                  {t('admin.login.password')}
                </span>
                <input
                  type="password"
                  required
                  autoComplete="current-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className={inputClass}
                />
              </label>

              {error ? (
                <p className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700" role="alert">
                  {error}
                </p>
              ) : null}

              <button
                type="submit"
                disabled={pending}
                className="w-full rounded-lg bg-slate-900 py-2.5 text-sm font-semibold text-white hover:bg-slate-800 disabled:opacity-60"
              >
                {pending ? t('admin.login.signingIn') : t('admin.login.signIn')}
              </button>
            </form>
          ) : null}

          {step === 'mfa' ? (
            <form onSubmit={(e) => void handleMfa(e)} className="space-y-4">
              <p className="text-sm text-slate-600">{t('admin.login.mfaPrompt')}</p>
              <label className="block">
                <span className="mb-1 block text-xs font-semibold uppercase tracking-wide text-slate-500">
                  {t('admin.login.mfaCode')}
                </span>
                <input
                  type="text"
                  inputMode="numeric"
                  pattern="[0-9]*"
                  maxLength={6}
                  required
                  autoComplete="one-time-code"
                  value={code}
                  onChange={(e) => setCode(e.target.value.replace(/\D/g, '').slice(0, 6))}
                  className={`${inputClass} text-center text-lg tracking-[0.35em]`}
                />
              </label>

              {error ? (
                <p className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700" role="alert">
                  {error}
                </p>
              ) : null}

              <button
                type="submit"
                disabled={pending || code.length !== 6}
                className="w-full rounded-lg bg-slate-900 py-2.5 text-sm font-semibold text-white hover:bg-slate-800 disabled:opacity-60"
              >
                {pending ? t('admin.login.verifying') : t('admin.login.verify')}
              </button>
            </form>
          ) : null}

          {step === 'mfa_setup' ? (
            <div className="space-y-4">
              <div className="text-sm text-slate-600">
                <p className="font-medium text-slate-900">{t('admin.login.mfaSetupTitle')}</p>
                <p className="mt-1">{t('admin.login.mfaSetupBody')}</p>
              </div>

              {enrollQr && enrollFactorId ? (
                <form onSubmit={(e) => void handleMfaEnroll(e)} className="space-y-4">
                  <div className="mx-auto flex max-w-[220px] justify-center rounded-lg border border-slate-200 bg-white p-3">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={totpQrCodeDataUrl(enrollQr)}
                      alt="Scan with authenticator app"
                      width={200}
                      height={200}
                      className="h-[200px] w-[200px]"
                    />
                  </div>
                  {enrollSecret ? (
                    <p className="break-all text-center text-xs text-slate-500">
                      {t('admin.login.mfaManualKey')}: <span className="font-mono">{enrollSecret}</span>
                    </p>
                  ) : null}
                  <label className="block">
                    <span className="mb-1 block text-xs font-semibold uppercase tracking-wide text-slate-500">
                      {t('admin.login.mfaCode')}
                    </span>
                    <input
                      type="text"
                      inputMode="numeric"
                      pattern="[0-9]*"
                      maxLength={6}
                      required
                      autoComplete="one-time-code"
                      value={code}
                      onChange={(e) => setCode(e.target.value.replace(/\D/g, '').slice(0, 6))}
                      className={`${inputClass} text-center text-lg tracking-[0.35em]`}
                    />
                  </label>
                  {error ? (
                    <p className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700" role="alert">
                      {error}
                    </p>
                  ) : null}
                  <button
                    type="submit"
                    disabled={pending || code.length !== 6}
                    className="w-full rounded-lg bg-slate-900 py-2.5 text-sm font-semibold text-white hover:bg-slate-800 disabled:opacity-60"
                  >
                    {pending ? t('admin.login.verifying') : t('admin.login.mfaEnrollSubmit')}
                  </button>
                </form>
              ) : (
                <div className="space-y-2">
                  <p className="rounded-lg bg-amber-50 px-3 py-2 text-sm text-amber-900">
                    {t('admin.login.mfaSetupUnavailable')}
                  </p>
                  {setupError ? (
                    <p className="rounded-lg bg-red-50 px-3 py-2 text-xs text-red-700">{setupError}</p>
                  ) : null}
                </div>
              )}

              <button
                type="button"
                onClick={() => void createClient().auth.signOut().then(() => setStep('credentials'))}
                className="w-full rounded-lg border border-slate-300 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50"
              >
                {t('admin.login.backToLogin')}
              </button>
            </div>
          ) : null}
        </div>

        <p className="mt-6 text-center text-xs text-slate-400">{t('admin.login.internalOnly')}</p>
      </div>
    </div>
  )
}
