-- Allow public availability reads for date picker (blocked dates only)
create or replace function public.get_blocked_dates(
  p_resource_type text,
  p_resource_id uuid,
  p_from date,
  p_to date
)
returns setof date
language sql
stable
security definer
set search_path = public
as $$
  select distinct gs::date
  from (
    select b.start_date, coalesce(b.end_date, b.start_date) as end_date
    from public.bookings b
    where b.booking_type = p_resource_type::public.booking_type
      and b.reference_id = p_resource_id
      and b.status in ('pending', 'confirmed')
      and b.start_date <= p_to
      and coalesce(b.end_date, b.start_date) >= p_from

    union all

    select ab.start_date, ab.end_date
    from public.availability_blocks ab
    where ab.resource_type = p_resource_type
      and ab.resource_id = p_resource_id
      and ab.start_date <= p_to
      and ab.end_date >= p_from
  ) blocks
  cross join lateral generate_series(blocks.start_date, blocks.end_date, interval '1 day') gs
  where gs::date between p_from and p_to;
$$;
