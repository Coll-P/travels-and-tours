/** Tourist bookings use AzamPay; host subscriptions use AzamPay until Selcom goes live. */
export const PAYMENT_PROVIDERS = {
  booking: 'azampay',
  hostSubscription: 'azampay',
  hostSubscriptionLive: 'selcom',
} as const

export const DEFAULT_HOST_SUBSCRIPTION_PAYMENT_METHOD = PAYMENT_PROVIDERS.hostSubscription

export function formatPaymentProvider(provider: string | null | undefined): string {
  if (!provider) return '—'
  const labels: Record<string, string> = {
    azampay: 'AzamPay',
    selcom: 'Selcom',
    mpesa: 'M-Pesa',
    card: 'Card',
  }
  return labels[provider.toLowerCase()] ?? provider
}
