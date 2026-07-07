'use client'

import Link from 'next/link'
import { useTranslation } from 'react-i18next'

interface DetailLayoutProps {
  backTo: string
  backLabel: string
  title: string
  description: string
  imageUrl?: string | null
  meta?: { label: string; value: string }[]
  price?: string
  children?: React.ReactNode
}

export function DetailLayout({
  backTo,
  backLabel,
  title,
  description,
  imageUrl,
  meta = [],
  price,
  children,
}: DetailLayoutProps) {
  const { t } = useTranslation()

  return (
    <article>
      <div className="relative h-56 overflow-hidden bg-cynophel-navy sm:h-72 lg:h-96">
        {imageUrl ? (
          <img src={imageUrl} alt="" className="h-full w-full object-cover opacity-90" />
        ) : null}
        <div className="absolute inset-0 bg-gradient-to-t from-cynophel-navy via-cynophel-navy/40 to-transparent" />
        <div className="absolute bottom-0 left-0 right-0 mx-auto max-w-7xl px-4 pb-8 sm:px-6 lg:px-8">
          <Link href={backTo} className="text-sm font-medium text-cynophel-green hover:underline">
            ← {backLabel}
          </Link>
          <h1 className="mt-3 text-3xl font-bold text-white sm:text-4xl">{title}</h1>
        </div>
      </div>

      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        <div className="grid gap-10 lg:grid-cols-3">
          <div className="lg:col-span-2">
            <p className="text-base leading-relaxed text-cynophel-muted">{description}</p>
            {children}
          </div>

          <aside className="h-fit rounded-2xl border border-cynophel-navy/10 bg-white p-6 shadow-sm">
            {price ? (
              <p className="text-2xl font-bold text-cynophel-green-dark">{price}</p>
            ) : null}
            {meta.length > 0 ? (
              <dl className="mt-4 space-y-3">
                {meta.map(({ label, value }) => (
                  <div key={label}>
                    <dt className="text-xs font-semibold uppercase tracking-wide text-cynophel-muted">
                      {label}
                    </dt>
                    <dd className="mt-0.5 text-sm font-medium text-cynophel-navy">{value}</dd>
                  </div>
                ))}
              </dl>
            ) : null}
            <p className="mt-6 rounded-lg bg-cynophel-surface px-4 py-3 text-xs text-cynophel-muted">
              {t('content.bookingNote')}
            </p>
          </aside>
        </div>
      </div>
    </article>
  )
}

export function TagList({ title, items }: { title: string; items: string[] }) {
  if (items.length === 0) return null
  return (
    <div className="mt-8">
      <h2 className="text-lg font-semibold text-cynophel-navy">{title}</h2>
      <ul className="mt-3 flex flex-wrap gap-2">
        {items.map((item) => (
          <li
            key={item}
            className="rounded-full bg-cynophel-green/15 px-3 py-1 text-sm font-medium text-cynophel-navy"
          >
            {item}
          </li>
        ))}
      </ul>
    </div>
  )
}
