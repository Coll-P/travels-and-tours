export const BRAND_COLORS = {
  navy: '#09134e',
  green: '#69d85f',
} as const

export type AccountType = 'traveler' | 'host'

/** Primary nav — three pillars + creative explore */
export const NAV_GROUPS = [
  {
    key: 'experiences',
    path: '/experiences',
    children: [
      { key: 'tours', path: '/tours' },
      { key: 'safaris', path: '/safaris' },
      { key: 'events', path: '/events' },
    ],
  },
  {
    key: 'transport',
    path: '/transport',
    children: [{ key: 'flights', path: '/flights' }],
  },
  {
    key: 'stays',
    path: '/stays',
    children: [
      { key: 'bnb', path: '/stays/bnb' },
      { key: 'hotels', path: '/stays/hotels' },
    ],
  },
] as const

export const EXPLORE_HUB = {
  key: 'explore',
  path: '/explore',
  children: [
    { key: 'packages', path: '/packages' },
    { key: 'popularPicks', path: '/popular-picks' },
    { key: 'restaurants', path: '/restaurants' },
    { key: 'navigate', path: '/guide' },
    { key: 'cynocash', path: '/cynocash' },
  ],
} as const

export const HOME_CATEGORIES = [
  {
    key: 'experiences',
    path: '/experiences',
    image: 'https://images.unsplash.com/photo-1516422366347-7bbf1d883e33?w=900&q=80',
    accent: 'from-cynophel-navy/80 to-cynophel-navy-light/60',
  },
  {
    key: 'transport',
    path: '/transport',
    image: 'https://images.unsplash.com/photo-1436491865332-7a61a109cc05?w=900&q=80',
    accent: 'from-cynophel-navy/70 to-cynophel-green/40',
  },
  {
    key: 'stays',
    path: '/stays',
    image: 'https://images.unsplash.com/photo-1566073771259-6a8506099945?w=900&q=80',
    accent: 'from-cynophel-navy/75 to-cynophel-green/35',
  },
] as const

export const CONTENT_TABLES = {
  events: 'events',
  tours: 'tours',
  safaris: 'safaris',
  bnb: 'bnb_listings',
  packages: 'packages',
} as const

export function accountDashboardPath(type: AccountType): string {
  return type === 'host' ? '/account/host' : '/account/traveler'
}
