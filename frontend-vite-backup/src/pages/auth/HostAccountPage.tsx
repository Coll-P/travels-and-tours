import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { useAuth } from '@/context/AuthContext'
import { Input } from '@/components/ui/Input'
import { Button } from '@/components/ui/Button'
import { PageHeader } from '@/components/content/PageHeader'

const HOST_PLACEHOLDERS = ['listings', 'calendar', 'earnings'] as const

export function HostAccountPage() {
  const { t } = useTranslation()
  const { user, profile, updateProfile, signOut } = useAuth()
  const [fullName, setFullName] = useState(profile?.full_name ?? '')
  const [phone, setPhone] = useState(profile?.phone ?? '')
  const [message, setMessage] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    setFullName(profile?.full_name ?? '')
    setPhone(profile?.phone ?? '')
  }, [profile])

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setError(null)
    setMessage(null)
    const result = await updateProfile({ full_name: fullName, phone })
    setLoading(false)
    if (result.error) {
      setError(result.error)
      return
    }
    setMessage(t('auth.profileSaved'))
  }

  return (
    <>
      <PageHeader
        title={t('auth.hostAccountTitle')}
        subtitle={t('auth.hostAccountSubtitle')}
        soft
      />
      <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6">
        <div className="mb-8 rounded-2xl border border-cynophel-navy/8 bg-cynophel-navy p-6 text-white sm:p-8">
          <p className="text-xs font-bold uppercase tracking-widest text-cynophel-green">
            {t('auth.hostBadge')}
          </p>
          <p className="mt-2 text-lg font-semibold">{profile?.full_name || user?.email}</p>
          <p className="mt-1 text-sm text-white/75">{t('auth.hostWelcome')}</p>
        </div>

        <div className="grid gap-6 lg:grid-cols-3">
          <div className="rounded-3xl border border-cynophel-navy/8 bg-white p-6 shadow-sm lg:col-span-2">
            <p className="text-xs font-bold uppercase tracking-widest text-cynophel-muted">
              {t('auth.profile')}
            </p>
            <form onSubmit={(e) => void handleSave(e)} className="mt-4 space-y-4">
              <Input
                label={t('auth.fullName')}
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
              />
              <Input
                label={t('auth.phone')}
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
              />
              {error ? <p className="text-sm text-red-600">{error}</p> : null}
              {message ? <p className="text-sm text-cynophel-green-dark">{message}</p> : null}
              <div className="flex flex-wrap gap-3">
                <Button type="submit" disabled={loading}>
                  {loading ? t('common.loading') : t('auth.saveProfile')}
                </Button>
                <Button type="button" variant="outline" onClick={() => void signOut()}>
                  {t('nav.signOut')}
                </Button>
              </div>
            </form>
          </div>

          <div className="space-y-4">
            {HOST_PLACEHOLDERS.map((key) => (
              <div
                key={key}
                className="rounded-3xl border border-dashed border-cynophel-navy/15 bg-cynophel-surface/50 p-5"
              >
                <h3 className="font-semibold text-cynophel-navy">{t(`auth.host.${key}`)}</h3>
                <p className="mt-1 text-sm text-cynophel-muted">{t(`auth.host.${key}Note`)}</p>
              </div>
            ))}
            <Link to="/stays" className="block">
              <Button variant="secondary" className="w-full">{t('auth.host.browseStays')}</Button>
            </Link>
          </div>
        </div>
      </div>
    </>
  )
}
