-- Phase 2: bookings and payments
-- Run after 005_phase2_properties_and_content.sql

-- ---------------------------------------------------------------------------
-- Bookings (polymorphic reference_id + booking_type)
-- ---------------------------------------------------------------------------

create sequence if not exists public.booking_number_seq start 1000;

create table if not exists public.bookings (
  id uuid primary key default gen_random_uuid(),
  booking_number text unique not null default (
    'CYN-' || to_char(now(), 'YYYY') || '-' || lpad(nextval('public.booking_number_seq')::text, 5, '0')
  ),
  user_id uuid not null references public.profiles (id) on delete restrict,
  booking_type public.booking_type not null,
  reference_id uuid not null,
  start_date date not null,
  end_date date,
  guests int not null default 1 check (guests > 0),
  total_price numeric(12, 2) not null check (total_price >= 0),
  currency text not null default 'USD',
  status public.booking_status not null default 'pending',
  payment_status public.payment_status not null default 'pending',
  contact_name text,
  contact_email text,
  contact_phone text,
  special_requests text,
  metadata jsonb not null default '{}'::jsonb,
  cancelled_at timestamptz,
  confirmed_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint bookings_end_after_start check (
    end_date is null or end_date >= start_date
  )
);

create index if not exists bookings_user_id_idx on public.bookings (user_id);
create index if not exists bookings_type_ref_idx on public.bookings (booking_type, reference_id);
create index if not exists bookings_status_idx on public.bookings (status);
create index if not exists bookings_created_at_idx on public.bookings (created_at desc);

drop trigger if exists bookings_set_updated_at on public.bookings;
create trigger bookings_set_updated_at
  before update on public.bookings
  for each row execute function public.set_updated_at();

-- ---------------------------------------------------------------------------
-- Payments
-- ---------------------------------------------------------------------------

create table if not exists public.payments (
  id uuid primary key default gen_random_uuid(),
  booking_id uuid not null references public.bookings (id) on delete restrict,
  amount numeric(12, 2) not null check (amount > 0),
  currency text not null default 'USD',
  method public.payment_method not null,
  transaction_id text unique,
  provider_reference text,
  status public.payment_status not null default 'pending',
  provider_response jsonb not null default '{}'::jsonb,
  paid_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists payments_booking_id_idx on public.payments (booking_id);
create index if not exists payments_status_idx on public.payments (status);

drop trigger if exists payments_set_updated_at on public.payments;
create trigger payments_set_updated_at
  before update on public.payments
  for each row execute function public.set_updated_at();

-- ---------------------------------------------------------------------------
-- Row Level Security
-- ---------------------------------------------------------------------------

alter table public.bookings enable row level security;
alter table public.payments enable row level security;

create policy "Users can view own bookings"
  on public.bookings for select
  using (user_id = auth.uid());

create policy "Users can create own bookings"
  on public.bookings for insert
  with check (user_id = auth.uid());

create policy "Users can update own pending bookings"
  on public.bookings for update
  using (user_id = auth.uid() and status in ('draft', 'pending'));

create policy "Admins can manage all bookings"
  on public.bookings for all
  using (public.is_admin());

create policy "Users can view payments for own bookings"
  on public.payments for select
  using (
    exists (
      select 1 from public.bookings b
      where b.id = booking_id and b.user_id = auth.uid()
    )
  );

create policy "Admins can manage all payments"
  on public.payments for all
  using (public.is_admin());

-- Hosts can view bookings for their properties
create policy "Hosts can view property bookings"
  on public.bookings for select
  using (
    booking_type = 'property'
    and exists (
      select 1 from public.properties p
      where p.id = reference_id and p.host_id = auth.uid()
    )
  );
