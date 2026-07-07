'use client'

import { useState } from 'react'
import { useTranslation } from 'react-i18next'

interface PageFeedbackProps {
  pageId: string
  className?: string
}

export function PageFeedback({ pageId, className = '' }: PageFeedbackProps) {
  const { t } = useTranslation()
  const [vote, setVote] = useState<'yes' | 'no' | null>(null)

  return (
    <div
      className={`rounded-2xl border border-cynophel-navy/8 bg-white p-6 shadow-sm sm:p-8 ${className}`}
    >
      <p className="font-semibold text-cynophel-navy">{t('feedback.title')}</p>
      <p className="mt-1 text-sm text-cynophel-muted">{t('feedback.subtitle')}</p>

      {vote ? (
        <p className="mt-4 text-sm font-medium text-cynophel-green-dark">
          {vote === 'yes' ? t('feedback.thanksYes') : t('feedback.thanksNo')}
        </p>
      ) : (
        <div className="mt-5 flex flex-wrap gap-3">
          <button
            type="button"
            onClick={() => setVote('yes')}
            className="rounded-full bg-cynophel-green px-5 py-2 text-sm font-semibold text-cynophel-navy transition hover:bg-cynophel-green-dark"
          >
            {t('feedback.yes')}
          </button>
          <button
            type="button"
            onClick={() => setVote('no')}
            className="rounded-full border border-cynophel-navy/15 px-5 py-2 text-sm font-semibold text-cynophel-navy transition hover:bg-cynophel-surface"
          >
            {t('feedback.no')}
          </button>
        </div>
      )}

      <p className="mt-4 text-xs text-cynophel-muted/80">
        {t('feedback.anonymous')} · {pageId}
      </p>
    </div>
  )
}
