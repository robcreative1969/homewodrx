-- Daily 20 tips: say plainly how one-leg reps count (Rob, Dec 4: "count both legs" was unclear).
-- Each leg = one rep. Dec 4 lateral lunges; Dec 12 lateral lunges and step-ups.
create or replace function pg_temp.set_tip(d date, s text, t text) returns void language sql as $$
  update daily_wods
     set workout_data = jsonb_set(workout_data, '{rows}', (
           select jsonb_agg(case when r->>'slug' = s then jsonb_set(r, '{tip}', to_jsonb(t)) else r end order by o)
             from jsonb_array_elements(workout_data->'rows') with ordinality x(r, o)))
   where wod_date = d;
$$;
select pg_temp.set_tip('2026-12-04', 'lateral-lunges', 'Alternate sides. Each leg counts as one rep, so 30 is 15 per side. Sit back into the working hip');
select pg_temp.set_tip('2026-12-12', 'lateral-lunges', 'Alternate sides. Each leg counts as one rep. Sit back into the working hip');
select pg_temp.set_tip('2026-12-12', 'step-ups', 'Alternate legs. Each step up counts as one rep. Drive through the heel on top of the box');
-- Check: three rows, new wording.
select wod_date, r->>'movement' as movement, r->>'tip' as tip
  from daily_wods, jsonb_array_elements(workout_data->'rows') r
 where wod_date in ('2026-12-04', '2026-12-12') and r->>'slug' in ('lateral-lunges', 'step-ups');
