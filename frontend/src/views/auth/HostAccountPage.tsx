'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import { useTranslation } from 'react-i18next'
import { useAuth } from '@/context/AuthContext'
import { AvatarUpload } from '@/components/auth/AvatarUpload'
import { Input } from '@/components/ui/Input'
import { Button } from '@/components/ui/Button'
import { PageHeader } from '@/components/content/PageHeader'
import { createClient, isSupabaseConfigured } from '@/lib/supabase/client'
import type { HostAccountStatus } from '@/types/host-account'

const HOST_PLACEHOLDERS = ['listings', 'calendar', 'earnings'] as const

interface HostAccountRecord {
  id: string
  account_status: HostAccountStatus
  identity_document_url: string | null
  identity_document_type: string | null
  business_registration_url: string | null
  business_registration_expiry: string | null
  tourism_licence_number: string | null
  tourism_licence_expiry: string | null
  identity_status: string
  business_status: string
  licence_status: string
  subscription_status: string
}

function verificationMessageKey(status: HostAccountStatus): string {
  switch (status) {
    case 'verified_active':
      return 'auth.host.verificationActive'
    case 'suspended':
    case 'banned':
      return 'auth.host.verificationSuspended'
    case 'pending_verification':
      return 'auth.host.verificationPending'
    default:
      return 'auth.host.verificationLocked'
  }
}

export function HostAccountPage() {
  const { t } = useTranslation()
  const { user, profile, updateProfile, signOut } = useAuth()
  const queryClient = useQueryClient()
  const [fullName, setFullName] = useState(profile?.full_name ?? '')
  const [phone, setPhone] = useState(profile?.phone ?? '')
  const [message, setMessage] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)

  const [identityUrl, setIdentityUrl] = useState('')
  const [identityType, setIdentityType] = useState<'national_id' | 'passport'>('national_id')
  const [businessUrl, setBusinessUrl] = useState('')
  const [businessExpiry, setBusinessExpiry] = useState('')
  const [licenceNumber, setLicenceNumber] = useState('')
  const [licenceExpiry, setLicenceExpiry] = useState('')
  const [docMessage, setDocMessage] = useState<string | null>(null)
  const [docError, setDocError] = useState<string | null>(null)
  const [docLoading, setDocLoading] = useState(false)

  const hostAccount = useQuery({
    queryKey: ['host-account', user?.id],
    enabled: Boolean(user?.id && isSupabaseConfigured()),
    queryFn: async () => {
      const { data, error: queryError } = await createClient()
        .from('host_accounts')
        .select(
          'id, account_status, identity_document_url, identity_document_type, business_registration_url, business_registration_expiry, tourism_licence_number, tourism_licence_expiry, identity_status, business_status, licence_status, subscription_status',
        )
        .eq('profile_id', user!.id)
        .maybeSingle()
      if (queryError) throw queryError
      return data as HostAccountRecord | null
    },
  })

  useEffect(() => {
    setFullName(profile?.full_name ?? '')
    setPhone(profile?.phone ?? '')
  }, [profile])

  useEffect(() => {
    const record = hostAccount.data
    if (!record) return
    setIdentityUrl(record.identity_document_url ?? '')
    setIdentityType((record.identity_document_type as 'national_id' | 'passport') ?? 'national_id')
    setBusinessUrl(record.business_registration_url ?? '')
    setBusinessExpiry(record.business_registration_expiry ?? '')
    setLicenceNumber(record.tourism_licence_number ?? '')
    setLicenceExpiry(record.tourism_licence_expiry ?? '')
  }, [hostAccount.data])

  const canSubmitListings = hostAccount.data?.account_status === 'verified_active'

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

  const handleSubmitDocuments = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!user?.id) return
    setDocLoading(true)
    setDocError(null)
    setDocMessage(null)

    const patch: Record<string, unknown> = {}
    if (identityUrl.trim()) {
      patch.identity_document_url = identityUrl.trim()
      patch.identity_document_type = identityType
      patch.identity_status = 'pending'
    }
    if (businessUrl.trim()) {
      patch.business_registration_url = businessUrl.trim()
      patch.business_status = 'pending'
    }
    if (businessExpiry) patch.business_registration_expiry = businessExpiry
    if (licenceNumber.trim()) {
      patch.tourism_licence_number = licenceNumber.trim()
      patch.licence_status = 'pending'
    }
    if (licenceExpiry) patch.tourism_licence_expiry = licenceExpiry

    const { error: updateError } = await createClient()
      .from('host_accounts')
      .update(patch)
      .eq('profile_id', user.id)

    setDocLoading(false)
    if (updateError) {
      setDocError(t('auth.host.documentsError'))
      return
    }
    setDocMessage(t('auth.host.documentsSaved'))
    void queryClient.invalidateQueries({ queryKey: ['host-account', user.id] })
  }

  const status = hostAccount.data?.account_status ?? 'pending_verification'
  const statusTone =
    status === 'verified_active'
      ? 'border-emerald-200 bg-emerald-50 text-emerald-900'
      : status === 'pending_verification'
        ? 'border-amber-200 bg-amber-50 text-amber-900'
        : 'border-red-200 bg-red-50 text-red-900'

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

        {isSupabaseConfigured() ? (
          <div className={`mb-6 rounded-2xl border p-5 ${statusTone}`}>
            <p className="text-xs font-bold uppercase tracking-widest opacity-70">
              {t('auth.host.verificationTitle')}
            </p>
            <p className="mt-2 text-sm font-medium">{t(verificationMessageKey(status))}</p>
            {!canSubmitListings ? (
              <p className="mt-1 text-sm opacity-80">{t('auth.host.verificationLocked')}</p>
            ) : null}
          </div>
        ) : null}

        <div className="grid gap-6 lg:grid-cols-3">
          <div className="space-y-6 lg:col-span-2">
            <div className="rounded-3xl border border-cynophel-navy/8 bg-white p-6 shadow-sm">
              <p className="text-xs font-bold uppercase tracking-widest text-cynophel-muted">
                {t('auth.profile')}
              </p>
              <div className="mt-4">
                <AvatarUpload />
              </div>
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

            {isSupabaseConfigured() && !canSubmitListings ? (
              <div className="rounded-3xl border border-cynophel-navy/8 bg-white p-6 shadow-sm">
                <p className="text-xs font-bold uppercase tracking-widest text-cynophel-muted">
                  {t('auth.host.submitDocuments')}
                </p>
                <form onSubmit={(e) => void handleSubmitDocuments(e)} className="mt-4 space-y-4">
                  <Input
                    label={t('auth.host.identityUrl')}
                    value={identityUrl}
                    onChange={(e) => setIdentityUrl(e.target.value)}
                  />
                  <label className="block text-sm">
                    <span className="font-medium text-cynophel-navy">{t('auth.host.identityType')}</span>
                    <select
                      value={identityType}
                      onChange={(e) => setIdentityType(e.target.value as 'national_id' | 'passport')}
                      className="mt-1 w-full rounded-xl border border-cynophel-navy/15 px-3 py-2"
                    >
                      <option value="national_id">National ID</option>
                      <option value="passport">Passport</option>
                    </select>
                  </label>
                  <Input
                    label={t('auth.host.businessUrl')}
                    value={businessUrl}
                    onChange={(e) => setBusinessUrl(e.target.value)}
                  />
                  <Input
                    label={t('auth.host.businessExpiry')}
                    type="date"
                    value={businessExpiry}
                    onChange={(e) => setBusinessExpiry(e.target.value)}
                  />
                  <Input
                    label={t('auth.host.licenceNumber')}
                    value={licenceNumber}
                    onChange={(e) => setLicenceNumber(e.target.value)}
                  />
                  <Input
                    label={t('auth.host.licenceExpiry')}
                    type="date"
                    value={licenceExpiry}
                    onChange={(e) => setLicenceExpiry(e.target.value)}
                  />
                  {docError ? <p className="text-sm text-red-600">{docError}</p> : null}
                  {docMessage ? <p className="text-sm text-cynophel-green-dark">{docMessage}</p> : null}
                  <Button type="submit" disabled={docLoading}>
                    {docLoading ? t('common.loading') : t('auth.host.submitDocuments')}
                  </Button>
                </form>
              </div>
            ) : null}
          </div>

          <div className="space-y-4">
            {HOST_PLACEHOLDERS.map((key) => (
              <div
                key={key}
                className={`rounded-3xl border border-dashed p-5 ${
                  key === 'listings' && !canSubmitListings
                    ? 'border-red-200 bg-red-50/50'
                    : 'border-cynophel-navy/15 bg-cynophel-surface/50'
                }`}
              >
                <h3 className="font-semibold text-cynophel-navy">{t(`auth.host.${key}`)}</h3>
                <p className="mt-1 text-sm text-cynophel-muted">
                  {key === 'listings' && !canSubmitListings
                    ? t('auth.host.verificationLocked')
                    : t(`auth.host.${key}Note`)}
                </p>
                {key === 'listings' && canSubmitListings ? (
                  <Link href="/account/host/listings" className="mt-3 inline-block text-sm font-semibold text-cynophel-navy underline">
                    {t('auth.host.manageListings')}
                  </Link>
                ) : null}
              </div>
            ))}
            <Link href="/stays" className="block">
              <Button variant="secondary" className="w-full">{t('auth.host.browseStays')}</Button>
            </Link>
          </div>
        </div>
      </div>
    </>
  )
}
