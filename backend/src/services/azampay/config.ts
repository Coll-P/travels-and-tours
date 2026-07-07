import type { AzamPayConfig, AzamPayEnvironment } from './types.js'

const SANDBOX_TOKEN_URL =
  'https://authenticator-sandbox.azampay.co.tz/AppRegistration/GenerateToken'

const PRODUCTION_TOKEN_URL =
  'https://authenticator.azampay.co.tz/AppRegistration/GenerateToken'

const SANDBOX_CHECKOUT_BASE = 'https://sandbox.azampay.co.tz'
const PRODUCTION_CHECKOUT_BASE = 'https://checkout.azampay.co.tz'

function required(name: string): string {
  const value = process.env[name]?.trim()
  if (!value) {
    throw new Error(`Missing required environment variable: ${name}`)
  }
  return value
}

function optional(name: string): string | undefined {
  const value = process.env[name]?.trim()
  return value || undefined
}

export function getAzamPayEnvironment(): AzamPayEnvironment {
  const env = (process.env.AZAMPAY_ENVIRONMENT ?? 'sandbox').trim().toLowerCase()
  return env === 'production' ? 'production' : 'sandbox'
}

export function getAzamPayConfig(): AzamPayConfig {
  const environment = getAzamPayEnvironment()

  return {
    appName: required('AZAMPAY_APP_NAME'),
    clientId: required('AZAMPAY_CLIENT_ID'),
    clientSecret: required('AZAMPAY_CLIENT_SECRET'),
    apiKey: optional('AZAMPAY_API_KEY'),
    environment,
    tokenUrl:
      optional('AZAMPAY_TOKEN_URL') ??
      (environment === 'production' ? PRODUCTION_TOKEN_URL : SANDBOX_TOKEN_URL),
    checkoutBaseUrl:
      optional('AZAMPAY_CHECKOUT_BASE_URL') ??
      (environment === 'production' ? PRODUCTION_CHECKOUT_BASE : SANDBOX_CHECKOUT_BASE),
    callbackUrl: optional('AZAMPAY_CALLBACK_URL'),
    callbackPassword: optional('AZAMPAY_CALLBACK_PASSWORD'),
  }
}

export function isAzamPayConfigured(): boolean {
  return Boolean(
    process.env.AZAMPAY_APP_NAME?.trim() &&
      process.env.AZAMPAY_CLIENT_ID?.trim() &&
      process.env.AZAMPAY_CLIENT_SECRET?.trim(),
  )
}
