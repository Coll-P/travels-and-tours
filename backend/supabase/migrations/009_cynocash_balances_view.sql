-- Cynocash balance view linked to traveller profiles (run after 007)

create or replace view public.cynocash_balances
with (security_invoker = true)
as
select
  user_id,
  coalesce(sum(points), 0)::int as balance,
  count(*)::int as transaction_count,
  max(created_at) as last_activity_at
from public.cynocash_ledger
group by user_id;

grant select on public.cynocash_balances to authenticated;

comment on view public.cynocash_balances is
  'Traveller Cynocash token totals — one row per user_id from cynocash_ledger';
