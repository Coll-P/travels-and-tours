interface CacheEntry<T> {
  value: T
  expiresAt: number
}

const store = new Map<string, CacheEntry<unknown>>()

export function cacheGet<T>(key: string): T | null {
  const entry = store.get(key)
  if (!entry) return null
  if (Date.now() > entry.expiresAt) {
    store.delete(key)
    return null
  }
  return entry.value as T
}

export function cacheSet<T>(key: string, value: T, ttlSeconds: number): void {
  store.set(key, { value, expiresAt: Date.now() + ttlSeconds * 1000 })
}

export function cacheDel(key: string): void {
  store.delete(key)
}

export async function cacheGetOrSet<T>(
  key: string,
  ttlSeconds: number,
  loader: () => Promise<T>,
): Promise<T> {
  const cached = cacheGet<T>(key)
  if (cached != null) return cached
  const value = await loader()
  cacheSet(key, value, ttlSeconds)
  return value
}

/** Default TTL for public content feeds (30 minutes). */
export const CONTENT_CACHE_TTL = 30 * 60
