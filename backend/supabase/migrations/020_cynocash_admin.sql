-- Cynocash admin adjustments audit trail
-- Run after 019_payment_admin.sql

alter table public.cynocash_ledger
  add column if not exists created_by uuid references public.profiles (id) on delete set null,
  add column if not exists admin_note text;

create index if not exists cynocash_ledger_created_at_idx
  on public.cynocash_ledger (created_at desc);
