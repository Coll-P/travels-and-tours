'use client'

import Link from 'next/link'
import { useTranslation } from 'react-i18next'
import { EXPLORE_HUB, NAV_GROUPS } from '@/lib/constants'

export function Footer() {
  const { t } = useTranslation()
  const year = new Date().getFullYear()

  return (
    <footer className="mt-auto border-t border-cynophel-navy/8 bg-cynophel-navy text-white">
      <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="grid gap-10 lg:grid-cols-12">
          <div className="lg:col-span-4">
            <p className="text-2xl font-semibold">{t('brand.name')}</p>
            <p className="mt-3 text-sm leading-relaxed text-white/75">{t('footer.mission')}</p>
            <p className="mt-4 text-sm text-white/55">{t('footer.location')}</p>
          </div>

          <div className="grid gap-8 sm:grid-cols-2 lg:col-span-8 lg:grid-cols-4">
            {NAV_GROUPS.map((group) => (
              <div key={group.key}>
                <p className="text-xs font-bold uppercase tracking-widest text-cynophel-green">
                  {t(`nav.groups.${group.key}`)}
                </p>
                <ul className="mt-4 space-y-2.5">
                  <li>
                    <Link
                      href={group.path}
                      className="text-sm text-white/80 transition hover:text-cynophel-green"
                    >
                      {t(`hubs.${group.key}.title`)}
                    </Link>
                  </li>
                  {group.children.map((child) => (
                    <li key={child.key}>
                      <Link
                        href={child.path}
                        className="text-sm text-white/65 transition hover:text-white"
                      >
                        {t(`nav.${child.key}`)}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
            <div>
              <p className="text-xs font-bold uppercase tracking-widest text-cynophel-green">
                {t('nav.groups.explore')}
              </p>
              <ul className="mt-4 space-y-2.5">
                <li>
                  <Link
                    href={EXPLORE_HUB.path}
                    className="text-sm text-white/80 transition hover:text-cynophel-green"
                  >
                    {t('hubs.explore.title')}
                  </Link>
                </li>
                {EXPLORE_HUB.children.map((child) => (
                  <li key={child.key}>
                    <Link
                      href={child.path}
                      className="text-sm text-white/65 transition hover:text-white"
                    >
                      {t(`nav.${child.key}`)}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>

        <div className="mt-12 flex flex-wrap items-center justify-between gap-4 border-t border-white/10 pt-8 text-xs text-white/45">
          <p>© {year} {t('brand.name')}. {t('footer.rights')}</p>
          <div className="flex gap-4">
            <Link href="/sign-up/traveler" className="hover:text-cynophel-green">
              {t('auth.travelerSignUp')}
            </Link>
            <Link href="/sign-up/host" className="hover:text-cynophel-green">
              {t('auth.hostSignUp')}
            </Link>
          </div>
        </div>
      </div>
    </footer>
  )
}
