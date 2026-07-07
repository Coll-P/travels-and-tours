-- Admin CMS audit trail
-- Run after 022_booking_admin.sql

create table if not exists public.admin_audit_logs (
  id uuid primary key default gen_random_uuid(),
  actor_id uuid references public.profiles (id) on delete set null,
  actor_email text,
  module text not null,
  action text not null,
  entity_type text,
  entity_id text,
  summary text not null,
  metadata jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

create index if not exists admin_audit_logs_created_at_idx
  on public.admin_audit_logs (created_at desc);

create index if not exists admin_audit_logs_module_idx
  on public.admin_audit_logs (module);

create index if not exists admin_audit_logs_actor_idx
  on public.admin_audit_logs (actor_id);

create index if not exists admin_audit_logs_action_idx
  on public.admin_audit_logs (action);

alter table public.admin_audit_logs enable row level security;

create policy "Admins can read audit logs"
  on public.admin_audit_logs for select
  using (public.is_admin());

comment on table public.admin_audit_logs is 'Append-only trail of admin CMS actions';
