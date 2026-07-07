'use client'

import Link from 'next/link'

interface ContentCardProps {
  href?: string
  title: string
  description: string
  imageUrl?: string | null
  meta?: string
  badge?: string
  price?: string
}

export function ContentCard({
  href,
  title,
  description,
  imageUrl,
  meta,
  badge,
  price,
}: ContentCardProps) {
  const className =
    'group flex flex-col overflow-hidden rounded-3xl border border-cynophel-navy/6 bg-white shadow-sm transition duration-300 hover:-translate-y-1 hover:border-cynophel-green/40 hover:shadow-lg'

  const inner = (
    <>
      <div className="relative aspect-[4/3] overflow-hidden bg-cynophel-sand">
        {imageUrl ? (
          <img
            src={imageUrl}
            alt=""
            className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
            loading="lazy"
          />
        ) : (
          <div className="flex h-full items-center justify-center bg-gradient-to-br from-cynophel-navy to-cynophel-navy-light text-4xl text-white/70">
            ✦
          </div>
        )}
        {badge ? (
          <span className="absolute left-4 top-4 rounded-full bg-white/95 px-3 py-1 text-[11px] font-bold uppercase tracking-wide text-cynophel-navy shadow-sm">
            {badge}
          </span>
        ) : null}
      </div>
      <div className="flex flex-1 flex-col p-5 sm:p-6">
        {meta ? (
          <p className="text-[11px] font-bold uppercase tracking-widest text-cynophel-muted">{meta}</p>
        ) : null}
        <h3 className="mt-1.5 text-lg font-semibold leading-snug text-cynophel-navy">{title}</h3>
        <p className="mt-2 line-clamp-2 flex-1 text-sm leading-relaxed text-cynophel-muted">
          {description}
        </p>
        {price ? (
          <p className="mt-4 text-sm font-bold text-cynophel-green-dark">{price}</p>
        ) : null}
      </div>
    </>
  )

  if (href) {
    return (
      <Link href={href} className={className}>
        {inner}
      </Link>
    )
  }

  return <article className={className}>{inner}</article>
}
