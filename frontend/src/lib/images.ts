/**
 * Optimise remote images — Supabase storage supports render transforms; other URLs pass through.
 */
export function optimizeImageUrl(url: string, width = 1200): string {
  if (!url) return url
  if (url.includes('supabase.co/storage/v1/object/public/')) {
    const renderUrl = url.replace('/storage/v1/object/public/', '/storage/v1/render/image/public/')
    const separator = renderUrl.includes('?') ? '&' : '?'
    return `${renderUrl}${separator}width=${width}&format=webp&quality=80`
  }
  return url
}
