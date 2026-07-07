'use client'

interface PropertyMapProps {
  latitude: number | null
  longitude: number | null
  label: string
}

export function PropertyMap({ latitude, longitude, label }: PropertyMapProps) {
  if (latitude == null || longitude == null) {
    return (
      <div className="flex aspect-[16/10] items-center justify-center rounded-2xl border border-dashed border-cynophel-navy/15 bg-cynophel-surface text-sm text-cynophel-muted sm:rounded-3xl">
        {label}
      </div>
    )
  }

  const delta = 0.04
  const bbox = [longitude - delta, latitude - delta, longitude + delta, latitude + delta].join(',')

  return (
    <div className="overflow-hidden rounded-2xl border border-cynophel-navy/10 shadow-sm sm:rounded-3xl">
      <iframe
        title={label}
        className="aspect-[16/10] w-full border-0 sm:aspect-[21/9]"
        loading="lazy"
        src={`https://www.openstreetmap.org/export/embed.html?bbox=${bbox}&layer=mapnik&marker=${latitude}%2C${longitude}`}
      />
    </div>
  )
}
