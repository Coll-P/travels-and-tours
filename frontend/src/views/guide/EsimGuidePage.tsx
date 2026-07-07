'use client'

import Link from 'next/link'
import { ESIM_GUIDE_SECTIONS } from '@/data/esimGuide'
import { DocPageLayout, DocSection } from '@/components/guide/DocPageLayout'
import { useTranslation } from 'react-i18next'
import { HubHero } from '@/components/layout/HubHero'

export function EsimGuidePage() {
  const { t } = useTranslation()

  const toc = ESIM_GUIDE_SECTIONS.map((s) => ({ id: s.id, title: s.title }))

  return (
    <>
      <HubHero
        title={t('guide.esim.title')}
        subtitle={t('guide.esim.subtitle')}
        imageUrl="https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?w=1400&q=80"
      />
      <DocPageLayout
        title={t('guide.esim.docTitle')}
        subtitle={t('guide.esim.docSubtitle')}
        toc={toc}
        feedbackId="guide-esim"
      >
        {ESIM_GUIDE_SECTIONS.map((section) => (
          <DocSection key={section.id} id={section.id} title={section.title}>
            {section.paragraphs?.map((p) => <p key={p}>{p}</p>)}
            {section.bullets ? (
              <ul className="list-disc space-y-2 pl-5">
                {section.bullets.map((b) => (
                  <li key={b}>{b}</li>
                ))}
              </ul>
            ) : null}
            {section.subsections?.map((sub) => (
              <div key={sub.title} className="mt-4">
                <h3 className="font-semibold text-cynophel-navy">{sub.title}</h3>
                <ul className="mt-2 list-disc space-y-1 pl-5">
                  {sub.items.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
              </div>
            ))}
          </DocSection>
        ))}

        <div className="rounded-2xl border border-cynophel-green/30 bg-cynophel-green/10 p-6">
          <p className="font-semibold text-cynophel-navy">{t('guide.esim.applyCta')}</p>
          <p className="mt-2 text-sm text-cynophel-muted">{t('guide.esim.applyNote')}</p>
          <Link
            href="/sign-up/traveler"
            className="mt-4 inline-block text-sm font-bold text-cynophel-green-dark hover:underline"
          >
            {t('guide.esim.createAccount')} →
          </Link>
        </div>
      </DocPageLayout>
    </>
  )
}
