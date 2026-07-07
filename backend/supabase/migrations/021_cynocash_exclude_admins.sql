-- Block Cynocash rewards for admin staff accounts
-- Run after 020_cynocash_admin.sql

create or replace function public.prevent_admin_cynocash()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if exists (
    select 1
    from public.profiles
    where id = new.user_id
      and role = 'admin'::public.user_role
  ) then
    raise exception 'Admin accounts are not eligible for Cynocash rewards';
  end if;

  return new;
end;
$$;

drop trigger if exists cynocash_ledger_block_admins on public.cynocash_ledger;
create trigger cynocash_ledger_block_admins
  before insert on public.cynocash_ledger
  for each row execute function public.prevent_admin_cynocash();

create or replace view public.cynocash_balances
with (security_invoker = true)
as
select
  l.user_id,
  coalesce(sum(l.points), 0)::int as balance,
  count(*)::int as transaction_count,
  max(l.created_at) as last_activity_at
from public.cynocash_ledger l
inner join public.profiles p on p.id = l.user_id
where p.role <> 'admin'::public.user_role
group by l.user_id;

grant select on public.cynocash_balances to authenticated;

comment on view public.cynocash_balances is
  'Traveller and host Cynocash totals — admin staff excluded';
