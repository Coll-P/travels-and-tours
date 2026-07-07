import { Link, useParams } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { useTour } from '@/hooks/useContent'
import { DetailLayout, TagList } from '@/components/content/DetailLayout'
import { LoadingState } from '@/components/content/LoadingState'
import { localizedText } from '@/lib/format'

export function TourDetailPage() {
  const { slug = '' } = useParams()
  const { t, i18n } = useTranslation()
  const { data: tour, isLoading } = useTour(slug)

  if (isLoading) return <LoadingState />

  if (!tour) {
    return (
      <div className="mx-auto max-w-lg px-4 py-16 text-center">
        <p>{t('common.notFound')}</p>
        <Link to="/tours" className="mt-4 inline-block text-cynophel-green-dark hover:underline">
          {t('nav.tours')}
        </Link>
      </div>
    )
  }

  return (
    <DetailLayout
      backTo="/tours"
      backLabel={t('nav.tours')}
      title={localizedText(i18n.language, tour.title, tour.title_sw)}
      description={localizedText(i18n.language, tour.description, tour.description_sw)}
      imageUrl={tour.image_url}
      price={tour.price_display}
      meta={[
        { label: t('content.duration'), value: tour.duration },
        { label: t('content.meetingPoint'), value: tour.meeting_point },
        { label: t('content.location'), value: tour.location },
        { label: t('content.groupSize'), value: tour.group_size },
        { label: t('content.guideLanguages'), value: tour.guide_languages.join(', ') },
      ]}
    >
      <TagList title={t('content.inclusions')} items={tour.inclusions} />
    </DetailLayout>
  )
}
