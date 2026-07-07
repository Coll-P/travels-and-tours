export interface SearchEntry {
  id: string
  title: string
  description: string
  path: string
  keywords: string[]
  category: string
}

export const SEARCH_INDEX: SearchEntry[] = [
  {
    id: 'esim',
    title: 'eSIM in Tanzania',
    description: 'Device compatibility, activation rules, and TCRA registration',
    path: '/guide/esim',
    keywords: ['esim', 'sim', 'simcard', 'sim card', 'mobile', 'data', 'phone', 'tcra', 'nida', 'passport'],
    category: 'Guide',
  },
  {
    id: 'navigate',
    title: 'Navigate Tanzania',
    description: 'Getting around, communication, and local travel know-how',
    path: '/guide',
    keywords: ['navigate', 'transport', 'bus', 'boda', 'taxi', 'getting around', 'arrival'],
    category: 'Guide',
  },
  {
    id: 'restaurants',
    title: 'Restaurants',
    description: 'Lunch reservations and food ordering',
    path: '/restaurants',
    keywords: ['restaurant', 'food', 'lunch', 'dinner', 'eat', 'dining', 'order'],
    category: 'Add-ons',
  },
  {
    id: 'cynocash',
    title: 'Cynocash rewards',
    description: 'Earn and spend loyalty points on Cynophel bookings',
    path: '/cynocash',
    keywords: ['cynocash', 'rewards', 'points', 'loyalty', 'cashback', 'discount'],
    category: 'Rewards',
  },
  {
    id: 'popular',
    title: 'Popular picks',
    description: 'Choices travellers book again and again',
    path: '/popular-picks',
    keywords: ['popular', 'common', 'trending', 'favourite', 'best'],
    category: 'Explore',
  },
  {
    id: 'safari',
    title: 'Safaris',
    description: 'Serengeti, Kilimanjaro, and more',
    path: '/safaris',
    keywords: ['safari', 'serengeti', 'wildlife', 'game drive'],
    category: 'Experiences',
  },
  {
    id: 'stays',
    title: 'Stays',
    description: 'B&Bs, guesthouses, and hotels',
    path: '/stays',
    keywords: ['hotel', 'bnb', 'stay', 'accommodation', 'room'],
    category: 'Stays',
  },
  {
    id: 'flights',
    title: 'Flights',
    description: 'Domestic and international routes',
    path: '/flights',
    keywords: ['flight', 'plane', 'airport', 'ndege'],
    category: 'Transport',
  },
  {
    id: 'tours',
    title: 'City tours',
    description: 'Dar es Salaam walks and day trips',
    path: '/tours',
    keywords: ['tour', 'walk', 'city', 'day trip'],
    category: 'Experiences',
  },
  {
    id: 'packages',
    title: 'Holiday packages',
    description: 'Honeymoon, family, and custom trips',
    path: '/packages',
    keywords: ['package', 'honeymoon', 'family', 'holiday'],
    category: 'Explore',
  },
]

export function searchEntries(query: string): SearchEntry[] {
  const q = query.trim().toLowerCase()
  if (!q) return []

  return SEARCH_INDEX.filter(
    (entry) =>
      entry.title.toLowerCase().includes(q) ||
      entry.description.toLowerCase().includes(q) ||
      entry.keywords.some((k) => k.includes(q) || q.includes(k)),
  ).slice(0, 8)
}

export const SEARCH_QUICK_LINKS = [
  { label: 'eSIM', path: '/guide/esim' },
  { label: 'Restaurants', path: '/restaurants' },
  { label: 'Cynocash', path: '/cynocash' },
  { label: 'Safaris', path: '/safaris' },
  { label: 'Popular picks', path: '/popular-picks' },
] as const
