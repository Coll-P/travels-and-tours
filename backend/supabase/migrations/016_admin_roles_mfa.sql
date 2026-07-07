-- Admin CMS roles + staff access helpers
-- Run after 015_safaris_enriched.sql

create type public.admin_role as enum (
  'super_admin',
  'senior_admin',
  'content_admin',
  'finance_admin',
  'support_admin'
);

alter table public.profiles
  add column if not exists admin_role public.admin_role;

-- Existing generic admins become senior_admin until Super Admin reassigns
update public.profiles
set admin_role = 'senior_admin'::public.admin_role
where role = 'admin'::public.user_role
  and admin_role is null;

create index if not exists profiles_admin_role_idx on public.profiles (admin_role)
where admin_role is not null;

-- Staff = platform admin with a CMS role assigned
create or replace function public.is_admin_staff()
returns boolean
language sql
security definer
set search_path = public
stable
as $$
  select exists (
    select 1 from public.profiles
    where id = auth.uid()
      and role = 'admin'::public.user_role
      and admin_role is not null
      and is_active = true
  );
$$;

create or replace function public.is_super_admin()
returns boolean
language sql
security definer
set search_path = public
stable
as $$
  select exists (
    select 1 from public.profiles
    where id = auth.uid()
      and admin_role = 'super_admin'::public.admin_role
      and is_active = true
  );
$$;

-- Backward-compatible alias used by existing RLS policies
create or replace function public.is_admin()
returns boolean
language sql
security definer
set search_path = public
stable
as $$
  select public.is_admin_staff();
$$;

create or replace function public.enforce_super_admin_limit()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  super_count int;
begin
  if new.admin_role = 'super_admin'::public.admin_role then
    select count(*) into super_count
    from public.profiles
    where admin_role = 'super_admin'::public.admin_role
      and id is distinct from new.id;

    if super_count >= 2 then
      raise exception 'Maximum 2 Super Admin accounts allowed';
    end if;
  end if;
  return new;
end;
$$;

drop trigger if exists enforce_super_admin_limit on public.profiles;
create trigger enforce_super_admin_limit
  before insert or update of admin_role on public.profiles
  for each row execute function public.enforce_super_admin_limit();

grant execute on function public.is_admin_staff() to authenticated;
grant execute on function public.is_super_admin() to authenticated;
