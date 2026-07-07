'use client'

import type { ItineraryStop } from '@/types/content'

interface ItineraryTimelineProps {
  stops: ItineraryStop[]
}

export function ItineraryTimeline({ stops }: ItineraryTimelineProps) {
  if (!stops.length) return null

  return (
    <ol className="relative mt-4 space-y-6 border-l-2 border-cynophel-green/30 pl-6">
      {stops.map((stop, index) => (
        <li key={`${stop.time}-${index}`} className="relative">
          <span className="absolute -left-[31px] flex h-5 w-5 items-center justify-center rounded-full border-2 border-cynophel-green bg-white">
            <span className="h-2 w-2 rounded-full bg-cynophel-green-dark" />
          </span>
          <p className="text-xs font-bold uppercase tracking-widest text-cynophel-green-dark">
            {stop.time}
          </p>
          <p className="mt-0.5 font-semibold text-cynophel-navy">{stop.title}</p>
          {stop.description ? (
            <p className="mt-1 text-sm leading-relaxed text-cynophel-muted">{stop.description}</p>
          ) : null}
        </li>
      ))}
    </ol>
  )
}
