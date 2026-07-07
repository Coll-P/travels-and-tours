'use client'

import { useEffect } from 'react'

export function ServiceWorkerRegister() {
  useEffect(() => {
    if (typeof window === 'undefined' || !('serviceWorker' in navigator)) return
    if (process.env.NODE_ENV !== 'production') return

    void navigator.serviceWorker.register('/sw.js').catch(() => {
      // Service worker optional — ignore registration failures in dev/preview
    })
  }, [])

  return null
}
