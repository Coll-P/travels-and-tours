'use client'

import Link from 'next/link'

interface SectionShellProps {
  title: string
  subtitle?: string
  actionLabel?: string
  actionTo?: string
  children: React.ReactNode
  className?: string
}

export function SectionShell({
  title,
  subtitle,
  actionLabel,
  actionTo,
  children,
  className = '',
}: SectionShellProps) {
  return (
    <section className={`py-12 sm:py-16 ${className}`}>
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div className="max-w-2xl">
            <h2 className="text-2xl font-semibold tracking-tight text-cynophel-navy sm:text-3xl">
              {title}
            </h2>
            {subtitle ? (
              <p className="mt-2 text-base leading-relaxed text-cynophel-muted">{subtitle}</p>
            ) : null}
          </div>
          {actionLabel && actionTo ? (
            <Link
              href={actionTo}
              className="text-sm font-semibold text-cynophel-green-dark transition hover:text-cynophel-navy"
            >
              {actionLabel} →
            </Link>
          ) : null}
        </div>
        <div className="mt-8">{children}</div>
      </div>
    </section>
  )
}
