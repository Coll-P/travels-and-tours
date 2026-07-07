'use client'

import { useEffect } from 'react'
import { useParams, useRouter } from 'next/navigation'
import { LoadingState } from '@/components/content/LoadingState'

export function BnbSlugRedirect() {
  const { slug } = useParams<{ slug: string }>()
  const router = useRouter()

  useEffect(() => {
    router.replace(`/stays/bnb/${slug ?? ''}`)
  }, [slug, router])

  return <LoadingState />
}
