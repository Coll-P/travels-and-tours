-- Module 2: Host account & licence verification
-- Run after 017_listing_verification.sql

create type public.host_account_status as enum (
  'pending_verification',
  'verified_active',
  'subscription_lapsed',
  'licence_expired',
  'suspended',
  'banned'
);

create type public.host_subscription_tier as enum ('basic', 'standard', 'premium');

create type public.host_check_status as enum (
  'not_submitted',
  'pending',
  'verified',
  'rejected'
);

create table if not exists public.host_accounts (
  id uuid primary key default gen_random_uuid(),
  profile_id uuid not null unique references public.profiles (id) on delete cascade,
  account_status public.host_account_status not null default 'pending_verification',

  identity_document_url text,
  identity_document_type text check (identity_document_type in ('national_id', 'passport')),
  identity_status public.host_check_status not null default 'not_submitted',
  identity_verified_at timestamptz,
  identity_verified_by uuid references public.profiles (id) on delete set null,
  identity_rejection_note text,

  business_registration_url text,
  business_registration_expiry date,
  business_status public.host_check_status not null default 'not_submitted',
  business_verified_at timestamptz,
  business_verified_by uuid references public.profiles (id) on delete set null,
  business_rejection_note text,

  tourism_licence_number text,
  tourism_licence_expiry date,
  licence_status public.host_check_status not null default 'not_submitted',
  licence_verified_at timestamptz,
  licence_verified_by uuid references public.profiles (id) on delete set null,
  licence_rejection_note text,

  subscription_tier public.host_subscription_tier not null default 'basic',
  subscription_amount numeric(12, 2),
  subscription_currency text not null default 'TZS',
  subscription_paid_at timestamptz,
  subscription_renews_at date,
  subscription_payment_method text,
  subscription_status public.host_check_status not null default 'not_submitted',

  approved_at timestamptz,
  approved_by uuid references public.profiles (id) on delete set null,
  admin_notes text,

  suspended_at timestamptz,
  suspended_by uuid references public.profiles (id) on delete set null,
  suspension_reason text,

  banned_at timestamptz,
  banned_by uuid references public.profiles (id) on delete set null,
  ban_reason text,

  licence_reminder_sent_at timestamptz,
  submitted_at timestamptz not null default now(),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists host_accounts_status_idx on public.host_accounts (account_status);
create index if not exists host_accounts_licence_expiry_idx on public.host_accounts (tourism_licence_expiry);
create index if not exists host_accounts_subscription_renews_idx on public.host_accounts (subscription_renews_at);

drop trigger if exists host_accounts_set_updated_at on public.host_accounts;
create trigger host_accounts_set_updated_at
  before update on public.host_accounts
  for each row execute function public.set_updated_at();

-- Create host_accounts row when profile is a host
create or replace function public.ensure_host_account()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if new.role = 'host'::public.user_role then
    insert into public.host_accounts (profile_id)
    values (new.id)
    on conflict (profile_id) do nothing;
  end if;
  return new;
end;
$$;

drop trigger if exists profiles_ensure_host_account on public.profiles;
create trigger profiles_ensure_host_account
  after insert or update of role on public.profiles
  for each row execute function public.ensure_host_account();

-- Backfill existing hosts
insert into public.host_accounts (profile_id)
select id from public.profiles where role = 'host'::public.user_role
on conflict (profile_id) do nothing;

-- Hide host listings when account is not active
create or replace function public.sync_host_listings_visibility()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  should_publish boolean;
begin
  should_publish := new.account_status = 'verified_active'::public.host_account_status;

  if should_publish is distinct from (old.account_status = 'verified_active'::public.host_account_status) then
    update public.properties
    set published = false, updated_at = now()
    where host_id = new.profile_id
      and published = true
      and not should_publish;

    -- Re-publish only listings that were approved live
    if should_publish then
      update public.properties p
      set published = true, updated_at = now()
      from public.listing_verifications lv
      where p.host_id = new.profile_id
        and lv.listing_type = 'property'::public.verifiable_listing_type
        and lv.listing_id = p.id
        and lv.status = 'approved_live'::public.listing_verification_status;
    end if;
  end if;

  return new;
end;
$$;

drop trigger if exists host_accounts_sync_listings on public.host_accounts;
create trigger host_accounts_sync_listings
  after update of account_status on public.host_accounts
  for each row execute function public.sync_host_listings_visibility();

create or replace function public.host_can_submit_listings(p_profile_id uuid)
returns boolean
language sql
security definer
set search_path = public
stable
as $$
  select exists (
    select 1 from public.host_accounts
    where profile_id = p_profile_id
      and account_status = 'verified_active'::public.host_account_status
  );
$$;

grant execute on function public.host_can_submit_listings(uuid) to authenticated;

alter table public.host_accounts enable row level security;

create policy "Admin staff can manage host accounts"
  on public.host_accounts for all
  using (public.is_admin_staff())
  with check (public.is_admin_staff());

create policy "Hosts can view own host account"
  on public.host_accounts for select
  using (profile_id = auth.uid());

create policy "Hosts can update own host account documents"
  on public.host_accounts for update
  using (profile_id = auth.uid())
  with check (profile_id = auth.uid());

grant select on public.host_accounts to authenticated;
