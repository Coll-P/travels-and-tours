'use client'

import Link from 'next/link'
import { useTranslation } from 'react-i18next'
import { Button } from '@/components/ui/Button'

interface BookNowButtonProps {
  resourceType: 'property' | 'package' | 'tour' | 'safari'
  slug: string
  className?: string
}

export function BookNowButton({ resourceType, slug, className = '' }: BookNowButtonProps) {
  const { t } = useTranslation()
  const href = `/book/${resourceType}/${slug}`

  return (
    <Link href={href} className={className}>
      <Button type="button" className="w-full">
        {t('properties.bookNow')}
      </Button>
    </Link>
  )
}
