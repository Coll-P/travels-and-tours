export function localizedText(
  language: string,
  english: string,
  swahili?: string | null,
): string {
  return language === 'sw' && swahili ? swahili : english
}

export function formatDate(date: string, language: string): string {
  return new Intl.DateTimeFormat(language === 'sw' ? 'sw-TZ' : 'en-TZ', {
    weekday: 'short',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  }).format(new Date(date))
}

export function formatDateRange(start: string, end: string | null, language: string): string {
  if (!end) return formatDate(start, language)
  const startDate = new Date(start)
  const endDate = new Date(end)
  const sameDay = startDate.toDateString() === endDate.toDateString()
  if (sameDay) return formatDate(start, language)
  return `${formatDate(start, language)} – ${formatDate(end, language)}`
}
