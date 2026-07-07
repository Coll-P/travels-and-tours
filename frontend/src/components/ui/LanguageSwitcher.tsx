'use client'

import { useTranslation } from 'react-i18next'
import { LANGUAGE_STORAGE_KEY } from '@/i18n'

export function LanguageSwitcher() {
  const { i18n, t } = useTranslation()

  const toggleLanguage = () => {
    const next = i18n.language === 'sw' ? 'en' : 'sw'
    void i18n.changeLanguage(next)
    if (typeof window !== 'undefined') {
      window.localStorage.setItem(LANGUAGE_STORAGE_KEY, next)
    }
  }

  return (
    <button
      type="button"
      onClick={toggleLanguage}
      className="rounded-full border border-cynophel-navy/12 px-3 py-1.5 text-xs font-bold uppercase tracking-wide text-cynophel-navy transition hover:bg-cynophel-sand"
      aria-label="Switch language"
    >
      {i18n.language === 'sw' ? t('language.en') : t('language.sw')}
    </button>
  )
}
