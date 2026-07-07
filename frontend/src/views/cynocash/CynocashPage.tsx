'use client'

import Link from 'next/link'
import { useTranslation } from 'react-i18next'
import { CynocashBalanceCard } from '@/components/cynocash/CynocashBalanceCard'
import { HubHero } from '@/components/layout/HubHero'
import { DocPageLayout, DocSection } from '@/components/guide/DocPageLayout'

const TOC = [
  { id: 'what', titleKey: 'what' },
  { id: 'earn', titleKey: 'earn' },
  { id: 'use', titleKey: 'use' },
  { id: 'rate', titleKey: 'rate' },
] as const

export function CynocashPage() {
  const { t } = useTranslation()

  const toc = TOC.map((s) => ({
    id: s.id,
    title: t(`cynocash.sections.${s.titleKey}.title`),
  }))

  return (
    <>
      <HubHero
        title={t('cynocash.title')}
        subtitle={t('cynocash.subtitle')}
        imageUrl="https://images.unsplash.com/photo-1601597111158-2fceff292cdc?w=1400&q=80"
      >
        <div className="inline-flex items-center gap-2 rounded-full bg-cynophel-green px-4 py-2 text-sm font-bold text-cynophel-navy">
          🪙 Cynocash rewards — points only, not cash back
        </div>
      </HubHero>
      <DocPageLayout
        title={t('cynocash.docTitle')}
        subtitle={t('cynocash.docSubtitle')}
        toc={toc}
        feedbackId="cynocash"
      >
        <div className="mb-8">
          <CynocashBalanceCard />
        </div>

        {TOC.map((s) => (
          <DocSection key={s.id} id={s.id} title={t(`cynocash.sections.${s.titleKey}.title`)}>
            <p>{t(`cynocash.sections.${s.titleKey}.body`)}</p>
            {s.id === 'earn' ? (
              <ul className="list-disc space-y-2 pl-5">
                {(t('cynocash.earnList', { returnObjects: true }) as string[]).map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            ) : null}
          </DocSection>
        ))}

        <div className="rounded-2xl border border-cynophel-navy/8 bg-cynophel-navy p-6 text-white">
          <p className="font-semibold">{t('cynocash.ctaTitle')}</p>
          <p className="mt-2 text-sm text-white/80">{t('cynocash.ctaBody')}</p>
          <Link
            href="/experiences"
            className="mt-4 inline-block rounded-full bg-cynophel-green px-5 py-2 text-sm font-bold text-cynophel-navy"
          >
            {t('cynocash.ctaButton')}
          </Link>
        </div>
      </DocPageLayout>
    </>
  )
}
