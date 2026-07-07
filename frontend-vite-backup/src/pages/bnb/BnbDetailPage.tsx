import { Link, useParams } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { useBnbListing } from '@/hooks/useContent'
import { DetailLayout, TagList } from '@/components/content/DetailLayout'
import { LoadingState } from '@/components/content/LoadingState'
import { localizedText } from '@/lib/format'

export function BnbDetailPage() {
  const { slug = '' } = useParams()
  const { t, i18n } = useTranslation()
  const { data: listing, isLoading } = useBnbListing(slug)

  if (isLoading) return <LoadingState />

  if (!listing) {
    return (
      <div className="mx-auto max-w-lg px-4 py-16 text-center">
        <p>{t('common.notFound')}</p>
        <Link to="/stays/bnb" className="mt-4 inline-block text-cynophel-green-dark hover:underline">
          {t('nav.bnb')}
        </Link>
      </div>
    )
  }

  return (
    <DetailLayout
      backTo="/stays/bnb"
      backLabel={t('nav.bnb')}
      title={localizedText(i18n.language, listing.title, listing.title_sw)}
      description={localizedText(i18n.language, listing.description, listing.description_sw)}
      imageUrl={listing.image_url}
      price={listing.price_per_night}
      meta={[
        { label: t('content.city'), value: listing.city },
        { label: t('content.location'), value: listing.location },
        { label: t('content.roomTypes'), value: listing.room_types },
      ]}
    >
      <TagList title={t('content.amenities')} items={listing.amenities} />
    </DetailLayout>
  )
}
