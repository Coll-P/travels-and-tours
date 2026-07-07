'use client'

import Link from 'next/link'

interface CategoryTileProps {
  href: string
  title: string
  description: string
  imageUrl: string
  accentClass: string
  size?: 'default' | 'large'
}

export function CategoryTile({
  href,
  title,
  description,
  imageUrl,
  accentClass,
  size = 'default',
}: CategoryTileProps) {
  return (
    <Link
      href={href}
      className={`group relative overflow-hidden rounded-3xl shadow-md transition duration-300 hover:-translate-y-1 hover:shadow-xl ${
        size === 'large' ? 'min-h-[280px] sm:min-h-[320px]' : 'min-h-[220px]'
      }`}
    >
      <img
        src={imageUrl}
        alt=""
        className="absolute inset-0 h-full w-full object-cover transition duration-500 group-hover:scale-105"
      />
      <div className={`absolute inset-0 bg-gradient-to-t ${accentClass}`} />
      <div className="grain absolute inset-0 opacity-20" />
      <div className="relative flex h-full flex-col justify-end p-6 sm:p-8">
        <span className="mb-2 inline-flex rounded-full bg-cynophel-green/90 px-3 py-1 text-xs font-bold uppercase tracking-wider text-cynophel-navy">
          Cynophel
        </span>
        <h3 className="text-2xl font-semibold text-white sm:text-3xl">{title}</h3>
        <p className="mt-2 max-w-md text-sm leading-relaxed text-white/90">{description}</p>
        <span className="mt-4 inline-flex items-center gap-1 text-sm font-semibold text-cynophel-green-light">
          Explore →
        </span>
      </div>
    </Link>
  )
}
