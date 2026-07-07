-- Booking notification log (dedupe scheduled + transactional messages)
-- Reviews default to unpublished until admin approves

create table if not exists public.booking_notification_log (
  id uuid primary key default gen_random_uuid(),
  booking_id uuid not null references public.bookings (id) on delete cascade,
  notification_type text not null check (
    notification_type in (
      'confirmation_whatsapp',
      'confirmation_email',
      'reminder_48h',
      'reminder_day_of',
      'review_request',
      'admin_new_booking'
    )
  ),
  channel text not null check (channel in ('email', 'whatsapp')),
  sent_at timestamptz not null default now(),
  constraint booking_notification_log_unique unique (booking_id, notification_type, channel)
);

create index if not exists booking_notification_log_booking_idx
  on public.booking_notification_log (booking_id);

alter table public.booking_notification_log enable row level security;

create policy "Admins read notification log"
  on public.booking_notification_log for select
  using (public.is_admin());

-- New reviews await moderation
alter table public.reviews alter column published set default false;
