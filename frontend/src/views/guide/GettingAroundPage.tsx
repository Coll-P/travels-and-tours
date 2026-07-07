'use client'

import { useTranslation } from 'react-i18next'
import { DocPageLayout, DocSection } from '@/components/guide/DocPageLayout'
import { HubHero } from '@/components/layout/HubHero'

const SECTIONS = [
  { id: 'airport', titleKey: 'airport' },
  { id: 'city', titleKey: 'city' },
  { id: 'intercity', titleKey: 'intercity' },
  { id: 'safety', titleKey: 'safety' },
] as const

export function GettingAroundPage() {
  const { t } = useTranslation()

  const toc = SECTIONS.map((s) => ({
    id: s.id,
    title: t(`guide.gettingAround.${s.titleKey}.title`),
  }))

  return (
    <>
      <HubHero
        title={t('guide.gettingAround.heroTitle')}
        subtitle={t('guide.gettingAround.heroSubtitle')}
        imageUrl="https://images.unsplash.com/photo-1544620307-c712fd45a51b?w=1400&q=80"
      />
      <DocPageLayout
        title={t('guide.gettingAround.docTitle')}
        subtitle={t('guide.gettingAround.docSubtitle')}
        toc={toc}
        feedbackId="guide-getting-around"
      >
        {SECTIONS.map((s) => (
          <DocSection key={s.id} id={s.id} title={t(`guide.gettingAround.${s.titleKey}.title`)}>
            <p>{t(`guide.gettingAround.${s.titleKey}.body`)}</p>
            <ul className="list-disc space-y-2 pl-5">
              {(t(`guide.gettingAround.${s.titleKey}.tips`, { returnObjects: true }) as string[]).map(
                (tip) => (
                  <li key={tip}>{tip}</li>
                ),
              )}
            </ul>
          </DocSection>
        ))}
      </DocPageLayout>
    </>
  )
}
