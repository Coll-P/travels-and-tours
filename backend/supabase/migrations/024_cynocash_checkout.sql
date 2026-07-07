-- Cynocash checkout redeem + earn tracking on bookings
-- Run after 023_admin_audit_logs.sql

alter table public.bookings
  add column if not exists cynocash_redeemed_points int not null default 0 check (cynocash_redeemed_points >= 0),
  add column if not exists cynocash_discount numeric(12, 2) not null default 0 check (cynocash_discount >= 0),
  add column if not exists cynocash_earned_points int not null default 0 check (cynocash_earned_points >= 0);

create index if not exists cynocash_ledger_booking_reason_idx
  on public.cynocash_ledger (booking_id, reason)
  where booking_id is not null;
