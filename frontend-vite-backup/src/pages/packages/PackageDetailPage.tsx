import { Link, useParams } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { usePackage } from '@/hooks/useContent'
import { DetailLayout, TagList } from '@/components/content/DetailLayout'
import { LoadingState } from '@/components/content/LoadingState'
import { localizedText } from '@/lib/format'

export function PackageDetailPage() {
  const { slug = '' } = useParams()
  const { t, i18n } = useTranslation()
  const { data: pkg, isLoading } = usePackage(slug)

  if (isLoading) return <LoadingState />

  if (!pkg) {
    return (
      <div className="mx-auto max-w-lg px-4 py-16 text-center">
        <p>{t('common.notFound')}</p>
        <Link to="/packages" className="mt-4 inline-block text-cynophel-green-dark hover:underline">
          {t('nav.packages')}
        </Link>
      </div>
    )
  }

  return (
    <DetailLayout
      backTo="/packages"
      backLabel={t('nav.packages')}
      title={localizedText(i18n.language, pkg.title, pkg.title_sw)}
      description={localizedText(i18n.language, pkg.description, pkg.description_sw)}
      imageUrl={pkg.image_url}
      price={pkg.price_per_person}
      meta={[
        { label: t('content.packageType'), value: pkg.package_type },
        { label: t('content.duration'), value: pkg.duration },
      ]}
    >
      <TagList title={t('content.inclusions')} items={pkg.inclusions} />
      <TagList title={t('content.exclusions')} items={pkg.exclusions} />
    </DetailLayout>
  )
}
