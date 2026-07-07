-- Map coordinates for events & tours + tour itinerary timeline
-- Run after 013_get_blocked_dates_security_definer.sql

alter table public.events
  add column if not exists latitude numeric(10, 7),
  add column if not exists longitude numeric(10, 7);

alter table public.tours
  add column if not exists latitude numeric(10, 7),
  add column if not exists longitude numeric(10, 7),
  add column if not exists itinerary jsonb not null default '[]'::jsonb;

-- Approximate coordinates from location text (editable later in admin)
update public.events set
  latitude = case
    when location ilike '%zanzibar%' then -6.165
    when location ilike '%moshi%' or location ilike '%kilimanjaro%' then -3.349
    when location ilike '%bagamoyo%' then -6.443
    when location ilike '%arusha%' then -3.387
    when location ilike '%mafia%' then -7.915
    when location ilike '%lindi%' then -9.996
    when location ilike '%nyamba%' then -10.316
    else -6.792 end,
  longitude = case
    when location ilike '%zanzibar%' then 39.199
    when location ilike '%moshi%' or location ilike '%kilimanjaro%' then 37.340
    when location ilike '%bagamoyo%' then 38.904
    when location ilike '%arusha%' then 36.683
    when location ilike '%mafia%' then 39.663
    when location ilike '%lindi%' then 39.716
    when location ilike '%nyamba%' then 39.283
    else 39.208 end
where latitude is null;

update public.tours set
  latitude = case
    when location ilike '%zanzibar%' then -6.165
    when location ilike '%moshi%' or location ilike '%kilimanjaro%' then -3.349
    when location ilike '%bagamoyo%' then -6.443
    when location ilike '%arusha%' then -3.387
    when location ilike '%mafia%' then -7.915
    when location ilike '%lindi%' then -9.996
    when location ilike '%nyamba%' then -10.316
    else -6.792 end,
  longitude = case
    when location ilike '%zanzibar%' then 39.199
    when location ilike '%moshi%' or location ilike '%kilimanjaro%' then 37.340
    when location ilike '%bagamoyo%' then 38.904
    when location ilike '%arusha%' then 36.683
    when location ilike '%mafia%' then 39.663
    when location ilike '%lindi%' then 39.716
    when location ilike '%nyamba%' then 39.283
    else 39.208 end
where latitude is null;
