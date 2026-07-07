-- Safari detail fields + customisation enquiries
-- Run after 014_events_tours_geo_itinerary.sql

alter table public.safaris
  add column if not exists group_size text,
  add column if not exists packing_list text[] not null default '{}',
  add column if not exists itinerary jsonb not null default '[]'::jsonb,
  add column if not exists route_stops jsonb not null default '[]'::jsonb,
  add column if not exists map_center_lat numeric(10, 7),
  add column if not exists map_center_lng numeric(10, 7),
  add column if not exists fixed_departure boolean not null default true;

create table if not exists public.safari_enquiries (
  id uuid primary key default gen_random_uuid(),
  safari_id uuid references public.safaris (id) on delete set null,
  safari_slug text,
  safari_title text,
  user_id uuid references public.profiles (id) on delete set null,
  full_name text not null,
  email text not null,
  phone text,
  preferred_start date,
  preferred_end date,
  guests int check (guests is null or guests > 0),
  duration_days int check (duration_days is null or duration_days > 0),
  private_group boolean not null default false,
  addons text,
  message text,
  status text not null default 'new' check (status in ('new', 'contacted', 'closed')),
  created_at timestamptz not null default now()
);

create index if not exists safari_enquiries_status_idx on public.safari_enquiries (status);
create index if not exists safari_enquiries_created_at_idx on public.safari_enquiries (created_at desc);

alter table public.safari_enquiries enable row level security;

create policy "Anyone can submit a safari enquiry"
  on public.safari_enquiries for insert
  with check (true);

create policy "Users can view own safari enquiries"
  on public.safari_enquiries for select
  using (user_id is not null and user_id = auth.uid());

create policy "Admins can manage safari enquiries"
  on public.safari_enquiries for all
  using (public.is_admin());
