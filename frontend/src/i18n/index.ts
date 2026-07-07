import i18n from 'i18next'
import { initReactI18next } from 'react-i18next'

import en from './locales/en.json'
import sw from './locales/sw.json'

export const LANGUAGE_STORAGE_KEY = 'cynophel-lang'
export const SUPPORTED_LANGUAGES = ['en', 'sw'] as const
export type SupportedLanguage = (typeof SUPPORTED_LANGUAGES)[number]

// Initialise with a fixed language so the server and the first client render
// produce identical markup. The stored/preferred language is applied after
// mount (see Providers) to avoid React hydration mismatches.
void i18n.use(initReactI18next).init({
  resources: {
    en: { translation: en },
    sw: { translation: sw },
  },
  lng: 'en',
  fallbackLng: 'en',
  supportedLngs: SUPPORTED_LANGUAGES as unknown as string[],
  interpolation: {
    escapeValue: false,
  },
})

export function getStoredLanguage(): SupportedLanguage {
  if (typeof window === 'undefined') return 'en'
  const stored = window.localStorage.getItem(LANGUAGE_STORAGE_KEY)
  if (stored === 'en' || stored === 'sw') return stored

  const browser = window.navigator.language?.slice(0, 2).toLowerCase()
  return browser === 'sw' ? 'sw' : 'en'
}

export default i18n
