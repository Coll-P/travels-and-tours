'use client'

import { useState, type FormEvent } from 'react'
import { useTranslation } from 'react-i18next'
import { useSubmitSafariEnquiry } from '@/hooks/useSafariEnquiry'

interface SafariCustomiseFormProps {
  safariId?: string | null
  safariSlug?: string
  safariTitle?: string
  defaultDurationDays?: number
  onClose?: () => void
}

export function SafariCustomiseForm({
  safariId,
  safariSlug,
  safariTitle,
  defaultDurationDays,
  onClose,
}: SafariCustomiseFormProps) {
  const { t } = useTranslation()
  const submit = useSubmitSafariEnquiry()

  const [form, setForm] = useState({
    fullName: '',
    email: '',
    phone: '',
    preferredStart: '',
    preferredEnd: '',
    guests: '',
    durationDays: defaultDurationDays ? String(defaultDurationDays) : '',
    privateGroup: false,
    addons: '',
    message: '',
  })

  const update = (key: keyof typeof form) => (e: { target: { value: string } }) =>
    setForm((prev) => ({ ...prev, [key]: e.target.value }))

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault()
    submit.mutate({
      safariId,
      safariSlug,
      safariTitle,
      fullName: form.fullName.trim(),
      email: form.email.trim(),
      phone: form.phone.trim(),
      preferredStart: form.preferredStart || undefined,
      preferredEnd: form.preferredEnd || undefined,
      guests: form.guests ? Number(form.guests) : undefined,
      durationDays: form.durationDays ? Number(form.durationDays) : undefined,
      privateGroup: form.privateGroup,
      addons: form.addons.trim() || undefined,
      message: form.message.trim() || undefined,
    })
  }

  if (submit.isSuccess) {
    return (
      <div className="rounded-2xl bg-cynophel-green/10 p-6 text-center">
        <p className="text-lg font-bold text-cynophel-navy">{t('safaris.customiseSuccessTitle')}</p>
        <p className="mt-2 text-sm text-cynophel-muted">{t('safaris.customiseSuccessBody')}</p>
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
        <label className="block sm:col-span-2">
          <span className="mb-1 block text-sm font-medium text-cynophel-navy">{t('safaris.customDuration')}</span>
          <input
            type="number"
            min={1}
            placeholder={t('safaris.customDurationHint')}
            value={form.durationDays}
            onChange={update('durationDays')}
            className={inputClass}
          />
        </label>
      </div>

      <label className="flex items-center gap-2 text-sm text-cynophel-navy">
        <input
          type="checkbox"
          checked={form.privateGroup}
          onChange={(e) => setForm((prev) => ({ ...prev, privateGroup: e.target.checked }))}
          className="rounded border-cynophel-navy/20"
        />
        {t('safaris.privateGroup')}
      </label>

      <label className="block">
        <span className="mb-1 block text-sm font-medium text-cynophel-navy">{t('safaris.addons')}</span>
        <input
          value={form.addons}
          onChange={update('addons')}
          placeholder={t('safaris.addonsPlaceholder')}
          className={inputClass}
        />
      </label>

      <label className="block">
        <span className="mb-1 block text-sm font-medium text-cynophel-navy">{t('enquiry.message')}</span>
        <textarea rows={4} value={form.message} onChange={update('message')} className={inputClass} />
      </label>

      {submit.isError ? (
        <p className="text-sm text-red-600">{t('safaris.customiseError')}</p>
      ) : null}

      <div className="flex items-center gap-3">
        <button
          type="submit"
          disabled={submit.isPending}
          className="rounded-full bg-cynophel-green px-6 py-2.5 text-sm font-bold text-cynophel-navy transition hover:bg-cynophel-green/90 disabled:opacity-60"
        >
          {submit.isPending ? t('enquiry.sending') : t('safaris.customiseSubmit')}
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
