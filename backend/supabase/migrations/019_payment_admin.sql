-- Payment management: admin reconciliation, refunds, and notes
-- Run after 018_host_accounts.sql

alter table public.payments
  add column if not exists admin_notes text,
  add column if not exists reconciled_at timestamptz,
  add column if not exists reconciled_by uuid references public.profiles (id) on delete set null,
  add column if not exists refund_reason text,
  add column if not exists refunded_at timestamptz,
  add column if not exists refunded_by uuid references public.profiles (id) on delete set null;

create index if not exists payments_reconciled_at_idx
  on public.payments (reconciled_at desc)
  where reconciled_at is not null;

create index if not exists payments_refunded_at_idx
  on public.payments (refunded_at desc)
  where refunded_at is not null;
