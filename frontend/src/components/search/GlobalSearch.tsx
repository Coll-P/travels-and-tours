'use client'

import { useMemo, useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useTranslation } from 'react-i18next'
import { searchEntries, SEARCH_QUICK_LINKS } from '@/data/searchIndex'

export function GlobalSearch() {
  const { t } = useTranslation()
  const router = useRouter()
  const [query, setQuery] = useState('')
  const [open, setOpen] = useState(false)

  const results = useMemo(() => searchEntries(query), [query])

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (results[0]) {
      router.push(results[0].path)
      setOpen(false)
      setQuery('')
    }
  }

  return (
    <div className="relative mt-8 max-w-2xl">
      <form onSubmit={handleSubmit} className="relative">
        <label htmlFor="global-search" className="sr-only">{t('search.label')}</label>
        <input
          id="global-search"
          type="search"
          value={query}
          onChange={(e) => {
            setQuery(e.target.value)
            setOpen(true)
          }}
          onFocus={() => setOpen(true)}
          placeholder={t('search.placeholder')}
          className="w-full rounded-2xl border border-white/20 bg-white/95 py-4 pl-12 pr-4 text-base text-cynophel-navy shadow-lg backdrop-blur placeholder:text-cynophel-muted focus:border-cynophel-green focus:outline-none focus:ring-2 focus:ring-cynophel-green/30"
        />
        <svg
          className="absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-cynophel-muted"
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
          aria-hidden
        >
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-4.35-4.35M11 18a7 7 0 100-14 7 7 0 000 14z" />
        </svg>
      </form>

      <div className="mt-3 flex flex-wrap gap-2">
        {SEARCH_QUICK_LINKS.map((link) => (
          <Link
            key={link.path}
            href={link.path}
            className="rounded-full border border-white/25 bg-white/10 px-3 py-1 text-xs font-semibold text-white backdrop-blur transition hover:bg-white/20"
          >
            {link.label}
          </Link>
        ))}
      </div>

      {open && query && results.length > 0 ? (
        <div className="absolute z-20 mt-2 w-full rounded-2xl border border-cynophel-navy/10 bg-white shadow-xl">
          <ul className="py-2">
            {results.map((result) => (
              <li key={result.id}>
                <Link
                  href={result.path}
                  onClick={() => {
                    setOpen(false)
                    setQuery('')
                  }}
                  className="block px-4 py-3 transition hover:bg-cynophel-surface"
                >
                  <p className="text-xs font-bold uppercase tracking-wide text-cynophel-green-dark">
                    {result.category}
                  </p>
                  <p className="font-semibold text-cynophel-navy">{result.title}</p>
                  <p className="text-sm text-cynophel-muted">{result.description}</p>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      ) : null}
    </div>
  )
}
