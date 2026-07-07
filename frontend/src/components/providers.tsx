'use client'

import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { useEffect, useState, type ReactNode } from 'react'
import { AuthProvider } from '@/context/AuthContext'
import { PostHogProvider } from '@/components/analytics/PostHogProvider'
import i18n, { getStoredLanguage } from '@/i18n'

export function Providers({ children }: { children: ReactNode }) {
  const [queryClient] = useState(
    () =>
      new QueryClient({
        defaultOptions: {
          queries: {
            staleTime: 60_000,
            retry: 1,
          },
        },
      }),
  )

  // Apply the visitor's preferred language only after hydration so the first
  // client render matches the server (which always renders English).
  useEffect(() => {
    const preferred = getStoredLanguage()
    if (preferred !== i18n.language) {
      void i18n.changeLanguage(preferred)
    }
  }, [])

  return (
    <QueryClientProvider client={queryClient}>
      <AuthProvider>
        <PostHogProvider>{children}</PostHogProvider>
      </AuthProvider>
    </QueryClientProvider>
  )
}
