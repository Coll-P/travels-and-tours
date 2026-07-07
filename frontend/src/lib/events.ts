import type { EventItem } from '@/types/content'

export const EVENT_CATEGORIES = [
  { key: 'festival', labelKey: 'events.categories.festival' },
  { key: 'conference', labelKey: 'events.categories.conference' },
  { key: 'concert', labelKey: 'events.categories.concert' },
  { key: 'food', labelKey: 'events.categories.food' },
  { key: 'culture', labelKey: 'events.categories.culture' },
] as const

export interface EventFilters {
  search: string
  category: string
  dateFrom: string
  dateTo: string
}

export const EMPTY_EVENT_FILTERS: EventFilters = {
  search: '',
  category: 'all',
  dateFrom: '',
  dateTo: '',
}

function eventEnd(event: EventItem): Date {
  return new Date(event.end_date ?? event.start_date)
}

/** Upcoming or currently running events, soonest first. */
export function sortByDate(events: EventItem[]): EventItem[] {
  return [...events].sort(
    (a, b) => new Date(a.start_date).getTime() - new Date(b.start_date).getTime(),
  )
}

export function isThisWeek(event: EventItem, now = new Date()): boolean {
  const weekAhead = new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000)
  const start = new Date(event.start_date)
  const end = eventEnd(event)
  // Running now, or starting within the next 7 days.
  return end >= now && start <= weekAhead
}

export function upcomingThisWeek(events: EventItem[], now = new Date()): EventItem[] {
  return sortByDate(events.filter((event) => isThisWeek(event, now)))
}

export function filterEvents(events: EventItem[], filters: EventFilters): EventItem[] {
  return sortByDate(
    events.filter((event) => {
      if (filters.category !== 'all' && event.category?.toLowerCase() !== filters.category) {
        return false
      }

      if (filters.dateFrom) {
        const from = new Date(filters.dateFrom)
        if (eventEnd(event) < from) return false
      }

      if (filters.dateTo) {
        const to = new Date(filters.dateTo)
        to.setHours(23, 59, 59, 999)
        if (new Date(event.start_date) > to) return false
      }

      if (filters.search.trim()) {
        const q = filters.search.trim().toLowerCase()
        const haystack = [event.title, event.title_sw, event.location, event.venue, event.description]
          .filter(Boolean)
          .join(' ')
          .toLowerCase()
        if (!haystack.includes(q)) return false
      }

      return true
    }),
  )
}
