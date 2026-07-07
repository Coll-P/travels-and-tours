'use client'

import Link from 'next/link'
import { useState } from 'react'
import { useParams } from 'next/navigation'
import { useTranslation } from 'react-i18next'
import { usePackage } from '@/hooks/useContent'
import { DetailLayout, TagList } from '@/components/content/DetailLayout'
import { LoadingState } from '@/components/content/LoadingState'
import { EnquiryForm } from '@/components/packages/EnquiryForm'
import { BookNowButton } from '@/components/properties/BookNowButton'
import { localizedText } from '@/lib/format'

export function PackageDetailPage() {
  const { slug: slugParam } = useParams<{ slug: string }>()
  const slug = slugParam ?? ''
  const { t, i18n } = useTranslation()
  const { data: pkg, isLoading } = usePackage(slug)
  const [enquiryOpen, setEnquiryOpen] = useState(false)

  if (isLoading) return <LoadingState />

  if (!pkg) {
    return (
      <div className="mx-auto max-w-lg px-4 py-16 text-center">
        <p>{t('common.notFound')}</p>
        <Link href="/packages" className="mt-4 inline-block text-cynophel-green-dark hover:underline">
          {t('nav.packages')}
        </Link>
      </div>
    )
  }

  const title = localizedText(i18n.language, pkg.title, pkg.title_sw)

  return (
    <>
      <DetailLayout
        backTo="/packages"
        backLabel={t('nav.packages')}
        title={title}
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

        <div className="mt-8 rounded-2xl border border-cynophel-green/30 bg-cynophel-green/10 p-6">
          <h2 className="text-lg font-semibold text-cynophel-navy">{t('booking.packageCtaTitle')}</h2>
          <p className="mt-1 text-sm text-cynophel-muted">{t('booking.packageCtaBody')}</p>
          <div className="mt-4 flex flex-col gap-3 sm:flex-row">
            <BookNowButton resourceType="package" slug={pkg.slug} className="sm:flex-1" />
            <button
              type="button"
              onClick={() => setEnquiryOpen(true)}
              className="rounded-full border border-cynophel-navy/15 px-6 py-2.5 text-sm font-bold text-cynophel-navy transition hover:bg-cynophel-surface sm:flex-1"
            >
              {t('enquiry.enquireNow')}
            </button>
          </div>
        </div>
      </DetailLayout>

      {enquiryOpen ? (
        <div
          className="fixed inset-0 z-50 flex items-end justify-center bg-cynophel-navy/60 p-0 sm:items-center sm:p-4"
          role="dialog"
          aria-modal="true"
          onClick={() => setEnquiryOpen(false)}
        >
          <div
            className="max-h-[92vh] w-full max-w-2xl overflow-y-auto rounded-t-3xl bg-white p-6 shadow-xl sm:rounded-3xl sm:p-8"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="mb-4 flex items-start justify-between gap-4">
              <div>
                <h2 className="text-xl font-bold text-cynophel-navy">{t('enquiry.enquireNow')}</h2>
                <p className="mt-1 text-sm text-cynophel-muted">{title}</p>
              </div>
              <button
                type="button"
                onClick={() => setEnquiryOpen(false)}
                aria-label={t('common.close')}
                className="rounded-full p-2 text-cynophel-muted hover:bg-cynophel-surface"
              >
                ✕
              </button>
            </div>
            <EnquiryForm
              packageId={pkg.id}
              packageSlug={pkg.slug}
              packageTitle={title}
              onClose={() => setEnquiryOpen(false)}
            />
          </div>
        </div>
      ) : null}
    </>
  )
}
