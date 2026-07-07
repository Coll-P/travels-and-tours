export function getMapboxToken(): string | undefined {
  return process.env.NEXT_PUBLIC_MAPBOX_ACCESS_TOKEN?.trim() || undefined
}

export function mapboxEnabled(): boolean {
  return Boolean(getMapboxToken())
}
