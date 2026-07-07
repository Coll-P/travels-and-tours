import posthog from 'posthog-js'

const key = process.env.NEXT_PUBLIC_POSTHOG_KEY
const host = process.env.NEXT_PUBLIC_POSTHOG_HOST ?? 'https://us.i.posthog.com'

let initialized = false

export function initPostHog(): void {
  if (typeof window === 'undefined' || !key || initialized) return
  posthog.init(key, {
    api_host: host,
    capture_pageview: false,
    capture_pageleave: true,
    persistence: 'localStorage+cookie',
  })
  initialized = true
}

export function captureEvent(event: string, properties?: Record<string, unknown>): void {
  if (!key || typeof window === 'undefined') return
  initPostHog()
  posthog.capture(event, properties)
}

export function identifyUser(userId: string, properties?: Record<string, unknown>): void {
  if (!key || typeof window === 'undefined') return
  initPostHog()
  posthog.identify(userId, properties)
}

export function resetPostHog(): void {
  if (!key || typeof window === 'undefined') return
  posthog.reset()
}

export { posthog }
