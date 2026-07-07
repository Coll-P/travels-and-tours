-- Phase 2: properties (stays) + enhanced content tables
-- Run after 004_phase2_enums_and_users.sql

-- ---------------------------------------------------------------------------
-- Properties (evolves from bnb_listings — keeps backward-compatible view)
-- ---------------------------------------------------------------------------

create table if not exists public.properties (
  id uuid primary key default gen_random_uuid(),
  host_id uuid references public.profiles (id) on delete set null,
  slug text unique not null,
  name text not null,
  name_sw text,
  property_type public.property_type not null default 'bnb',
  location text not null,
  city text not null,
  region text,
  country text not null default 'Tanzania',
  latitude numeric(10, 7),
  longitude numeric(10, 7),
  description text not null,
  description_sw text,
  price_per_night numeric(12, 2) not null,
  currency text not null default 'USD',
  price_display text,
  amenities jsonb not null default '[]'::jsonb,
  images text[] not null default '{}',
  max_guests int not null default 2,
  bedrooms int,
  bathrooms int,
  room_types text,
  check_in_time time default '14:00',
  check_out_time time default '11:00',
  available boolean not null default true,
  featured boolean not null default false,
  published boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists properties_city_idx on public.properties (city);
create index if not exists properties_host_id_idx on public.properties (host_id);
create index if not exists properties_available_idx on public.properties (available) where published = true;

-- Migrate existing B&B listings into properties (idempotent)
insert into public.properties (
  id,
  slug,
  name,
  name_sw,
  property_type,
  location,
  city,
  description,
  description_sw,
  price_per_night,
  price_display,
  amenities,
  images,
  room_types,
  featured,
  published,
  created_at
)
select
  b.id,
  b.slug,
  b.title,
  b.title_sw,
  'bnb'::public.property_type,
  b.location,
  b.city,
  b.description,
  b.description_sw,
  coalesce(
    nullif(regexp_replace(b.price_per_night, '[^0-9.]', '', 'g'), '')::numeric,
    0
  ),
  b.price_per_night,
  to_jsonb(b.amenities),
  case when b.image_url is not null then array[b.image_url] else '{}' end,
  b.room_types,
  b.featured,
  b.published,
  b.created_at
from public.bnb_listings b
on conflict (id) do nothing;

-- Replace legacy table with a compatibility view (Phase 1 frontend still queries bnb_listings)
drop policy if exists "Published bnb are public" on public.bnb_listings;
drop table if exists public.bnb_listings cascade;

create or replace view public.bnb_listings as
select
  id,
  slug,
  name as title,
  name_sw as title_sw,
  description,
  description_sw,
  city,
  location,
  coalesce(
    (select array_agg(value::text) from jsonb_array_elements_text(amenities)),
    '{}'::text[]
  ) as amenities,
  room_types,
  coalesce(price_display, 'From $' || price_per_night::text || ' / night') as price_per_night,
  case when cardinality(images) > 0 then images[1] else null end as image_url,
  featured,
  published,
  created_at
from public.properties
where property_type = 'bnb';

grant select on public.bnb_listings to anon, authenticated;

drop trigger if exists properties_set_updated_at on public.properties;
create trigger properties_set_updated_at
  before update on public.properties
  for each row execute function public.set_updated_at();

alter table public.properties enable row level security;

create policy "Published properties are public"
  on public.properties for select
  using (published = true);

create policy "Hosts can manage own properties"
  on public.properties for all
  using (host_id = auth.uid())
  with check (host_id = auth.uid());

-- ---------------------------------------------------------------------------
-- Packages — add pricing, duration, images, active flag
-- ---------------------------------------------------------------------------

alter table public.packages
  add column if not exists price numeric(12, 2),
  add column if not exists currency text not null default 'USD',
  add column if not exists duration_days int,
  add column if not exists images text[] not null default '{}',
  add column if not exists active boolean not null default true,
  add column if not exists max_group_size int,
  add column if not exists updated_at timestamptz not null default now();

update public.packages
set
  duration_days = coalesce(
    duration_days,
    nullif(regexp_replace(duration, '[^0-9]', '', 'g'), '')::int
  ),
  price = coalesce(
    price,
    nullif(regexp_replace(price_per_person, '[^0-9.]', '', 'g'), '')::numeric
  ),
  images = case
    when image_url is not null and cardinality(images) = 0 then array[image_url]
    else images
  end
where price is null or duration_days is null or cardinality(images) = 0;

-- ---------------------------------------------------------------------------
-- Safaris — price, highlights, images, destination enum column
-- ---------------------------------------------------------------------------

alter table public.safaris
  add column if not exists price numeric(12, 2),
  add column if not exists currency text not null default 'USD',
  add column if not exists highlights jsonb not null default '[]'::jsonb,
  add column if not exists images text[] not null default '{}',
  add column if not exists destination_key public.safari_destination,
  add column if not exists max_group_size int,
  add column if not exists updated_at timestamptz not null default now();

update public.safaris
set
  destination_key = case
    when destination ilike '%serengeti%' then 'serengeti'::public.safari_destination
    when destination ilike '%mafia%' then 'mafia'::public.safari_destination
    when destination ilike '%kilimanjaro%' then 'kilimanjaro'::public.safari_destination
    when destination ilike '%manyara%' then 'manyara'::public.safari_destination
    else 'other'::public.safari_destination
  end,
  price = coalesce(
    price,
    nullif(regexp_replace(price_display, '[^0-9.]', '', 'g'), '')::numeric
  ),
  images = case
    when image_url is not null and cardinality(images) = 0 then array[image_url]
    else images
  end
where destination_key is null or price is null;

-- ---------------------------------------------------------------------------
-- Events — city, source_url alias, images
-- ---------------------------------------------------------------------------

alter table public.events
  add column if not exists city text,
  add column if not exists source_url text,
  add column if not exists images text[] not null default '{}',
  add column if not exists updated_at timestamptz not null default now();

update public.events
set
  city = coalesce(city, split_part(location, ',', 1)),
  source_url = coalesce(source_url, ticket_url),
  images = case
    when image_url is not null and cardinality(images) = 0 then array[image_url]
    else images
  end
where city is null or source_url is null;

-- ---------------------------------------------------------------------------
-- Tours — type, price, duration_hours, highlights, images
-- ---------------------------------------------------------------------------

alter table public.tours
  add column if not exists tour_type public.tour_type default 'day_trip',
  add column if not exists price numeric(12, 2),
  add column if not exists currency text not null default 'USD',
  add column if not exists duration_hours numeric(5, 2),
  add column if not exists highlights jsonb not null default '[]'::jsonb,
  add column if not exists images text[] not null default '{}',
  add column if not exists updated_at timestamptz not null default now();

update public.tours
set
  duration_hours = coalesce(
    duration_hours,
    nullif(regexp_replace(duration, '[^0-9.]', '', 'g'), '')::numeric
  ),
  tour_type = coalesce(
    tour_type,
    case
      when duration ilike '%week%' then 'week_trip'::public.tour_type
      when duration ilike '%hour%' then 'day_trip'::public.tour_type
      else 'city'::public.tour_type
    end
  ),
  price = coalesce(
    price,
    nullif(regexp_replace(price_display, '[^0-9.]', '', 'g'), '')::numeric
  ),
  images = case
    when image_url is not null and cardinality(images) = 0 then array[image_url]
    else images
  end
where duration_hours is null or price is null;

-- ---------------------------------------------------------------------------
-- Flights — bookable flight offers (informational routes stay in flight_routes)
-- ---------------------------------------------------------------------------

create table if not exists public.flights (
  id uuid primary key default gen_random_uuid(),
  slug text unique not null,
  airline text not null,
  flight_number text,
  origin_code text not null,
  origin_city text not null,
  destination_code text not null,
  destination_city text not null,
  departure_at timestamptz not null,
  arrival_at timestamptz not null,
  price numeric(12, 2) not null,
  currency text not null default 'USD',
  seats_available int not null default 0,
  baggage_allowance jsonb not null default '{}'::jsonb,
  active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.flights enable row level security;
create policy "Active flights are public"
  on public.flights for select
  using (active = true);
