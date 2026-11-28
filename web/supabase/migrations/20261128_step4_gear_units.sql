-- Free accounts, step 4: your gear and units.
-- DRAFT for Rob to review. Run it once in Supabase > SQL Editor. Safe to re-run.
--
-- What it does
--   1. Adds three columns to profiles:
--        equipment      the gear someone has, using the WOD Builder's codes
--                       (pullupbar, kettlebell, dumbbells ...). Empty until they save.
--        weight_unit    'lb' or 'kg'  (starts as lb)
--        distance_unit  'mi' or 'km'  (starts as mi)
--      Each only accepts those values, and equipment is capped at 20 items.
--   2. Carries over what people already set on the old site: old gear names are
--      mapped to the builder's (kettlebells -> kettlebell, pull_up_bar -> pullupbar ...),
--      and anyone who chose "metric" starts on kg and km. Old gear with no builder
--      match (squat rack, bench, ski erg ...) is left out. The old columns are untouched.
--   3. Makes sure people can only change their own profile row. Any older update
--      rule on profiles is replaced with one that checks the row is yours both
--      before and after the change.
--
-- Who can read it: the same as the rest of profiles today. You can read your own row,
-- admins can read all rows, and logged-out visitors read nothing.

begin;

-- 1. New columns --------------------------------------------------------------------
alter table public.profiles add column if not exists equipment text[];
alter table public.profiles add column if not exists weight_unit text not null default 'lb';
alter table public.profiles add column if not exists distance_unit text not null default 'mi';

alter table public.profiles drop constraint if exists profile_equipment_valid;
alter table public.profiles add constraint profile_equipment_valid check (
  equipment is null or (
    cardinality(equipment) <= 20 and
    equipment <@ array['pullupbar','kettlebell','dumbbells','barbell','resistancebands','jumprope',
                       'box','medicineball','rings','slamball','running','rower','airbike']::text[]
  )
);
alter table public.profiles drop constraint if exists profile_weight_unit_valid;
alter table public.profiles add constraint profile_weight_unit_valid check (weight_unit in ('lb', 'kg'));
alter table public.profiles drop constraint if exists profile_distance_unit_valid;
alter table public.profiles add constraint profile_distance_unit_valid check (distance_unit in ('mi', 'km'));

-- 2. Carry over old-site settings (only where nothing new has been saved yet) -------
update public.profiles p
set equipment = coalesce((
  select array_agg(distinct m.code order by m.code)
  from jsonb_array_elements_text(p.equipment_available) as o(val)  -- the old column is a JSON list
  join (values
    ('pull_up_bar', 'pullupbar'), ('kettlebells', 'kettlebell'), ('dumbbells', 'dumbbells'),
    ('barbell', 'barbell'), ('resistance_bands', 'resistancebands'), ('jump_rope', 'jumprope'),
    ('plyo_box', 'box'), ('med_ball', 'medicineball'), ('wall_ball', 'medicineball'),
    ('rings', 'rings'), ('slam_ball', 'slamball'), ('rower', 'rower'), ('bike', 'airbike')
  ) as m(old_code, code) on m.old_code = o.val
), '{}')
where p.equipment is null
  and (case when jsonb_typeof(p.equipment_available) = 'array' then jsonb_array_length(p.equipment_available) else 0 end) > 0;

update public.profiles
set weight_unit = 'kg', distance_unit = 'km'
where preferred_units::text in ('metric', '"metric"') and  -- works whether the old column is text or JSON
  weight_unit = 'lb' and distance_unit = 'mi';

-- 3. Own-row-only updates -----------------------------------------------------------
alter table public.profiles enable row level security;
do $$
declare p record;
begin
  for p in select policyname from pg_policies
           where schemaname = 'public' and tablename = 'profiles' and cmd = 'UPDATE' loop
    execute format('drop policy %I on public.profiles', p.policyname);
  end loop;
end $$;
create policy "Update own profile" on public.profiles
  for update to authenticated
  using (auth.uid() = id) with check (auth.uid() = id);

commit;

-- Check: the rules on profiles after this runs. Expect your own-row read,
-- "Admins can read all profiles", "Update own profile", and the insert rule.
select policyname, cmd, roles, qual, with_check
from pg_policies where schemaname = 'public' and tablename = 'profiles'
order by cmd, policyname;
