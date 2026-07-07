'use client'

import { useState } from 'react'
import Link from 'next/link'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import { useTranslation } from 'react-i18next'
import { useAuth } from '@/context/AuthContext'
import { Button } from '@/components/ui/Button'
import { Input } from '@/components/ui/Input'
import { PageHeader } from '@/components/content/PageHeader'
import { LoadingState } from '@/components/content/LoadingState'
import { createClient, isSupabaseConfigured } from '@/lib/supabase/client'

interface HostProperty {
  id: string
  slug: string
  name: string
  city: string
  location: string
  price_per_night: number
  currency: string
  published: boolean
  created_at: string
}

interface VerificationRow {
  listing_id: string
  status: string
}

function slugify(value: string): string {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')
}

export function HostListingsPage() {
  const { t } = useTranslation()
  const { user } = useAuth()
  const queryClient = useQueryClient()

  const [showForm, setShowForm] = useState(false)
  const [name, setName] = useState('')
  const [city, setCity] = useState('')
  const [location, setLocation] = useState('')
  const [description, setDescription] = useState('')
  const [price, setPrice] = useState('')
  const [maxGuests, setMaxGuests] = useState('2')
  const [imageUrl, setImageUrl] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [saving, setSaving] = useState(false)

  const listingsQuery = useQuery({
    queryKey: ['host-listings', user?.id],
    enabled: Boolean(user?.id && isSupabaseConfigured()),
    queryFn: async () => {
      const client = createClient()
      const { data: properties, error: propError } = await client
        .from('properties')
        .select('id, slug, name, city, location, price_per_night, currency, published, created_at')
        .eq('host_id', user!.id)
        .order('created_at', { ascending: false })

      if (propError) throw propError

      const ids = (properties ?? []).map((p) => p.id)
      let verifications: VerificationRow[] = []
      if (ids.length) {
        const { data: verRows, error: verError } = await client
          .from('listing_verifications')
          .select('listing_id, status')
          .eq('listing_type', 'property')
          .in('listing_id', ids)
        if (verError) throw verError
        verifications = verRows ?? []
      }

      const statusMap = new Map(verifications.map((v) => [v.listing_id, v.status]))
      return (properties ?? []).map((p) => ({
        ...(p as HostProperty),
        verificationStatus: statusMap.get(p.id) ?? (p.published ? 'approved_live' : 'pending_review'),
      }))
    },
  })

  const submitListing = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!user?.id) return
    setSaving(true)
    setError(null)

    try {
      const client = createClient()
      const { data: canSubmit, error: rpcError } = await client.rpc('host_can_submit_listings', {
        profile_id: user.id,
      })
      if (rpcError) throw rpcError
      if (!canSubmit) throw new Error(t('auth.host.verificationLocked'))

      const slug = `${slugify(name)}-${Date.now().toString(36)}`
      const images = imageUrl.trim() ? [imageUrl.trim()] : []

      const { error: insertError } = await client.from('properties').insert({
        host_id: user.id,
        slug,
        name: name.trim(),
        city: city.trim(),
        location: location.trim(),
        description: description.trim(),
        price_per_night: Number(price),
        currency: 'USD',
        max_guests: Number(maxGuests) || 2,
        images,
        published: false,
        available: true,
      })

      if (insertError) throw insertError

      setShowForm(false)
      setName('')
      setCity('')
      setLocation('')
      setDescription('')
      setPrice('')
      setImageUrl('')
      void queryClient.invalidateQueries({ queryKey: ['host-listings'] })
    } catch (err) {
      setError(err instanceof Error ? err.message : t('auth.host.listingSaveError'))
    } finally {
      setSaving(false)
    }
  }

  if (!isSupabaseConfigured()) {
    return <p className="p-8 text-sm text-slate-600">{t('auth.host.supabaseRequired')}</p>
  }

  return (
    <div className="mx-auto max-w-4xl px-4 py-10">
      <PageHeader title={t('auth.host.listings')} subtitle={t('auth.host.listingsPageSubtitle')} />

      <div className="mb-6 flex flex-wrap gap-3">
        <Link href="/account/host">
          <Button variant="secondary">{t('auth.host.backToAccount')}</Button>
        </Link>
        <Button type="button" onClick={() => setShowForm((v) => !v)}>
          {showForm ? t('auth.host.cancelListing') : t('auth.host.newListing')}
        </Button>
      </div>

      {showForm ? (
        <form onSubmit={(e) => void submitListing(e)} className="mb-8 space-y-4 rounded-3xl border border-cynophel-navy/10 bg-white p-6 shadow-sm">
          <h2 className="text-lg font-semibold text-cynophel-navy">{t('auth.host.newListing')}</h2>
          <Input label={t('auth.host.listingName')} value={name} onChange={(e) => setName(e.target.value)} required />
          <div className="grid gap-4 sm:grid-cols-2">
            <Input label={t('auth.host.listingCity')} value={city} onChange={(e) => setCity(e.target.value)} required />
            <Input label={t('auth.host.listingLocation')} value={location} onChange={(e) => setLocation(e.target.value)} required />
          </div>
          <label className="block text-sm">
            <span className="font-medium text-cynophel-navy">{t('auth.host.listingDescription')}</span>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              rows={4}
              required
              className="mt-1 w-full rounded-xl border border-cynophel-navy/15 px-3 py-2"
            />
          </label>
          <div className="grid gap-4 sm:grid-cols-2">
            <Input label={t('auth.host.listingPrice')} type="number" value={price} onChange={(e) => setPrice(e.target.value)} required />
            <Input label={t('auth.host.listingGuests')} type="number" value={maxGuests} onChange={(e) => setMaxGuests(e.target.value)} />
          </div>
          <Input label={t('auth.host.listingImage')} value={imageUrl} onChange={(e) => setImageUrl(e.target.value)} placeholder="https://..." />
          {error ? <p className="text-sm text-red-600">{error}</p> : null}
          <Button type="submit" disabled={saving}>{saving ? t('common.loading') : t('auth.host.submitListing')}</Button>
        </form>
      ) : null}

      {listingsQuery.isLoading ? (
        <LoadingState />
      ) : !listingsQuery.data?.length ? (
        <p className="rounded-3xl border border-dashed border-cynophel-navy/15 bg-cynophel-surface/50 p-8 text-center text-sm text-cynophel-muted">
          {t('auth.host.noListingsYet')}
        </p>
      ) : (
        <ul className="space-y-4">
          {listingsQuery.data.map((listing) => (
            <li key={listing.id} className="rounded-3xl border border-cynophel-navy/10 bg-white p-5 shadow-sm">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <h3 className="font-semibold text-cynophel-navy">{listing.name}</h3>
                  <p className="text-sm text-cynophel-muted">{listing.city} · {listing.location}</p>
                  <p className="mt-1 text-sm font-medium text-cynophel-green-dark">
                    {listing.currency} {listing.price_per_night} / night
                  </p>
                </div>
                <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-bold uppercase text-slate-700">
                  {listing.verificationStatus.replace(/_/g, ' ')}
                </span>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
