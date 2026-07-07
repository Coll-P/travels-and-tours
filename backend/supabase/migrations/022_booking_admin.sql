-- Admin booking management fields
-- Run after 021_cynocash_exclude_admins.sql

alter table public.bookings
  add column if not exists admin_notes text;

comment on column public.bookings.admin_notes is 'Internal notes for support/finance staff';
