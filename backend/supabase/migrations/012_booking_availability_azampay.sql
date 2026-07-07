-- Booking availability, AzamPay audit fields, cancellation requests
-- Run after 011_admin_policy_permissions.sql

-- ---------------------------------------------------------------------------
-- Availability blocks (admin holds, maintenance, confirmed booking locks)
-- ---------------------------------------------------------------------------

create table if not exists public.availability_blocks (
  id uuid primary key default gen_random_uuid(),
  resource_type text not null check (resource_type in ('property', 'package')),
  resource_id uuid not null,
  start_date date not null,
  end_date date not null,
  block_reason text not null check (
    block_reason in ('booking', 'maintenance', 'admin_hold', 'private')
  ),
  booking_id uuid references public.bookings (id) on delete cascade,
  notes text,
  created_by uuid references public.profiles (id) on delete set null,
  created_at timestamptz not null default now(),
  constraint availability_blocks_end_after_start check (end_date >= start_date)
);

create index if not exists availability_blocks_resource_idx
  on public.availability_blocks (resource_type, resource_id);

create index if not exists availability_blocks_dates_idx
  on public.availability_blocks (start_date, end_date);

alter table public.availability_blocks enable row level security;

create policy "Public can read availability blocks"
  on public.availability_blocks for select
  using (true);

create policy "Admins manage availability blocks"
  on public.availability_blocks for all
  using (public.is_admin());

-- ---------------------------------------------------------------------------
-- Booking extensions
-- ---------------------------------------------------------------------------

alter table public.bookings
  add column if not exists adults int not null default 1 check (adults > 0),
  add column if not exists children int not null default 0 check (children >= 0),
  add column if not exists subtotal numeric(12, 2),
  add column if not exists tax_amount numeric(12, 2),
  add column if not exists payment_channel text check (payment_channel in ('mobile_money', 'card'));

alter table public.payments
  add column if not exists azampay_transaction_id text,
  add column if not exists provider_label text,
  add column if not exists external_id text;

create index if not exists payments_azampay_tx_idx
  on public.payments (azampay_transaction_id)
  where azampay_transaction_id is not null;

-- ---------------------------------------------------------------------------
-- Cancellation requests
-- ---------------------------------------------------------------------------

create table if not exists public.cancellation_requests (
  id uuid primary key default gen_random_uuid(),
  booking_id uuid not null references public.bookings (id) on delete cascade,
  user_id uuid not null references public.profiles (id) on delete cascade,
  reason text,
  status text not null default 'pending' check (status in ('pending', 'approved', 'rejected')),
  admin_notes text,
  created_at timestamptz not null default now(),
  resolved_at timestamptz
);

create index if not exists cancellation_requests_status_idx
  on public.cancellation_requests (status);

alter table public.cancellation_requests enable row level security;

create policy "Users can create own cancellation requests"
  on public.cancellation_requests for insert
  with check (user_id = auth.uid());

create policy "Users can view own cancellation requests"
  on public.cancellation_requests for select
  using (user_id = auth.uid());

create policy "Admins manage cancellation requests"
  on public.cancellation_requests for all
  using (public.is_admin());

-- ---------------------------------------------------------------------------
-- Helpers: blocked dates for calendar UI
-- ---------------------------------------------------------------------------

create or replace function public.get_blocked_dates(
  p_resource_type text,
  p_resource_id uuid,
  p_from date,
  p_to date
)
returns setof date
language sql
stable
security invoker
as $$
  select distinct gs::date
  from (
    select b.start_date, coalesce(b.end_date, b.start_date) as end_date
    from public.bookings b
    where b.booking_type = p_resource_type::public.booking_type
      and b.reference_id = p_resource_id
      and b.status in ('pending', 'confirmed')
      and b.start_date <= p_to
      and coalesce(b.end_date, b.start_date) >= p_from

    union all

    select ab.start_date, ab.end_date
    from public.availability_blocks ab
    where ab.resource_type = p_resource_type
      and ab.resource_id = p_resource_id
      and ab.start_date <= p_to
      and ab.end_date >= p_from
  ) blocks
  cross join lateral generate_series(blocks.start_date, blocks.end_date, interval '1 day') gs
  where gs::date between p_from and p_to;
$$;

-- Sync availability block when booking is confirmed or pending payment
create or replace function public.sync_booking_availability_block()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if tg_op = 'DELETE' or new.status in ('cancelled', 'refunded', 'draft') then
    delete from public.availability_blocks
    where booking_id = coalesce(new.id, old.id);
    return coalesce(new, old);
  end if;

  if new.status in ('pending', 'confirmed')
     and new.booking_type in ('property', 'package') then
    delete from public.availability_blocks where booking_id = new.id;

    insert into public.availability_blocks (
      resource_type,
      resource_id,
      start_date,
      end_date,
      block_reason,
      booking_id
    ) values (
      new.booking_type::text,
      new.reference_id,
      new.start_date,
      coalesce(new.end_date, new.start_date),
      'booking',
      new.id
    );
  end if;

  return new;
end;
$$;

drop trigger if exists bookings_sync_availability on public.bookings;
create trigger bookings_sync_availability
  after insert or update of status, start_date, end_date on public.bookings
  for each row execute function public.sync_booking_availability_block();
