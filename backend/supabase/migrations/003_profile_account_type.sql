-- Add traveler / host account types (run after 001_phase1_schema.sql)

alter table public.profiles
  add column if not exists account_type text not null default 'traveler'
    check (account_type in ('traveler', 'host'));

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer set search_path = public
as $$
begin
  insert into public.profiles (id, email, full_name, account_type)
  values (
    new.id,
    new.email,
    coalesce(new.raw_user_meta_data->>'full_name', ''),
    coalesce(new.raw_user_meta_data->>'account_type', 'traveler')
  );
  return new;
end;
$$;
