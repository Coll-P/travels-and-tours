import type { MetadataRoute } from 'next'
import { createClient } from '@supabase/supabase-js'

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL ?? 'https://cynophel.co.tz'

async function slugsFrom(table: string): Promise<string[]> {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
  if (!url || !key) return []

  const supabase = createClient(url, key)
  const { data } = await supabase.from(table).select('slug').eq('published', true)
  return (data ?? []).map((row) => String(row.slug))
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const staticRoutes = [
    '',
    '/stays/bnb',
    '/tours',
    '/safaris',
    '/packages',
    '/events',
    '/flights',
    '/restaurants',
    '/explore',
    '/cynocash',
    '/guide',
  ].map((path) => ({
    url: `${SITE_URL}${path}`,
    lastModified: new Date(),
    changeFrequency: 'daily' as const,
    priority: path === '' ? 1 : 0.8,
  }))

  const [properties, tours, safaris, packages, events] = await Promise.all([
    slugsFrom('properties'),
    slugsFrom('tours'),
    slugsFrom('safaris'),
    slugsFrom('packages'),
    slugsFrom('events'),
  ])

  const detailRoutes: MetadataRoute.Sitemap = [
    ...properties.map((slug) => ({
      url: `${SITE_URL}/stays/bnb/${slug}`,
      lastModified: new Date(),
      changeFrequency: 'weekly' as const,
      priority: 0.7,
    })),
    ...tours.map((slug) => ({
      url: `${SITE_URL}/tours/${slug}`,
      lastModified: new Date(),
      changeFrequency: 'weekly' as const,
      priority: 0.7,
    })),
    ...safaris.map((slug) => ({
      url: `${SITE_URL}/safaris/${slug}`,
      lastModified: new Date(),
      changeFrequency: 'weekly' as const,
      priority: 0.7,
    })),
    ...packages.map((slug) => ({
      url: `${SITE_URL}/packages/${slug}`,
      lastModified: new Date(),
      changeFrequency: 'weekly' as const,
      priority: 0.7,
    })),
    ...events.map((slug) => ({
      url: `${SITE_URL}/events/${slug}`,
      lastModified: new Date(),
      changeFrequency: 'weekly' as const,
      priority: 0.6,
    })),
  ]

  return [...staticRoutes, ...detailRoutes]
}
