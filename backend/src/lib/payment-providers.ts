/**
 * Payment providers used across the platform.
 *
 * - Tourist booking checkout: AzamPay (sandbox now, production when live)
 * - Host subscription billing: AzamPay for now; switch to Selcom at production launch
 */
export const PAYMENT_PROVIDERS = {
  booking: 'azampay',
  hostSubscription: 'azampay',
  hostSubscriptionLive: 'selcom',
} as const

export type PaymentProviderId = (typeof PAYMENT_PROVIDERS)[keyof typeof PAYMENT_PROVIDERS]

/** Default when admin marks a host subscription as paid manually. */
export function getDefaultHostSubscriptionPaymentMethod(): string {
  const useSelcomAtLive = process.env.USE_SELCOM_FOR_HOST_SUBSCRIPTIONS === 'true'
  return useSelcomAtLive ? PAYMENT_PROVIDERS.hostSubscriptionLive : PAYMENT_PROVIDERS.hostSubscription
}
