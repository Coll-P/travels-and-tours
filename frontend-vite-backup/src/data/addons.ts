export interface RestaurantItem {
  id: string
  slug: string
  name: string
  cuisine: string
  location: string
  description: string
  priceRange: string
  imageUrl: string
  features: string[]
  lunchHours: string
}

export const SEED_RESTAURANTS: RestaurantItem[] = [
  {
    id: '1',
    slug: 'slipway-seafood',
    name: 'Slipway Seafood Terrace',
    cuisine: 'Seafood & Swahili',
    location: 'Msasani Peninsula, Dar es Salaam',
    description:
      'Waterfront lunch spot loved by visitors — fresh catch, grilled options, and harbour views. Ideal before a Bongoyo Island trip.',
    priceRange: '$$',
    imageUrl: 'https://images.unsplash.com/photo-1559339352-11d035aa65de?w=800&q=80',
    features: ['Lunch reservations', 'Online ordering (soon)', 'Sea view'],
    lunchHours: '11:30 – 15:00',
  },
  {
    id: '2',
    slug: 'karambezi-cafe',
    name: 'Karambezi Cafe',
    cuisine: 'International & local',
    location: 'Oyster Bay, Dar es Salaam',
    description:
      'Relaxed garden setting for business lunches and casual meet-ups. Popular with embassy district travellers.',
    priceRange: '$$',
    imageUrl: 'https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?w=800&q=80',
    features: ['Table reservations', 'Vegetarian options', 'Garden seating'],
    lunchHours: '12:00 – 15:30',
  },
  {
    id: '3',
    slug: 'mama-tilapia',
    name: 'Mama Tilapia',
    cuisine: 'Tanzanian home-style',
    location: 'Kariakoo, Dar es Salaam',
    description:
      'Authentic local lunch — tilapia, ugali, and stews near the market. A favourite for travellers exploring Old Boma walks.',
    priceRange: '$',
    imageUrl: 'https://images.unsplash.com/photo-1504674900247-0877df9cc836?w=800&q=80',
    features: ['Walk-in welcome', 'Local prices', 'Cash & M-Pesa'],
    lunchHours: '11:00 – 16:00',
  },
  {
    id: '4',
    slug: 'stone-town-tea-house',
    name: 'Stone Town Tea House',
    cuisine: 'Zanzibari & Arabic',
    location: 'Stone Town, Zanzibar',
    description:
      'Light lunches, spices, and rooftop views in historic Stone Town — perfect between museum visits.',
    priceRange: '$$',
    imageUrl: 'https://images.unsplash.com/photo-1555396273-367ea4eb4db5?w=800&q=80',
    features: ['Reservations recommended', 'Halal options', 'Rooftop'],
    lunchHours: '12:00 – 15:00',
  },
]

export interface PopularPick {
  id: string
  title: string
  description: string
  path: string
  imageUrl: string
  tag: string
}

export const POPULAR_PICKS: PopularPick[] = [
  {
    id: '1',
    title: 'Serengeti safari + Zanzibar beach',
    description: 'The classic Tanzania combo — wildlife first, then Indian Ocean recovery.',
    path: '/packages',
    imageUrl: 'https://images.unsplash.com/photo-1516422366347-7bbf1d883e33?w=800&q=80',
    tag: 'Most booked',
  },
  {
    id: '2',
    title: 'Dar city walk + Slipway lunch',
    description: 'Old Boma quarter, Kariakoo market, and waterfront seafood — one perfect day.',
    path: '/tours',
    imageUrl: 'https://images.unsplash.com/photo-1611348524140-53c9bdf25724?w=800&q=80',
    tag: 'First-timer',
  },
  {
    id: '3',
    title: 'Mafia Island stay + hippo safari',
    description: 'Quiet island base with a mangrove boat safari — off the beaten path.',
    path: '/stays',
    imageUrl: 'https://images.unsplash.com/photo-1559827260-dc66d52bef19?w=800&q=80',
    tag: 'Hidden gem',
  },
  {
    id: '4',
    title: 'Kilimanjaro trek preparation',
    description: 'Machame route packages with acclimatisation built in.',
    path: '/safaris',
    imageUrl: 'https://images.unsplash.com/photo-1454496522488-786a886969da?w=800&q=80',
    tag: 'Adventure',
  },
  {
    id: '5',
    title: 'Nairobi → Dar flight + city tour',
    description: 'Land in Dar and start exploring the same afternoon.',
    path: '/transport',
    imageUrl: 'https://images.unsplash.com/photo-1436491865332-7a61a109cc05?w=800&q=80',
    tag: 'Regional hop',
  },
  {
    id: '6',
    title: 'eSIM before you roam',
    description: 'Get connected on arrival — check compatibility and rules first.',
    path: '/guide/esim',
    imageUrl: 'https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?w=800&q=80',
    tag: 'Essential',
  },
]
