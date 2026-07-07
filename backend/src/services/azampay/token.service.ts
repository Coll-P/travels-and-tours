import { getAzamPayConfig } from './config.js'
import type { AzamPayTokenResponse, AzamPayTokenResult } from './types.js'

const TOKEN_REFRESH_BUFFER_MS = 60_000

let cachedToken: string | null = null
let cachedExpiresAt: Date | null = null

function parseExpiry(payload: AzamPayTokenResponse): Date | null {
  const data = payload.data

  const expireIn =
    data?.expireIn ??
    data?.expiresIn ??
    payload.expireIn ??
    payload.expiresIn

  if (typeof expireIn === 'number' && Number.isFinite(expireIn) && expireIn > 0) {
    return new Date(Date.now() + expireIn * 1000)
  }

  if (typeof expireIn === 'string' && expireIn.trim()) {
    const seconds = Number(expireIn)
    if (Number.isFinite(seconds) && seconds > 0) {
      return new Date(Date.now() + seconds * 1000)
    }
  }

  const expire = data?.expire
  if (typeof expire === 'string' && expire.trim()) {
    const parsed = new Date(expire)
    if (!Number.isNaN(parsed.getTime())) {
      return parsed
    }
  }

  // AzamPay tokens are usually short-lived JWTs; default to 55 minutes if unknown.
  return new Date(Date.now() + 55 * 60 * 1000)
}

function extractAccessToken(payload: AzamPayTokenResponse): string {
  const token =
    payload.data?.accessToken ??
    payload.data?.token ??
    payload.accessToken ??
    payload.token

  if (!token || typeof token !== 'string') {
    throw new Error('AzamPay token response did not include an access token')
  }

  return token
}

function buildTokenRequestBody(config: ReturnType<typeof getAzamPayConfig>): Record<string, string> {
  const body: Record<string, string> = {
    appName: config.appName,
    clientId: config.clientId,
    clientSecret: config.clientSecret,
  }

  if (config.apiKey) {
    body.apiKey = config.apiKey
  }

  return body
}

/**
 * Request a fresh access token from AzamPay.
 * Credentials are read from server environment variables only.
 */
export async function generateAzamPayToken(): Promise<AzamPayTokenResult> {
  const config = getAzamPayConfig()

  const response = await fetch(config.tokenUrl, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Accept: 'application/json',
    },
    body: JSON.stringify(buildTokenRequestBody(config)),
  })

  const rawText = await response.text()
  let payload: AzamPayTokenResponse

  try {
    payload = JSON.parse(rawText) as AzamPayTokenResponse
  } catch {
    throw new Error(
      `AzamPay token request failed (${response.status}): non-JSON response`,
    )
  }

  if (!response.ok) {
    const message =
      payload.message ??
      (typeof rawText === 'string' && rawText.length < 500 ? rawText : 'Request failed')
    throw new Error(`AzamPay token request failed (${response.status}): ${message}`)
  }

  if (payload.success === false) {
    throw new Error(payload.message ?? 'AzamPay token request was not successful')
  }

  const accessToken = extractAccessToken(payload)
  const expiresAt = parseExpiry(payload)

  cachedToken = accessToken
  cachedExpiresAt = expiresAt

  return {
    accessToken,
    expiresAt,
    raw: payload,
  }
}

/**
 * Return a cached token when still valid, otherwise fetch a new one.
 */
export async function getAzamPayAccessToken(forceRefresh = false): Promise<AzamPayTokenResult> {
  if (
    !forceRefresh &&
    cachedToken &&
    cachedExpiresAt &&
    cachedExpiresAt.getTime() - TOKEN_REFRESH_BUFFER_MS > Date.now()
  ) {
    return {
      accessToken: cachedToken,
      expiresAt: cachedExpiresAt,
      raw: { cached: true },
    }
  }

  return generateAzamPayToken()
}

export function clearAzamPayTokenCache(): void {
  cachedToken = null
  cachedExpiresAt = null
}
