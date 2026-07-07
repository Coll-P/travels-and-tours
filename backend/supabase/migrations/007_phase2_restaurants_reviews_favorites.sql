-- Phase 2: restaurants, reviews, favorites + seed data
-- Run after 006_phase2_bookings_and_payments.sql

-- ---------------------------------------------------------------------------
-- Restaurants
-- ---------------------------------------------------------------------------

create table if not exists public.restaurants (
  id uuid primary key default gen_random_uuid(),
  host_id uuid references public.profiles (id) on delete set null,
  slug text unique not null,
  name text not null,
  name_sw text,
  cuisine text not null,
  description text not null,
  description_sw text,
  location text not null,
  city text not null,
  latitude numeric(10, 7),
  longitude numeric(10, 7),
  price_range text not null default '$$',
  features jsonb not null default '[]'::jsonb,
  lunch_hours text,
  images text[] not null default '{}',
  accepts_reservations boolean not null default true,
  accepts_online_orders boolean not null default false,
  active boolean not null default true,
  featured boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists restaurants_city_idx on public.restaurants (city);

alter table public.restaurants enable row level security;
create policy "Active restaurants are public"
  on public.restaurants for select
  using (active = true);

create policy "Hosts can manage own restaurants"
  on public.restaurants for all
  using (host_id = auth.uid())
  with check (host_id = auth.uid());

-- ---------------------------------------------------------------------------
-- Reviews (after completed bookings)
-- ---------------------------------------------------------------------------

create table if not exists public.reviews (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles (id) on delete cascade,
  booking_id uuid references public.bookings (id) on delete set null,
  reviewable_type public.booking_type not null,
  reviewable_id uuid not null,
  rating smallint not null check (rating between 1 and 5),
  title text,
  comment text,
  published boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (user_id, reviewable_type, reviewable_id)
);

create index if not exists reviews_reviewable_idx
  on public.reviews (reviewable_type, reviewable_id);

alter table public.reviews enable row level security;
create policy "Published reviews are public"
  on public.reviews for select
  using (published = true);

create policy "Users can manage own reviews"
  on public.reviews for all
  using (user_id = auth.uid())
  with check (user_id = auth.uid());

-- ---------------------------------------------------------------------------
-- Favorites / wishlist
-- ---------------------------------------------------------------------------

create table if not exists public.favorites (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles (id) on delete cascade,
  item_type public.booking_type not null,
  item_id uuid not null,
  created_at timestamptz not null default now(),
  unique (user_id, item_type, item_id)
);

create index if not exists favorites_user_id_idx on public.favorites (user_id);

alter table public.favorites enable row level security;
create policy "Users can manage own favorites"
  on public.favorites for all
  using (user_id = auth.uid())
  with check (user_id = auth.uid());

-- ---------------------------------------------------------------------------
-- Cynocash rewards ledger (Phase 2 foundation)
-- ---------------------------------------------------------------------------

create table if not exists public.cynocash_ledger (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles (id) on delete cascade,
  points int not null,
  reason text not null,
  booking_id uuid references public.bookings (id) on delete set null,
  created_at timestamptz not null default now()
);

create index if not exists cynocash_ledger_user_id_idx on public.cynocash_ledger (user_id);

alter table public.cynocash_ledger enable row level security;
create policy "Users can view own cynocash"
  on public.cynocash_ledger for select
  using (user_id = auth.uid());

-- ---------------------------------------------------------------------------
-- Seed restaurants (from frontend addons.ts)
-- ---------------------------------------------------------------------------

insert into public.restaurants (
  slug, name, cuisine, description, location, city, price_range,
  features, lunch_hours, images, featured
) values
(
  'slipway-seafood',
  'Slipway Seafood Terrace',
  'Seafood & Swahili',
  'Waterfront lunch spot loved by visitors — fresh catch, grilled options, and harbour views. Ideal before a Bongoyo Island trip.',
  'Msasani Peninsula, Dar es Salaam',
  'Dar es Salaam',
  '$$',
  '["Lunch reservations", "Online ordering (soon)", "Sea view"]'::jsonb,
  '11:30 – 15:00',
  array['https://images.unsplash.com/photo-1559339352-11d035aa65de?w=800&q=80'],
  true
),
(
  'karambezi-cafe',
  'Karambezi Cafe',
  'International & local',
  'Relaxed garden setting for business lunches and casual meet-ups. Popular with embassy district travellers.',
  'Oyster Bay, Dar es Salaam',
  'Dar es Salaam',
  '$$',
  '["Table reservations", "Vegetarian options", "Garden seating"]'::jsonb,
  '12:00 – 15:30',
  array['https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?w=800&q=80'],
  false
),
(
  'mama-tilapia',
  'Mama Tilapia',
  'Tanzanian home-style',
  'Authentic local lunch — tilapia, ugali, and stews near the market. A favourite for travellers exploring Old Boma walks.',
  'Kariakoo, Dar es Salaam',
  'Dar es Salaam',
  '$',
  '["Walk-in welcome", "Local prices", "Cash & M-Pesa"]'::jsonb,
  '11:00 – 16:00',
  array['https://images.unsplash.com/photo-1504674900247-0877df9cc836?w=800&q=80'],
  false
),
(
  'stone-town-tea-house',
  'Stone Town Tea House',
  'Zanzibari & Arabic',
  'Light lunches, spices, and rooftop views in historic Stone Town — perfect between museum visits.',
  'Stone Town, Zanzibar',
  'Zanzibar',
  '$$',
  '["Reservations recommended", "Halal options", "Rooftop"]'::jsonb,
  '12:00 – 15:00',
  array['https://images.unsplash.com/photo-1555396273-367ea4eb4db5?w=800&q=80'],
  true
)
on conflict (slug) do nothing;
