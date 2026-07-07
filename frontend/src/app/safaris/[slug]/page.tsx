import type { Metadata } from 'next'
import { createClient } from '@supabase/supabase-js'
import { pageMetadata, productJsonLd, SITE_URL } from '@/lib/seo'
import { JsonLd } from '@/components/seo/JsonLd'
import { SafariDetailPage } from '@/views/safaris/SafariDetailPage'

async function loadSafari(slug: string) {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
  if (!url || !key) return null
  const supabase = createClient(url, key)
  const { data } = await supabase.from('safaris').select('*').eq('slug', slug).eq('published', true).maybeSingle()
  return data
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>
}): Promise<Metadata> {
  const { slug } = await params
  const safari = await loadSafari(slug)
  if (!safari) {
    return pageMetadata({
      title: 'Safari not found',
      description: 'Tanzania safari experiences',
      path: `/safaris/${slug}`,
    })
  }
  return pageMetadata({
    title: String(safari.title),
    description: String(safari.description).slice(0, 160),
    path: `/safaris/${slug}`,
    image: safari.image_url ? String(safari.image_url) : null,
    keywords: ['Tanzania safari', 'Serengeti safari', String(safari.destination ?? 'Tanzania')],
  })
}

export default async function Page({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params
  const safari = await loadSafari(slug)
  const jsonLd = safari
    ? productJsonLd({
        name: String(safari.title),
        description: String(safari.description).slice(0, 300),
        url: `${SITE_URL}/safaris/${slug}`,
        image: safari.image_url ? String(safari.image_url) : null,
        price: safari.price ?? null,
        currency: String(safari.currency ?? 'USD'),
      })
    : null

  return (
    <>
      {jsonLd ? <JsonLd data={jsonLd} /> : null}
      <SafariDetailPage />
    </>
  )
}
