-- Module 1: Host place & listing verification queue
-- Run after 016_admin_roles_mfa.sql

create type public.verifiable_listing_type as enum (
  'property',
  'tour',
  'safari',
  'event',
  'package'
);

create type public.listing_verification_status as enum (
  'pending_review',
  'under_review',
  'info_requested',
  'approved_live',
  'approved_hidden',
  'rejected',
  'suspended'
);

create type public.listing_rejection_reason as enum (
  'poor_photo_quality',
  'inaccurate_location',
  'incomplete_description',
  'suspected_fake',
  'policy_violation',
  'other'
);

-- Optional host ownership on content tables (host-submitted listings)
alter table public.events
  add column if not exists host_id uuid references public.profiles (id) on delete set null;

alter table public.tours
  add column if not exists host_id uuid references public.profiles (id) on delete set null;

alter table public.safaris
  add column if not exists host_id uuid references public.profiles (id) on delete set null;

alter table public.packages
  add column if not exists host_id uuid references public.profiles (id) on delete set null;

create table if not exists public.listing_verifications (
  id uuid primary key default gen_random_uuid(),
  listing_type public.verifiable_listing_type not null,
  listing_id uuid not null,
  status public.listing_verification_status not null default 'pending_review',
  submitted_at timestamptz not null default now(),
  under_review_at timestamptz,
  reviewed_at timestamptz,
  reviewed_by uuid references public.profiles (id) on delete set null,
  rejection_reason public.listing_rejection_reason,
  rejection_note text,
  info_request_message text,
  admin_notes text,
  removed_image_urls text[] not null default '{}',
  corrected_latitude numeric(10, 7),
  corrected_longitude numeric(10, 7),
  host_resubmitted boolean not null default false,
  escalation_sent_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (listing_type, listing_id)
);

create index if not exists listing_verifications_queue_idx
  on public.listing_verifications (status, submitted_at asc);

create index if not exists listing_verifications_history_idx
  on public.listing_verifications (reviewed_at desc nulls last);

drop trigger if exists listing_verifications_set_updated_at on public.listing_verifications;
create trigger listing_verifications_set_updated_at
  before update on public.listing_verifications
  for each row execute function public.set_updated_at();

-- When a host creates/updates an unpublished listing, ensure it enters the queue
create or replace function public.sync_listing_verification_on_property()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if new.host_id is null then
    return new;
  end if;

  if new.published = false then
    insert into public.listing_verifications (listing_type, listing_id, status, submitted_at)
    values ('property'::public.verifiable_listing_type, new.id, 'pending_review', coalesce(new.created_at, now()))
    on conflict (listing_type, listing_id) do update
      set
        status = case
          when listing_verifications.status in (
            'rejected'::public.listing_verification_status,
            'info_requested'::public.listing_verification_status
          ) then 'pending_review'::public.listing_verification_status
          when listing_verifications.status in (
            'approved_live'::public.listing_verification_status,
            'approved_hidden'::public.listing_verification_status,
            'suspended'::public.listing_verification_status
          ) then listing_verifications.status
          else 'pending_review'::public.listing_verification_status
        end,
        submitted_at = case
          when listing_verifications.status = 'rejected'::public.listing_verification_status
            then now()
          else listing_verifications.submitted_at
        end,
        host_resubmitted = listing_verifications.status = 'rejected'::public.listing_verification_status,
        updated_at = now();
  end if;

  return new;
end;
$$;

drop trigger if exists properties_sync_listing_verification on public.properties;
create trigger properties_sync_listing_verification
  after insert or update of host_id, published on public.properties
  for each row execute function public.sync_listing_verification_on_property();

alter table public.listing_verifications enable row level security;

create policy "Admin staff can manage listing verifications"
  on public.listing_verifications for all
  using (public.is_admin_staff())
  with check (public.is_admin_staff());

create policy "Hosts can view own property verifications"
  on public.listing_verifications for select
  using (
    listing_type = 'property'::public.verifiable_listing_type
    and exists (
      select 1 from public.properties p
      where p.id = listing_id and p.host_id = auth.uid()
    )
  );

-- Admin staff can read unpublished host properties for verification
create policy "Admin staff can view all properties"
  on public.properties for select
  using (public.is_admin_staff());

grant select on public.listing_verifications to authenticated;
