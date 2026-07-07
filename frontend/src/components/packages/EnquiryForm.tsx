'use client'

import { useState, type FormEvent } from 'react'
import { useTranslation } from 'react-i18next'
import { useSubmitEnquiry } from '@/hooks/useEnquiry'

interface EnquiryFormProps {
  packageId?: string | null
  packageSlug?: string
  packageTitle?: string
  onClose?: () => void
}

export function EnquiryForm({ packageId, packageSlug, packageTitle, onClose }: EnquiryFormProps) {
  const { t } = useTranslation()
  const submit = useSubmitEnquiry()

  const [form, setForm] = useState({
    fullName: '',
    email: '',
    phone: '',
    preferredStart: '',
    preferredEnd: '',
    guests: '',
    message: '',
  })

  const update = (key: keyof typeof form) => (e: { target: { value: string } }) =>
    setForm((prev) => ({ ...prev, [key]: e.target.value }))

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault()
    submit.mutate({
      packageId,
      packageSlug,
      packageTitle,
      fullName: form.fullName.trim(),
      email: form.email.trim(),
      phone: form.phone.trim(),
      preferredStart: form.preferredStart || undefined,
      preferredEnd: form.preferredEnd || undefined,
      guests: form.guests ? Number(form.guests) : undefined,
      message: form.message.trim() || undefined,
    })
  }

  if (submit.isSuccess) {
    return (
      <div className="rounded-2xl bg-cynophel-green/10 p-6 text-center">
        <p className="text-lg font-bold text-cynophel-navy">{t('enquiry.successTitle')}</p>
        <p className="mt-2 text-sm text-cynophel-muted">{t('enquiry.successBody')}</p>
        {onClose ? (
          <button
            type="button"
            onClick={onClose}
            className="mt-4 rounded-full bg-cynophel-navy px-5 py-2 text-sm font-bold text-white hover:bg-cynophel-navy/90"
          >
            {t('common.close')}
          </button>
        ) : null}
      </div>
    )
  }

  const inputClass =
    'w-full rounded-xl border border-cynophel-navy/15 px-3 py-2 text-sm text-cynophel-navy outline-none focus:border-cynophel-green focus:ring-2 focus:ring-cynophel-green/30'

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="grid gap-4 sm:grid-cols-2">
        <label className="block">
          <span className="mb-1 block text-sm font-medium text-cynophel-navy">{t('enquiry.name')} *</span>
          <input required value={form.fullName} onChange={update('fullName')} className={inputClass} />
        </label>
        <label className="block">
          <span className="mb-1 block text-sm font-medium text-cynophel-navy">{t('enquiry.email')} *</span>
          <input required type="email" value={form.email} onChange={update('email')} className={inputClass} />
        </label>
        <label className="block">
          <span className="mb-1 block text-sm font-medium text-cynophel-navy">{t('enquiry.phone')}</span>
          <input type="tel" value={form.phone} onChange={update('phone')} className={inputClass} />
        </label>
        <label className="block">
          <span className="mb-1 block text-sm font-medium text-cynophel-navy">{t('enquiry.guests')}</span>
          <input type="number" min={1} value={form.guests} onChange={update('guests')} className={inputClass} />
        </label>
        <label className="block">
          <span className="mb-1 block text-sm font-medium text-cynophel-navy">{t('enquiry.startDate')}</span>
          <input type="date" value={form.preferredStart} onChange={update('preferredStart')} className={inputClass} />
        </label>
        <label className="block">
          <span className="mb-1 block text-sm font-medium text-cynophel-navy">{t('enquiry.endDate')}</span>
          <input type="date" value={form.preferredEnd} onChange={update('preferredEnd')} className={inputClass} />
        </label>
      </div>

      <label className="block">
        <span className="mb-1 block text-sm font-medium text-cynophel-navy">{t('enquiry.message')}</span>
        <textarea rows={4} value={form.message} onChange={update('message')} className={inputClass} />
      </label>

      {submit.isError ? (
        <p className="text-sm text-red-600">{t('enquiry.error')}</p>
      ) : null}

      <div className="flex items-center gap-3">
        <button
          type="submit"
          disabled={submit.isPending}
          className="rounded-full bg-cynophel-green px-6 py-2.5 text-sm font-bold text-cynophel-navy transition hover:bg-cynophel-green/90 disabled:opacity-60"
        >
          {submit.isPending ? t('enquiry.sending') : t('enquiry.submit')}
        </button>
        {onClose ? (
          <button
            type="button"
            onClick={onClose}
            className="text-sm font-medium text-cynophel-muted hover:text-cynophel-navy"
          >
            {t('common.cancel')}
          </button>
        ) : null}
      </div>
    </form>
  )
}
