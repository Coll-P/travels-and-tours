export type AzamPayEnvironment = 'sandbox' | 'production'

export interface AzamPayConfig {
  appName: string
  clientId: string
  clientSecret: string
  apiKey?: string
  environment: AzamPayEnvironment
  tokenUrl: string
  checkoutBaseUrl: string
  callbackUrl?: string
  callbackPassword?: string
}

export interface AzamPayTokenResult {
  accessToken: string
  expiresAt: Date | null
  raw: unknown
}

export interface AzamPayTokenResponse {
  success: boolean
  message?: string
  data?: {
    accessToken?: string
    token?: string
    expire?: string
    expireIn?: number | string
    expiresIn?: number | string
  }
  accessToken?: string
  token?: string
  expireIn?: number | string
  expiresIn?: number | string
}
