const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL ?? 'https://cynophel.co.tz'
const SITE_NAME = 'Cynophel'
const DEFAULT_OG = '/og-default.jpg'

export const SEO_KEYWORDS = [
  'Tanzania safari',
  'Dar es Salaam hotel',
  'Kilimanjaro climb packages',
  'Mafia Island stays',
  'Zanzibar tours',
  'Tanzania travel',
  'Serengeti safari',
  'Tanzania B&B',
]

export function pageMetadata(input: {
  title: string
  description: string
  path?: string
  image?: string | null
  keywords?: string[]
}) {
  const url = input.path ? `${SITE_URL}${input.path}` : SITE_URL
  const image = input.image?.startsWith('http') ? input.image : `${SITE_URL}${input.image ?? DEFAULT_OG}`

  return {
    title: `${input.title} | ${SITE_NAME}`,
    description: input.description,
    keywords: input.keywords ?? SEO_KEYWORDS,
    alternates: { canonical: url },
    openGraph: {
      title: input.title,
      description: input.description,
      url,
      siteName: SITE_NAME,
      locale: 'en_TZ',
      type: 'website',
      images: [{ url: image, width: 1200, height: 630, alt: input.title }],
    },
    twitter: {
      card: 'summary_large_image',
      title: input.title,
      description: input.description,
      images: [image],
    },
  }
}

export function productJsonLd(input: {
  name: string
  description: string
  url: string
  image?: string | null
  price?: number | string | null
  currency?: string
  rating?: { average: number; count: number }
}) {
  const offers =
    input.price != null
      ? {
          '@type': 'Offer',
          price: String(input.price),
          priceCurrency: input.currency ?? 'USD',
          availability: 'https://schema.org/InStock',
        }
      : undefined

  const aggregateRating =
    input.rating && input.rating.count > 0
      ? {
          '@type': 'AggregateRating',
          ratingValue: input.rating.average.toFixed(1),
          reviewCount: input.rating.count,
        }
      : undefined

  return {
    '@context': 'https://schema.org',
    '@type': 'Product',
    name: input.name,
    description: input.description,
    url: input.url,
    image: input.image ?? undefined,
    brand: { '@type': 'Brand', name: SITE_NAME },
    offers,
    aggregateRating,
  }
}

export { SITE_URL, SITE_NAME }
