'use client'

import { useTranslation } from 'react-i18next'

const TRACKED_EVENTS = [
  '$pageview',
  'booking_funnel_started',
  'booking_created',
  'flight_search',
  'flight_booking_completed',
] as const

export function AdminAnalyticsPage() {
  const { t } = useTranslation()
  const projectHost = process.env.NEXT_PUBLIC_POSTHOG_HOST ?? 'https://us.posthog.com'
  const configured = Boolean(process.env.NEXT_PUBLIC_POSTHOG_KEY)

  return (
    <div className="space-y-6">
      <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
        <p className="text-xs font-bold uppercase tracking-widest text-slate-500">
          {t('admin.analytics.badge')}
        </p>
        <h1 className="mt-2 text-2xl font-bold text-slate-900">{t('admin.analytics.title')}</h1>
        <p className="mt-1 text-sm text-slate-600">{t('admin.analytics.subtitle')}</p>
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <section className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
          <h2 className="text-lg font-bold text-slate-900">{t('admin.analytics.statusTitle')}</h2>
          <p className="mt-2 text-sm text-slate-600">
            {configured ? t('admin.analytics.statusActive') : t('admin.analytics.statusInactive')}
          </p>
          {!configured ? (
            <p className="mt-3 rounded-lg bg-amber-50 px-4 py-3 text-sm text-amber-900">
              {t('admin.analytics.setupHint')}
            </p>
          ) : (
            <a
              href={projectHost}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-4 inline-flex rounded-lg bg-cynophel-navy px-4 py-2 text-sm font-semibold text-white"
            >
              {t('admin.analytics.openPostHog')}
            </a>
          )}
        </section>

        <section className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
          <h2 className="text-lg font-bold text-slate-900">{t('admin.analytics.eventsTitle')}</h2>
          <p className="mt-1 text-sm text-slate-500">{t('admin.analytics.eventsSubtitle')}</p>
          <ul className="mt-4 space-y-2">
            {TRACKED_EVENTS.map((event) => (
              <li
                key={event}
                className="rounded-lg border border-slate-100 bg-slate-50 px-3 py-2 font-mono text-sm text-slate-800"
              >
                {event}
              </li>
            ))}
          </ul>
        </section>
      </div>

      <section className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
        <h2 className="text-lg font-bold text-slate-900">{t('admin.analytics.funnelsTitle')}</h2>
        <p className="mt-1 text-sm text-slate-600">{t('admin.analytics.funnelsHint')}</p>
        <div className="mt-4 grid gap-3 sm:grid-cols-2">
          <div className="rounded-lg border border-slate-200 p-4">
            <p className="text-sm font-semibold text-slate-900">{t('admin.analytics.funnelStays')}</p>
            <p className="mt-1 font-mono text-xs text-slate-600">
              booking_funnel_started → booking_created
            </p>
          </div>
          <div className="rounded-lg border border-slate-200 p-4">
            <p className="text-sm font-semibold text-slate-900">{t('admin.analytics.funnelFlights')}</p>
            <p className="mt-1 font-mono text-xs text-slate-600">
              flight_search → flight_booking_completed
            </p>
          </div>
        </div>
      </section>
    </div>
  )
}
