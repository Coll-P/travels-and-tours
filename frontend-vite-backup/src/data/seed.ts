import type {
  BnbItem,
  EventItem,
  FlightRouteItem,
  PackageItem,
  SafariItem,
  TourItem,
} from '@/types/content'

const IMG = {
  festival: 'https://images.unsplash.com/photo-1533174072545-7a4b6ad7a6c3?w=800&q=80',
  city: 'https://images.unsplash.com/photo-1611348524140-53c9bdf25724?w=800&q=80',
  safari: 'https://images.unsplash.com/photo-1516422366347-7bbf1d883e33?w=800&q=80',
  beach: 'https://images.unsplash.com/photo-1559827260-dc66d52bef19?w=800&q=80',
  mountain: 'https://images.unsplash.com/photo-1454496522488-786a886969da?w=800&q=80',
  lodge: 'https://images.unsplash.com/photo-1566073771259-6a8506099945?w=800&q=80',
  flight: 'https://images.unsplash.com/photo-1436491865332-7a61a109cc05?w=800&q=80',
  honeymoon: 'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=800&q=80',
}

export const SEED_EVENTS: EventItem[] = [
  {
    id: '1',
    slug: 'sauti-za-busara',
    title: 'Sauti za Busara Music Festival',
    title_sw: 'Tamasha la Muziki Sauti za Busara',
    description:
      'East Africa\'s finest celebration of African music on the historic island of Zanzibar. Four days of live performances spanning taarab, bongo flava, afrobeat, and traditional coastal sounds.',
    description_sw:
      'Tamasha kubwa la muziki wa Afrika Mashariki kwenye kisiwa cha Zanzibar. Siku nne za maonyesho ya moja kwa moja.',
    category: 'festival',
    venue: 'Old Fort, Stone Town',
    location: 'Zanzibar',
    start_date: '2026-02-12T18:00:00Z',
    end_date: '2026-02-16T23:00:00Z',
    image_url: IMG.festival,
    ticket_url: 'https://busaramusic.org',
    featured: true,
    published: true,
  },
  {
    id: '2',
    slug: 'dar-international-trade-fair',
    title: 'Dar es Salaam International Trade Fair',
    title_sw: 'Maonyesho ya Biashara ya Kimataifa Dar',
    description:
      'Tanzania\'s largest trade and culture showcase at the Mwalimu Nyerere grounds. Sample local food, crafts, and business exhibitions — a window into modern Tanzanian life.',
    description_sw:
      'Maonyesho makubwa ya biashara na utamaduni Tanzania kwenye viwanja vya Mwalimu Nyerere.',
    category: 'conference',
    venue: 'Mwalimu J.K. Nyerere Trade Fair Grounds',
    location: 'Dar es Salaam',
    start_date: '2026-06-28T08:00:00Z',
    end_date: '2026-07-13T18:00:00Z',
    image_url: IMG.city,
    ticket_url: null,
    featured: true,
    published: true,
  },
  {
    id: '3',
    slug: 'kili-marathon',
    title: 'Kilimanjaro Marathon',
    title_sw: 'Marathon ya Kilimanjaro',
    description:
      'Run beneath Africa\'s highest peak through Moshi town and surrounding villages. Full marathon, half marathon, and 5K fun run options for all fitness levels.',
    description_sw:
      'Kimbia chini ya mlima mrefu zaidi Afrika kupitia mji wa Moshi. Marathon kamili, nusu marathon, na mbio za 5K.',
    category: 'culture',
    venue: 'Moshi Stadium',
    location: 'Moshi, Kilimanjaro',
    start_date: '2026-03-01T06:00:00Z',
    end_date: '2026-03-01T14:00:00Z',
    image_url: IMG.mountain,
    ticket_url: null,
    featured: false,
    published: true,
  },
  {
    id: '4',
    slug: 'dar-jazz-nights',
    title: 'Dar Jazz Nights at Slipway',
    title_sw: 'Usiku wa Jazz Dar Slipway',
    description:
      'Weekly open-air jazz sessions on the Msasani Peninsula waterfront. Local and international artists, sunset views over the Indian Ocean, and Swahili street food stalls.',
    description_sw:
      'Maonyesho ya jazz kila wiki pwani ya Msasani. Wasanii wa ndani na kimataifa na chakula cha mitaani.',
    category: 'concert',
    venue: 'Slipway Waterfront',
    location: 'Dar es Salaam',
    start_date: '2026-06-27T17:00:00Z',
    end_date: '2026-06-27T22:00:00Z',
    image_url: IMG.festival,
    ticket_url: null,
    featured: false,
    published: true,
  },
]

export const SEED_TOURS: TourItem[] = [
  {
    id: '1',
    slug: 'old-boma-walking-tour',
    title: 'Old Boma & Kariakoo Walking Tour',
    title_sw: 'Matembezi ya Old Boma na Kariakoo',
    description:
      'A 3-hour guided walk through Dar es Salaam\'s oldest quarter — German colonial architecture, the bustling Kariakoo market, and stories of the city\'s Swahili coast heritage.',
    description_sw:
      'Matembezi ya saa 3 katika eneo la zamani la Dar — majengo ya kikoloni, soko la Kariakoo, na historia ya pwani ya Kiswahili.',
    duration: '3 hours',
    meeting_point: 'Azania Front Lutheran Church',
    location: 'Dar es Salaam',
    group_size: 'Max 12',
    guide_languages: ['English', 'Swahili'],
    inclusions: ['Professional guide', 'Bottled water', 'Market tasting sample'],
    price_display: 'From $35 / person',
    image_url: IMG.city,
    featured: true,
    published: true,
  },
  {
    id: '2',
    slug: 'bongoyo-island-day-trip',
    title: 'Bongoyo Island Day Trip',
    title_sw: 'Safari ya Siku Moja Bongoyo',
    description:
      'Half-day escape to a marine reserve island. Snorkel in turquoise water, walk forest trails, and enjoy a fresh seafood lunch on the beach.',
    description_sw:
      'Safari ya nusu siku kwenye kisiwa cha hifadhi ya bahari. Snorkeling, matembezi, na chakula cha samaki pwani.',
    duration: '5 hours',
    meeting_point: 'Slipway Ferry Terminal',
    location: 'Dar es Salaam',
    group_size: 'Max 20',
    guide_languages: ['English', 'Swahili'],
    inclusions: ['Return boat transfer', 'Park fees', 'Snorkel gear', 'Lunch'],
    price_display: 'From $55 / person',
    image_url: IMG.beach,
    featured: true,
    published: true,
  },
  {
    id: '3',
    slug: 'bagamoyo-heritage-day',
    title: 'Bagamoyo Heritage Day Tour',
    title_sw: 'Ziara ya Urithi Bagamoyo',
    description:
      'Full-day journey north to historic Bagamoyo — the Kaole ruins, Catholic mission museum, and the old slave trade route. Includes transport and lunch.',
    description_sw:
      'Safari ya siku kamili kwenda Bagamoyo ya kihistoria — magofu ya Kaole, makumbusho, na njia ya biashara ya zamani.',
    duration: '8 hours',
    meeting_point: 'Cynophel Office, Masaki',
    location: 'Bagamoyo',
    group_size: 'Max 8',
    guide_languages: ['English', 'Swahili', 'German'],
    inclusions: ['AC transport', 'Entrance fees', 'Lunch', 'Guide'],
    price_display: 'From $95 / person',
    image_url: IMG.city,
    featured: false,
    published: true,
  },
]

export const SEED_SAFARIS: SafariItem[] = [
  {
    id: '1',
    slug: 'serengeti-great-migration',
    title: 'Serengeti Great Migration Safari',
    title_sw: 'Safari ya Uhamiaji Mkuu Serengeti',
    description:
      'Four days in the Serengeti during peak migration season. Daily game drives, Big Five tracking, optional hot-air balloon at dawn, and lodge accommodation.',
    description_sw:
      'Siku nne Serengeti wakati wa msimu wa uhamiaji. Safari za mchezo kila siku na malazi ya lodge.',
    destination: 'Serengeti National Park',
    duration_days: 4,
    difficulty: 'Easy',
    best_season: 'June – October',
    price_display: 'From $1,850 / person',
    image_url: IMG.safari,
    featured: true,
    published: true,
  },
  {
    id: '2',
    slug: 'mafia-hippo-safari',
    title: 'Mafia Island Hippo Safari',
    title_sw: 'Safari ya Viboko Mafia',
    description:
      'Boat safari through mangrove channels to observe hippos, crocodiles, and rare birdlife. A unique coastal wildlife experience unlike any mainland park.',
    description_sw:
      'Safari ya boti kupitia mito ya mikoko kuona viboko, mamba, na ndege adimu.',
    destination: 'Mafia Island',
    duration_days: 1,
    difficulty: 'Easy',
    best_season: 'Year-round',
    price_display: 'From $120 / person',
    image_url: IMG.beach,
    featured: true,
    published: true,
  },
  {
    id: '3',
    slug: 'kilimanjaro-machame-route',
    title: 'Kilimanjaro Machame Route',
    title_sw: 'Njia ya Machame Kilimanjaro',
    description:
      'Seven-day climb via the scenic Machame route with acclimatisation built in. Experienced guides, porters, park fees, and mountain huts included.',
    description_sw:
      'Kupanda siku saba kupitia njia ya Machame yenye mandhari nzuri. Miongozi, wapakia, na malipo ya hifadhi vimejumuishwa.',
    destination: 'Mount Kilimanjaro',
    duration_days: 7,
    difficulty: 'Challenging',
    best_season: 'January – March, June – October',
    price_display: 'From $2,400 / person',
    image_url: IMG.mountain,
    featured: false,
    published: true,
  },
  {
    id: '4',
    slug: 'lake-manyara-day-safari',
    title: 'Lake Manyara Tree-Climbing Lions',
    title_sw: 'Simba Wanaopanda Miti Manyara',
    description:
      'Single-day safari to Lake Manyara — famous tree-climbing lions, flamingo flocks, and elephant herds against the Rift Valley escarpment.',
    description_sw:
      'Safari ya siku moja Manyara — simba wanaopanda miti, flamingo, na makundi ya tembo.',
    destination: 'Lake Manyara National Park',
    duration_days: 1,
    difficulty: 'Easy',
    best_season: 'Year-round',
    price_display: 'From $280 / person',
    image_url: IMG.safari,
    featured: false,
    published: true,
  },
]

export const SEED_BNB: BnbItem[] = [
  {
    id: '1',
    slug: 'mafia-beach-retreat',
    title: 'Mafia Beach Retreat',
    title_sw: 'Mafuta ya Pwani Mafia',
    description:
      'A tranquil beachfront B&B on Mafia Island with coral reef access, daily breakfast, and sea-view rooms. Perfect base for diving and hippo safari day trips.',
    description_sw:
      'B&B ya pwani Mafia yenye ufikiaji wa miamba ya matumbawe, kifungua kinywa, na vyumba vya bahari.',
    city: 'Mafia Island',
    location: 'Utende Beach',
    amenities: ['Wi-Fi', 'Breakfast included', 'Sea view', 'Air conditioning', 'Diving centre nearby'],
    room_types: 'Double, Family suite',
    price_per_night: 'From $85 / night',
    image_url: IMG.beach,
    featured: true,
    published: true,
  },
  {
    id: '2',
    slug: 'nyamba-garden-guesthouse',
    title: 'Nyamba Garden Guesthouse',
    title_sw: 'Nyumba ya Wageni Nyamba',
    description:
      'Charming garden guesthouse in southern Tanzania. Quiet rooms, home-cooked Swahili breakfast, and easy access to local cultural sites.',
    description_sw:
      'Nyumba ya wageni yenye bustani Kusini mwa Tanzania. Vyumba tulivu na kifungua kinywa cha Kiswahili.',
    city: 'Nyamba',
    location: 'Nyamba Town Centre',
    amenities: ['Wi-Fi', 'Breakfast included', 'Garden', 'Parking', 'Fan cooling'],
    room_types: 'Single, Double',
    price_per_night: 'From $45 / night',
    image_url: IMG.lodge,
    featured: false,
    published: true,
  },
  {
    id: '3',
    slug: 'lindi-coastal-inn',
    title: 'Lindi Coastal Inn',
    title_sw: 'Hoteli ya Pwani Lindi',
    description:
      'Comfortable coastal inn in historic Lindi with modern amenities. Ideal stopover for southern circuit travellers exploring Tanzania\'s hidden coast.',
    description_sw:
      'Hoteli ya pwani Lindi yenye starehe na vifaa vya kisasa. Njia nzuri kwa wasafiri wa pwani ya kusini.',
    city: 'Lindi',
    location: 'Lindi Harbour Road',
    amenities: ['Wi-Fi', 'Breakfast included', 'Air conditioning', 'Restaurant', 'Parking'],
    room_types: 'Standard, Deluxe',
    price_per_night: 'From $65 / night',
    image_url: IMG.lodge,
    featured: false,
    published: true,
  },
  {
    id: '4',
    slug: 'masaki-dar-suite',
    title: 'Masaki Dar Suite',
    title_sw: 'Suite Masaki Dar',
    description:
      'Upscale B&B in Dar es Salaam\'s Masaki neighbourhood. Walking distance to restaurants, embassy district, and the Msasani waterfront.',
    description_sw:
      'B&B ya hali ya juu Masaki Dar. Umbali mfupi kwa migahawa na pwani ya Msasani.',
    city: 'Dar es Salaam',
    location: 'Masaki Peninsula',
    amenities: ['Wi-Fi', 'Breakfast included', 'Air conditioning', 'Sea view', 'Airport shuttle'],
    room_types: 'Studio, One-bedroom suite',
    price_per_night: 'From $110 / night',
    image_url: IMG.city,
    featured: true,
    published: true,
  },
]

export const SEED_PACKAGES: PackageItem[] = [
  {
    id: '1',
    slug: 'zanzibar-honeymoon-escape',
    title: 'Zanzibar Honeymoon Escape',
    title_sw: 'Likizo ya Arusi Zanzibar',
    description:
      'Five nights of romance — private dhow cruise, couples spa, sunset dinners, and a boutique beach hotel in Stone Town and Nungwi.',
    description_sw:
      'Usiku tano wa mapenzi — safari ya dhow, spa ya wanandoa, na chakula cha jioni pwani.',
    package_type: 'honeymoon',
    duration: '5 nights / 6 days',
    inclusions: ['Boutique hotel', 'Private dhow cruise', 'Couples spa', 'All breakfasts', 'Airport transfers'],
    exclusions: ['International flights', 'Travel insurance', 'Personal expenses'],
    price_per_person: 'From $1,450 / person',
    image_url: IMG.honeymoon,
    featured: true,
    published: true,
  },
  {
    id: '2',
    slug: 'family-safari-beach',
    title: 'Family Safari & Beach Combo',
    title_sw: 'Safari na Pwani kwa Familia',
    description:
      'Ten days combining Tarangire and Ngorongoro game drives with a beach finale on Zanzibar. Child-friendly lodges and flexible pacing.',
    description_sw:
      'Siku kumi za safari Tarangire na Ngorongoro na mwisho wa pwani Zanzibar. Malazi rafiki kwa watoto.',
    package_type: 'family',
    duration: '9 nights / 10 days',
    inclusions: ['All park fees', 'Family lodge rooms', 'Game drives', 'Zanzibar beach hotel', 'Meals on safari'],
    exclusions: ['Flights', 'Visa fees', 'Tips'],
    price_per_person: 'From $2,200 / adult',
    image_url: IMG.safari,
    featured: true,
    published: true,
  },
  {
    id: '3',
    slug: 'corporate-team-safari',
    title: 'Corporate Team-Building Safari',
    title_sw: 'Safari ya Ujenzi wa Timu Kampuni',
    description:
      'Three-day Serengeti retreat with conference facilities, team challenges, and evening bush dinners. Designed for groups of 10–40.',
    description_sw:
      'Safari ya siku tatu Serengeti na vifaa vya mikutano, changamoto za timu, na chakula cha jioni porini.',
    package_type: 'corporate',
    duration: '2 nights / 3 days',
    inclusions: ['Conference room', 'Team activities', 'All meals', 'Game drives', 'Transport from Dar'],
    exclusions: ['Alcoholic beverages', 'Personal items'],
    price_per_person: 'From $890 / person',
    image_url: IMG.safari,
    featured: false,
    published: true,
  },
  {
    id: '4',
    slug: 'solo-discovery-tanzania',
    title: 'Solo Discovery Tanzania',
    title_sw: 'Ugunduzi wa Peke Tanzania',
    description:
      'A safe, social solo itinerary — Dar city tour, Mafia Island stay, and a guided day safari. Small groups, vetted guides, 24/7 support.',
    description_sw:
      'Ratiba salama kwa msafiri peke yake — ziara ya jiji, Mafia, na safari ya siku moja. Vikundi vidogo.',
    package_type: 'individual',
    duration: '7 nights / 8 days',
    inclusions: ['All accommodation', 'Guided tours', 'Domestic transfers', 'Support hotline'],
    exclusions: ['International flights', 'Meals not listed', 'Insurance'],
    price_per_person: 'From $1,100 / person',
    image_url: IMG.city,
    featured: false,
    published: true,
  },
]

export const SEED_FLIGHT_ROUTES: FlightRouteItem[] = [
  {
    id: '1',
    slug: 'nairobi-dar-es-salaam',
    title: 'Nairobi → Dar es Salaam',
    description: 'Daily connections via Kenya Airways, Precision Air, and Ethiopian Airlines. Typical flight time 1h 30m.',
    origin: 'Nairobi (NBO)',
    destination: 'Dar es Salaam (DAR)',
    airlines: ['Kenya Airways', 'Precision Air', 'Ethiopian Airlines'],
    image_url: IMG.flight,
    published: true,
  },
  {
    id: '2',
    slug: 'dar-zanzibar',
    title: 'Dar es Salaam → Zanzibar',
    description: 'Multiple daily domestic flights. Coastal Aviation and Precision Air serve this popular island hop in under 30 minutes.',
    origin: 'Dar es Salaam (DAR)',
    destination: 'Zanzibar (ZNZ)',
    airlines: ['Precision Air', 'Coastal Aviation', 'Air Tanzania'],
    image_url: IMG.flight,
    published: true,
  },
  {
    id: '3',
    slug: 'arusha-serengeti-charter',
    title: 'Arusha → Serengeti Airstrips',
    description: 'Scenic charter and scheduled flights to Seronera and other park airstrips — the fastest way to start your safari.',
    origin: 'Arusha (ARK)',
    destination: 'Serengeti (SEU)',
    airlines: ['Coastal Aviation', 'Regional Air', 'Safari Air Link'],
    image_url: IMG.flight,
    published: true,
  },
]

export function findBySlug<T extends { slug: string }>(items: T[], slug: string): T | undefined {
  return items.find((item) => item.slug === slug)
}
