-- Cynophel Phase 1: profiles + published content (no bookings/payments)

create extension if not exists "pgcrypto";

-- Profiles (extends Supabase auth.users)
create table if not exists public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  email text not null,
  full_name text,
  phone text,
  avatar_url text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.profiles enable row level security;

create policy "Profiles are viewable by owner"
  on public.profiles for select
  using (auth.uid() = id);

create policy "Profiles are updatable by owner"
  on public.profiles for update
  using (auth.uid() = id);

-- Auto-create profile on sign-up
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer set search_path = public
as $$
begin
  insert into public.profiles (id, email, full_name)
  values (
    new.id,
    new.email,
    coalesce(new.raw_user_meta_data->>'full_name', '')
  );
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- Events
create table if not exists public.events (
  id uuid primary key default gen_random_uuid(),
  slug text unique not null,
  title text not null,
  title_sw text,
  description text not null,
  description_sw text,
  category text not null,
  venue text not null,
  location text not null,
  start_date timestamptz not null,
  end_date timestamptz,
  image_url text,
  ticket_url text,
  featured boolean not null default false,
  published boolean not null default true,
  created_at timestamptz not null default now()
);

alter table public.events enable row level security;
create policy "Published events are public" on public.events for select using (published = true);

-- Tours
create table if not exists public.tours (
  id uuid primary key default gen_random_uuid(),
  slug text unique not null,
  title text not null,
  title_sw text,
  description text not null,
  description_sw text,
  duration text not null,
  meeting_point text not null,
  location text not null,
  group_size text not null,
  guide_languages text[] not null default '{}',
  inclusions text[] not null default '{}',
  price_display text not null,
  image_url text,
  featured boolean not null default false,
  published boolean not null default true,
  created_at timestamptz not null default now()
);

alter table public.tours enable row level security;
create policy "Published tours are public" on public.tours for select using (published = true);

-- Safaris
create table if not exists public.safaris (
  id uuid primary key default gen_random_uuid(),
  slug text unique not null,
  title text not null,
  title_sw text,
  description text not null,
  description_sw text,
  destination text not null,
  duration_days int not null,
  difficulty text not null,
  best_season text not null,
  price_display text not null,
  image_url text,
  featured boolean not null default false,
  published boolean not null default true,
  created_at timestamptz not null default now()
);

alter table public.safaris enable row level security;
create policy "Published safaris are public" on public.safaris for select using (published = true);

-- B&B listings
create table if not exists public.bnb_listings (
  id uuid primary key default gen_random_uuid(),
  slug text unique not null,
  title text not null,
  title_sw text,
  description text not null,
  description_sw text,
  city text not null,
  location text not null,
  amenities text[] not null default '{}',
  room_types text not null,
  price_per_night text not null,
  image_url text,
  featured boolean not null default false,
  published boolean not null default true,
  created_at timestamptz not null default now()
);

alter table public.bnb_listings enable row level security;
create policy "Published bnb are public" on public.bnb_listings for select using (published = true);

-- Packages
create table if not exists public.packages (
  id uuid primary key default gen_random_uuid(),
  slug text unique not null,
  title text not null,
  title_sw text,
  description text not null,
  description_sw text,
  package_type text not null,
  duration text not null,
  inclusions text[] not null default '{}',
  exclusions text[] not null default '{}',
  price_per_person text not null,
  image_url text,
  featured boolean not null default false,
  published boolean not null default true,
  created_at timestamptz not null default now()
);

alter table public.packages enable row level security;
create policy "Published packages are public" on public.packages for select using (published = true);

-- Flight routes (informational only in Phase 1)
create table if not exists public.flight_routes (
  id uuid primary key default gen_random_uuid(),
  slug text unique not null,
  title text not null,
  description text not null,
  origin text not null,
  destination text not null,
  airlines text[] not null default '{}',
  image_url text,
  published boolean not null default true,
  created_at timestamptz not null default now()
);

alter table public.flight_routes enable row level security;
create policy "Published routes are public" on public.flight_routes for select using (published = true);
