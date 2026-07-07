import type { Metadata } from 'next'
import { createClient } from '@supabase/supabase-js'
import { pageMetadata, productJsonLd, SITE_URL } from '@/lib/seo'
import { JsonLd } from '@/components/seo/JsonLd'
import { PackageDetailPage } from '@/views/packages/PackageDetailPage'

async function loadPackage(slug: string) {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
  if (!url || !key) return null
  const supabase = createClient(url, key)
  const { data } = await supabase.from('packages').select('*').eq('slug', slug).eq('published', true).maybeSingle()
  return data
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>
}): Promise<Metadata> {
  const { slug } = await params
  const pkg = await loadPackage(slug)
  if (!pkg) return pageMetadata({ title: 'Package not found', description: 'Tanzania travel package', path: `/packages/${slug}` })
  return pageMetadata({
    title: String(pkg.title),
    description: String(pkg.description).slice(0, 160),
    path: `/packages/${slug}`,
    image: Array.isArray(pkg.images) && pkg.images[0] ? String(pkg.images[0]) : null,
    keywords: ['Tanzania safari package', 'Kilimanjaro climb packages', String(pkg.title)],
  })
}

export default async function Page({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params
  const pkg = await loadPackage(slug)
  const jsonLd = pkg
    ? productJsonLd({
        name: String(pkg.title),
        description: String(pkg.description).slice(0, 300),
        url: `${SITE_URL}/packages/${slug}`,
        image: Array.isArray(pkg.images) ? String(pkg.images[0]) : null,
        price: pkg.price ?? null,
        currency: String(pkg.currency ?? 'USD'),
      })
    : null

  return (
    <>
      {jsonLd ? <JsonLd data={jsonLd} /> : null}
      <PackageDetailPage />
    </>
  )
}
