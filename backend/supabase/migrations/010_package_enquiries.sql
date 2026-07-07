-- Package enquiries (Phase 1: capture leads, email admin) — run after 009

create table if not exists public.package_enquiries (
  id uuid primary key default gen_random_uuid(),
  package_id uuid references public.packages (id) on delete set null,
  package_slug text,
  package_title text,
  user_id uuid references public.profiles (id) on delete set null,
  full_name text not null,
  email text not null,
  phone text,
  preferred_start date,
  preferred_end date,
  guests int check (guests is null or guests > 0),
  message text,
  status text not null default 'new' check (status in ('new', 'contacted', 'closed')),
  created_at timestamptz not null default now()
);

create index if not exists package_enquiries_status_idx on public.package_enquiries (status);
create index if not exists package_enquiries_created_at_idx on public.package_enquiries (created_at desc);

alter table public.package_enquiries enable row level security;

-- Anyone (signed-in or guest) may submit an enquiry
create policy "Anyone can submit a package enquiry"
  on public.package_enquiries for insert
  with check (true);

-- Submitters can read their own enquiry when authenticated
create policy "Users can view own enquiries"
  on public.package_enquiries for select
  using (user_id is not null and user_id = auth.uid());

-- Admins manage all enquiries
create policy "Admins can manage enquiries"
  on public.package_enquiries for all
  using (public.is_admin());
