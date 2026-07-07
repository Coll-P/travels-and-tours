'use client'

import { useState } from 'react'
import Link from 'next/link'
import { NavLink } from '@/components/ui/NavLink'
import { useTranslation } from 'react-i18next'
import { EXPLORE_HUB, NAV_GROUPS, accountDashboardPath } from '@/lib/constants'
import { useAuth } from '@/context/AuthContext'
import { LanguageSwitcher } from '@/components/ui/LanguageSwitcher'
import { Button } from '@/components/ui/Button'

function NavDropdown({
  label,
  hubPath,
  children,
}: {
  label: string
  hubPath: string
  children: { key: string; path: string; label: string }[]
}) {
  const [open, setOpen] = useState(false)

  return (
    <div className="relative" onMouseEnter={() => setOpen(true)} onMouseLeave={() => setOpen(false)}>
      <Link
        href={hubPath}
        className="flex items-center gap-1 rounded-full px-4 py-2 text-sm font-medium text-cynophel-navy/85 transition hover:bg-cynophel-sand hover:text-cynophel-navy"
      >
        {label}
        <svg className="h-4 w-4 opacity-60" viewBox="0 0 20 20" fill="currentColor" aria-hidden>
          <path
            fillRule="evenodd"
            d="M5.23 7.21a.75.75 0 011.06.02L10 11.168l3.71-3.94a.75.75 0 111.08 1.04l-4.24 4.5a.75.75 0 01-1.08 0l-4.24-4.5a.75.75 0 01.02-1.06z"
            clipRule="evenodd"
          />
        </svg>
      </Link>
      {open ? (
        <div className="absolute left-0 top-full z-50 min-w-[220px] pt-2">
          <div className="rounded-2xl border border-cynophel-navy/8 bg-white p-2 shadow-xl">
            {children.map((item) => (
              <NavLink
                key={item.key}
                href={item.path}
                className={({ isActive }) =>
                  `block rounded-xl px-4 py-2.5 text-sm transition ${
                    isActive
                      ? 'bg-cynophel-green/20 font-semibold text-cynophel-navy'
                      : 'text-cynophel-muted hover:bg-cynophel-surface hover:text-cynophel-navy'
                  }`
                }
              >
                {item.label}
              </NavLink>
            ))}
          </div>
        </div>
      ) : null}
    </div>
  )
}

export function Header() {
  const { t } = useTranslation()
  const { user, accountType, signOut } = useAuth()

  const accountPath = user ? accountDashboardPath(accountType) : '/login'

  return (
    <header className="sticky top-0 z-50 border-b border-cynophel-navy/6 bg-white/90 backdrop-blur-md">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-3 sm:px-6 lg:px-8">
        <Link href="/" className="flex min-w-0 items-center gap-3">
          <span
            className="flex h-10 w-10 items-center justify-center rounded-2xl bg-cynophel-navy text-sm font-bold text-cynophel-green"
            aria-hidden
          >
            C
          </span>
          <span className="hidden min-w-0 sm:block">
            <span className="block text-lg font-semibold tracking-tight text-cynophel-navy">
              {t('brand.name')}
            </span>
            <span className="block text-xs text-cynophel-muted">{t('brand.tagline')}</span>
          </span>
        </Link>

        <nav className="hidden items-center gap-1 lg:flex" aria-label="Main">
          {NAV_GROUPS.map((group) => (
            <NavDropdown
              key={group.key}
              label={t(`nav.groups.${group.key}`)}
              hubPath={group.path}
              children={group.children.map((child) => ({
                key: child.key,
                path: child.path,
                label: t(`nav.${child.key}`),
              }))}
            />
          ))}
          <NavLink
            href={EXPLORE_HUB.path}
            className={({ isActive }) =>
              `rounded-full px-4 py-2 text-sm font-medium transition ${
                isActive
                  ? 'bg-cynophel-navy text-white'
                  : 'text-cynophel-navy/85 hover:bg-cynophel-sand'
              }`
            }
          >
            {t('nav.groups.explore')}
          </NavLink>
        </nav>

        <div className="flex shrink-0 items-center gap-2">
          <LanguageSwitcher />
          {user ? (
            <>
              <Link href={accountPath} className="hidden sm:block">
                <Button variant="ghost">{t('nav.account')}</Button>
              </Link>
              <Button variant="outline" className="hidden sm:inline-flex" onClick={() => void signOut()}>
                {t('nav.signOut')}
              </Button>
            </>
          ) : (
            <>
              <Link href="/login" className="hidden sm:block">
                <Button variant="ghost">{t('nav.signIn')}</Button>
              </Link>
              <Link href="/sign-up" className="hidden sm:block">
                <Button variant="primary">{t('nav.signUp')}</Button>
              </Link>
            </>
          )}
        </div>
      </div>

      <nav
        className="flex gap-2 overflow-x-auto border-t border-cynophel-navy/5 px-4 py-2.5 lg:hidden"
        aria-label="Mobile"
      >
        {NAV_GROUPS.map((group) => (
          <NavLink
            key={group.key}
            href={group.path}
            className={({ isActive }) =>
              `shrink-0 rounded-full px-3.5 py-1.5 text-xs font-semibold ${
                isActive ? 'bg-cynophel-navy text-white' : 'bg-cynophel-surface text-cynophel-navy'
              }`
            }
          >
            {t(`nav.groups.${group.key}`)}
          </NavLink>
        ))}
        <NavLink
          href={EXPLORE_HUB.path}
          className={({ isActive }) =>
            `shrink-0 rounded-full px-3.5 py-1.5 text-xs font-semibold ${
              isActive ? 'bg-cynophel-green text-cynophel-navy' : 'bg-cynophel-surface text-cynophel-navy'
            }`
          }
        >
          {t('nav.groups.explore')}
        </NavLink>
      </nav>
    </header>
  )
}
