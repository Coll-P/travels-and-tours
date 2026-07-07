'use client'

import { useEffect, useState, type ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import { PageFeedback } from './PageFeedback'

export interface TocItem {
  id: string
  title: string
}

interface DocPageLayoutProps {
  title: string
  subtitle?: string
  toc: TocItem[]
  feedbackId: string
  children: ReactNode
}

export function DocPageLayout({ title, subtitle, toc, feedbackId, children }: DocPageLayoutProps) {
  const { t } = useTranslation()
  const [activeId, setActiveId] = useState(toc[0]?.id ?? '')

  useEffect(() => {
    const observers: IntersectionObserver[] = []

    toc.forEach(({ id }) => {
      const el = document.getElementById(id)
      if (!el) return

      const observer = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) setActiveId(id)
          })
        },
        { rootMargin: '-20% 0% -55% 0%', threshold: 0 },
      )

      observer.observe(el)
      observers.push(observer)
    })

    return () => observers.forEach((o) => o.disconnect())
  }, [toc])

  const scrollTo = (id: string) => {
    const el = document.getElementById(id)
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' })
      setActiveId(id)
    }
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <header className="max-w-3xl">
        <h1 className="text-3xl font-semibold tracking-tight text-cynophel-navy sm:text-4xl">{title}</h1>
        {subtitle ? <p className="mt-4 text-lg leading-relaxed text-cynophel-muted">{subtitle}</p> : null}
      </header>

      {/* Mobile TOC */}
      <nav
        className="mt-8 flex gap-2 overflow-x-auto pb-2 lg:hidden"
        aria-label={t('guide.toc')}
      >
        {toc.map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => scrollTo(item.id)}
            className={`shrink-0 rounded-full px-3 py-1.5 text-xs font-semibold transition ${
              activeId === item.id
                ? 'bg-cynophel-navy text-white'
                : 'bg-cynophel-surface text-cynophel-navy'
            }`}
          >
            {item.title}
          </button>
        ))}
      </nav>

      <div className="mt-10 grid gap-10 lg:grid-cols-[240px_minmax(0,1fr)] lg:gap-14">
        {/* Desktop TOC */}
        <aside className="hidden lg:block">
          <div className="sticky top-24 rounded-2xl border border-cynophel-navy/8 bg-white p-5 shadow-sm">
            <p className="text-xs font-bold uppercase tracking-widest text-cynophel-muted">
              {t('guide.toc')}
            </p>
            <ol className="mt-4 space-y-1">
              {toc.map((item) => (
                <li key={item.id}>
                  <button
                    type="button"
                    onClick={() => scrollTo(item.id)}
                    className={`block w-full rounded-lg px-3 py-2 text-left text-sm transition ${
                      activeId === item.id
                        ? 'bg-cynophel-green/20 font-semibold text-cynophel-navy'
                        : 'text-cynophel-muted hover:bg-cynophel-surface hover:text-cynophel-navy'
                    }`}
                  >
                    {item.title}
                  </button>
                </li>
              ))}
            </ol>
            <div className="mt-6 border-t border-cynophel-navy/8 pt-4">
              <div className="h-1.5 rounded-full bg-cynophel-surface">
                <div
                  className="h-full rounded-full bg-cynophel-green transition-all duration-300"
                  style={{
                    width: `${Math.max(
                      8,
                      ((toc.findIndex((i) => i.id === activeId) + 1) / toc.length) * 100,
                    )}%`,
                  }}
                />
              </div>
              <p className="mt-2 text-xs text-cynophel-muted">{t('guide.readingProgress')}</p>
            </div>
          </div>
        </aside>

        <div className="min-w-0 space-y-12">{children}</div>
      </div>

      <PageFeedback pageId={feedbackId} className="mt-16" />
    </div>
  )
}

export function DocSection({
  id,
  title,
  children,
}: {
  id: string
  title: string
  children: ReactNode
}) {
  return (
    <section id={id} className="scroll-mt-28">
      <h2 className="text-xl font-semibold text-cynophel-navy sm:text-2xl">{title}</h2>
      <div className="mt-4 space-y-4 text-base leading-relaxed text-cynophel-muted">{children}</div>
    </section>
  )
}
