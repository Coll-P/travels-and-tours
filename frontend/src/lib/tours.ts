import type { ItineraryStop, TourItem, TourType } from '@/types/content'

export const TOUR_TYPES: { key: TourType; labelKey: string }[] = [
  { key: 'city', labelKey: 'tours.types.city' },
  { key: 'day_trip', labelKey: 'tours.types.day_trip' },
  { key: 'week_trip', labelKey: 'tours.types.week_trip' },
]

export const TOUR_DURATIONS = [
  { key: 'any', labelKey: 'tours.durationAny', min: 0, max: Infinity },
  { key: 'short', labelKey: 'tours.durationShort', min: 0, max: 4 },
  { key: 'half', labelKey: 'tours.durationHalf', min: 4, max: 8 },
  { key: 'full', labelKey: 'tours.durationFull', min: 8, max: 24 },
  { key: 'multi', labelKey: 'tours.durationMulti', min: 24, max: Infinity },
] as const

export interface TourFilters {
  search: string
  type: string
  duration: string
}

export const EMPTY_TOUR_FILTERS: TourFilters = {
  search: '',
  type: 'all',
  duration: 'any',
}

export function tourDurationHours(tour: TourItem): number {
  if (tour.duration_hours != null) return Number(tour.duration_hours)
  const match = tour.duration?.match(/(\d+(?:\.\d+)?)/)
  const value = match ? Number(match[1]) : 0
  return /week/i.test(tour.duration ?? '') ? value * 24 : value
}

export function filterTours(tours: TourItem[], filters: TourFilters): TourItem[] {
  return tours.filter((tour) => {
    if (filters.type !== 'all' && (tour.tour_type ?? 'day_trip') !== filters.type) {
      return false
    }

    const bucket = TOUR_DURATIONS.find((d) => d.key === filters.duration) ?? TOUR_DURATIONS[0]
    const hours = tourDurationHours(tour)
    if (hours < bucket.min || hours >= bucket.max) {
      // include exact upper bound for the open-ended 'any'/'multi' buckets
      if (!(bucket.max === Infinity && hours >= bucket.min)) return false
    }

    if (filters.search.trim()) {
      const q = filters.search.trim().toLowerCase()
      const haystack = [tour.title, tour.title_sw, tour.location, tour.meeting_point, tour.description]
        .filter(Boolean)
        .join(' ')
        .toLowerCase()
      if (!haystack.includes(q)) return false
    }

    return true
  })
}

function formatHour(decimalHour: number): string {
  const total = Math.round(decimalHour * 60)
  const h = Math.floor(total / 60) % 24
  const m = total % 60
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`
}

/**
 * Returns the stored itinerary if present, otherwise builds a sensible
 * hour-by-hour fallback timeline from the meeting point and duration so every
 * tour detail page shows a visual timeline.
 */
export function tourItinerary(tour: TourItem): ItineraryStop[] {
  if (Array.isArray(tour.itinerary) && tour.itinerary.length > 0) {
    return tour.itinerary
  }

  const hours = tourDurationHours(tour)

  if (hours >= 24) {
    const days = Math.max(2, Math.round(hours / 24))
    return Array.from({ length: days }, (_, i) => ({
      time: `Day ${i + 1}`,
      title:
        i === 0
          ? `Arrival & welcome`
          : i === days - 1
            ? `Final highlights & departure`
            : `Guided exploration`,
      description:
        i === 0
          ? `Meet your guide at ${tour.meeting_point} and begin the journey.`
          : `A full day of guided experiences around ${tour.location}.`,
    }))
  }

  const start = 9
  return [
    {
      time: formatHour(start),
      title: 'Meet your guide',
      description: `Gather at ${tour.meeting_point} and meet your Cynophel guide.`,
    },
    {
      time: formatHour(start + hours / 2),
      title: 'Main experience',
      description: `Explore the highlights of ${tour.location} with your guide.`,
    },
    {
      time: formatHour(start + hours),
      title: 'Wrap up',
      description: `Return to ${tour.meeting_point}. Tour ends.`,
    },
  ]
}
