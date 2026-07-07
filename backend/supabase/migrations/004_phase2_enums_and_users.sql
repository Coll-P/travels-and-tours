-- Phase 2: enums and user roles
-- Run after 003_profile_account_type.sql

-- ---------------------------------------------------------------------------
-- Enums
-- ---------------------------------------------------------------------------

create type public.user_role as enum ('tourist', 'host', 'admin');

create type public.property_type as enum (
  'bnb',
  'hotel',
  'villa',
  'apartment',
  'lodge',
  'guesthouse'
);

create type public.package_type as enum (
  'honeymoon',
  'family',
  'office',
  'individual'
);

create type public.safari_destination as enum (
  'serengeti',
  'mafia',
  'kilimanjaro',
  'manyara',
  'ngorongoro',
  'tarangire',
  'other'
);

create type public.tour_type as enum ('city', 'day_trip', 'week_trip');

create type public.booking_type as enum (
  'property',
  'package',
  'safari',
  'tour',
  'flight',
  'event',
  'restaurant'
);

create type public.booking_status as enum (
  'draft',
  'pending',
  'confirmed',
  'cancelled',
  'completed',
  'refunded'
);

create type public.payment_status as enum (
  'pending',
  'paid',
  'failed',
  'refunded',
  'partial'
);

create type public.payment_method as enum (
  'mpesa',
  'stripe',
  'card',
  'bank_transfer',
  'cash'
);

-- ---------------------------------------------------------------------------
-- Users (profiles extends Supabase auth.users)
-- ---------------------------------------------------------------------------

alter table public.profiles
  add column if not exists role public.user_role not null default 'tourist',
  add column if not exists locale text not null default 'en',
  add column if not exists country_code text default 'TZ',
  add column if not exists email_verified boolean not null default false,
  add column if not exists last_sign_in_at timestamptz,
  add column if not exists is_active boolean not null default true;

-- Map legacy account_type -> role (traveler = tourist, host = host)
update public.profiles
set role = case
  when account_type = 'host' then 'host'::public.user_role
  else 'tourist'::public.user_role
end
where role = 'tourist'::public.user_role
  and account_type is not null;

create index if not exists profiles_role_idx on public.profiles (role);

-- Helper avoids infinite recursion in admin RLS policies
create or replace function public.is_admin()
returns boolean
language sql
security definer
set search_path = public
stable
as $$
  select exists (
    select 1 from public.profiles
    where id = auth.uid() and role = 'admin'
  );
$$;

-- Admins can read all profiles (service role bypasses RLS; this is for future admin UI)
create policy "Admins can view all profiles"
  on public.profiles for select
  using (public.is_admin());

-- Keep sign-up trigger in sync with role
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer set search_path = public
as $$
declare
  signup_role public.user_role;
begin
  signup_role := case
    when coalesce(new.raw_user_meta_data->>'account_type', 'traveler') = 'host'
      then 'host'::public.user_role
    else 'tourist'::public.user_role
  end;

  insert into public.profiles (id, email, full_name, account_type, role)
  values (
    new.id,
    new.email,
    coalesce(new.raw_user_meta_data->>'full_name', ''),
    coalesce(new.raw_user_meta_data->>'account_type', 'traveler'),
    signup_role
  );
  return new;
end;
$$;

-- Auto-update updated_at on profiles
create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists profiles_set_updated_at on public.profiles;
create trigger profiles_set_updated_at
  before update on public.profiles
  for each row execute function public.set_updated_at();
