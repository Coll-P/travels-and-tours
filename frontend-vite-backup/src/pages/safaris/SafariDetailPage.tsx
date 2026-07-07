import { Link, useParams } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { useSafari } from '@/hooks/useContent'
import { DetailLayout } from '@/components/content/DetailLayout'
import { LoadingState } from '@/components/content/LoadingState'
import { localizedText } from '@/lib/format'

export function SafariDetailPage() {
  const { slug = '' } = useParams()
  const { t, i18n } = useTranslation()
  const { data: safari, isLoading } = useSafari(slug)

  if (isLoading) return <LoadingState />

  if (!safari) {
    return (
      <div className="mx-auto max-w-lg px-4 py-16 text-center">
        <p>{t('common.notFound')}</p>
        <Link to="/safaris" className="mt-4 inline-block text-cynophel-green-dark hover:underline">
          {t('nav.safaris')}
        </Link>
      </div>
    )
  }

  return (
    <DetailLayout
      backTo="/safaris"
      backLabel={t('nav.safaris')}
      title={localizedText(i18n.language, safari.title, safari.title_sw)}
      description={localizedText(i18n.language, safari.description, safari.description_sw)}
      imageUrl={safari.image_url}
      price={safari.price_display}
      meta={[
        { label: t('content.destination'), value: safari.destination },
        { label: t('content.duration'), value: `${safari.duration_days} ${t('content.days')}` },
        { label: t('content.difficulty'), value: safari.difficulty },
        { label: t('content.bestSeason'), value: safari.best_season },
      ]}
    />
  )
}
