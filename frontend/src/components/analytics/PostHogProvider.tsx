'use client'

import { Suspense, useEffect, type ReactNode } from 'react'
import { usePathname, useSearchParams } from 'next/navigation'
import { initPostHog, captureEvent, identifyUser, resetPostHog } from '@/lib/posthog'
import { useAuth } from '@/context/AuthContext'

function PostHogPageView() {
  const pathname = usePathname()
  const searchParams = useSearchParams()

  useEffect(() => {
    if (!process.env.NEXT_PUBLIC_POSTHOG_KEY) return
    initPostHog()
    const query = searchParams?.toString()
    const url = query ? `${pathname}?${query}` : pathname
    captureEvent('$pageview', { $current_url: url })
  }, [pathname, searchParams])

  return null
}

export function PostHogProvider({ children }: { children: ReactNode }) {
  const { user, profile } = useAuth()

  useEffect(() => {
    initPostHog()
  }, [])

  useEffect(() => {
    if (!process.env.NEXT_PUBLIC_POSTHOG_KEY) return
    if (user?.id) {
      identifyUser(user.id, {
        email: user.email,
        role: profile?.role,
        account_type: profile?.account_type,
      })
    } else {
      resetPostHog()
    }
  }, [user, profile])

  return (
    <>
      <Suspense fallback={null}>
        <PostHogPageView />
      </Suspense>
      {children}
    </>
  )
}
