import { Duffel } from '@duffel/api'

let client: Duffel | null = null

export function getDuffelClient(): Duffel {
  const token = process.env.DUFFEL_ACCESS_TOKEN
  if (!token) {
    throw new Error('Duffel is not configured. Set DUFFEL_ACCESS_TOKEN in backend .env')
  }

  if (!client) {
    client = new Duffel({ token })
  }

  return client
}

export function isDuffelConfigured(): boolean {
  return Boolean(process.env.DUFFEL_ACCESS_TOKEN)
}
