import { Link } from 'react-router-dom'
import { useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { useAuth } from '@/context/AuthContext'
import { Input } from '@/components/ui/Input'
import { Button } from '@/components/ui/Button'
import { PageHeader } from '@/components/content/PageHeader'

export function TravelerAccountPage() {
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
        title={t('auth.travelerAccountTitle')}
        subtitle={t('auth.travelerAccountSubtitle')}
        soft
      />
      <div className="mx-auto max-w-3xl px-4 py-10 sm:px-6">
        <div className="grid gap-6 lg:grid-cols-3">
          <div className="rounded-3xl border border-cynophel-navy/8 bg-white p-6 shadow-sm lg:col-span-2">
            <p className="text-xs font-bold uppercase tracking-widest text-cynophel-muted">
              {t('auth.profile')}
            </p>
            <p className="mt-2 text-sm text-cynophel-muted">{t('auth.signedInAs')}</p>
            <p className="font-semibold text-cynophel-navy">{user?.email}</p>

            <form onSubmit={(e) => void handleSave(e)} className="mt-6 space-y-4">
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
            <div className="rounded-3xl border border-cynophel-green/25 bg-cynophel-green/10 p-6">
              <h2 className="font-semibold text-cynophel-navy">{t('auth.travelerTrips')}</h2>
              <p className="mt-2 text-sm leading-relaxed text-cynophel-muted">{t('auth.bookingsNote')}</p>
            </div>
            <div className="rounded-3xl border border-cynophel-green/30 bg-cynophel-green/10 p-6">
              <h2 className="font-semibold text-cynophel-navy">{t('auth.cynocashBalance')}</h2>
              <p className="mt-2 text-3xl font-bold text-cynophel-navy">0</p>
              <p className="mt-2 text-sm text-cynophel-muted">{t('auth.cynocashNote')}</p>
              <Link to="/cynocash" className="mt-3 inline-block text-sm font-bold text-cynophel-green-dark hover:underline">
                {t('auth.cynocashLink')} →
              </Link>
            </div>
            <div className="rounded-3xl border border-cynophel-navy/8 bg-white p-6 shadow-sm">
              <h2 className="font-semibold text-cynophel-navy">{t('auth.savedTrips')}</h2>
              <p className="mt-2 text-sm text-cynophel-muted">{t('auth.savedTripsNote')}</p>
            </div>
          </div>
        </div>
      </div>
    </>
  )
}
