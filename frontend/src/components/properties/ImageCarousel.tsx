'use client'

import { useState } from 'react'
import Image from 'next/image'
import { useTranslation } from 'react-i18next'
import { optimizeImageUrl } from '@/lib/images'

export function ImageCarousel({ images, alt }: { images: string[]; alt: string }) {
  const { t } = useTranslation()
  const slides = images.length > 0 ? images.map((url) => optimizeImageUrl(url, 1400)) : []
  const [index, setIndex] = useState(0)

  if (slides.length === 0) {
    return (
      <div className="flex aspect-[16/10] items-center justify-center rounded-2xl bg-gradient-to-br from-cynophel-navy to-cynophel-navy-light text-white/70 sm:rounded-3xl">
        ✦
      </div>
    )
  }

  const prev = () => setIndex((i) => (i === 0 ? slides.length - 1 : i - 1))
  const next = () => setIndex((i) => (i === slides.length - 1 ? 0 : i + 1))

  return (
    <div className="relative overflow-hidden rounded-2xl bg-cynophel-navy sm:rounded-3xl">
      <div className="relative aspect-[16/10] sm:aspect-[21/9]">
        <Image
          src={slides[index]}
          alt={alt}
          fill
          priority={index === 0}
          sizes="(max-width: 768px) 100vw, (max-width: 1200px) 90vw, 1200px"
          className="object-cover"
        />
      </div>

      {slides.length > 1 ? (
        <>
          <button
            type="button"
            onClick={prev}
            className="absolute left-2 top-1/2 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full bg-white/90 text-cynophel-navy shadow sm:left-4 sm:h-10 sm:w-10"
            aria-label={t('properties.prevPhoto')}
          >
            ‹
          </button>
          <button
            type="button"
            onClick={next}
            className="absolute right-2 top-1/2 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full bg-white/90 text-cynophel-navy shadow sm:right-4 sm:h-10 sm:w-10"
            aria-label={t('properties.nextPhoto')}
          >
            ›
          </button>
          <div className="absolute bottom-3 left-1/2 flex -translate-x-1/2 gap-1.5">
            {slides.map((_, i) => (
              <button
                key={i}
                type="button"
                onClick={() => setIndex(i)}
                className={`h-2 w-2 rounded-full ${i === index ? 'bg-white' : 'bg-white/50'}`}
                aria-label={t('properties.goToPhoto', { n: i + 1 })}
              />
            ))}
          </div>
        </>
      ) : null}
    </div>
  )
}
