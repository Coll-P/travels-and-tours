import { Link } from 'react-router-dom'
import { useParams } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { useEvent } from '@/hooks/useContent'
import { DetailLayout } from '@/components/content/DetailLayout'
import { LoadingState } from '@/components/content/LoadingState'
import { localizedText, formatDateRange } from '@/lib/format'
import { Button } from '@/components/ui/Button'

export function EventDetailPage() {
  const { slug = '' } = useParams()
  const { t, i18n } = useTranslation()
  const { data: event, isLoading } = useEvent(slug)

  if (isLoading) return <LoadingState />

  if (!event) {
    return (
      <div className="mx-auto max-w-lg px-4 py-16 text-center">
        <p>{t('common.notFound')}</p>
        <Link to="/events" className="mt-4 inline-block text-cynophel-green-dark hover:underline">
          {t('nav.events')}
        </Link>
      </div>
    )
  }

  return (
    <DetailLayout
      backTo="/events"
      backLabel={t('nav.events')}
      title={localizedText(i18n.language, event.title, event.title_sw)}
      description={localizedText(i18n.language, event.description, event.description_sw)}
      imageUrl={event.image_url}
      meta={[
        { label: t('content.date'), value: formatDateRange(event.start_date, event.end_date, i18n.language) },
        { label: t('content.venue'), value: event.venue },
        { label: t('content.location'), value: event.location },
        { label: t('content.category'), value: event.category },
      ]}
    >
      {event.ticket_url ? (
        <a href={event.ticket_url} target="_blank" rel="noreferrer" className="mt-6 inline-block">
          <Button variant="secondary">{t('content.officialTickets')}</Button>
        </a>
      ) : null}
    </DetailLayout>
  )
}
