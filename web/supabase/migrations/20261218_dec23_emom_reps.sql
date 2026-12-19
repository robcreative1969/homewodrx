-- Dec 23 Daily 20 (big-set EMOM): fewer reps on the two hard push-up moves (Rob, Dec 18 2026).
-- 12 pike push-ups and 14 Hindu push-ups, five sets each, was 130 push-ups in 20 minutes.
-- Both go to 8 a set, the new cap for hard bodyweight moves in big-set EMOMs.
update public.daily_wods
set workout_data = jsonb_set(jsonb_set(workout_data,
      '{rows,1,reps}', '"8 reps"'),
      '{rows,3,reps}', '"8 reps"')
where wod_date = '2026-12-23'
  and workout_data->'rows'->1->>'movement' = 'Elevated Pike Push-Ups'
  and workout_data->'rows'->3->>'movement' = 'Hindu Push-Ups';

-- Check: Elevated Pike Push-Ups and Hindu Push-Ups should both say 8 reps.
select r->>'movement' as movement, r->>'reps' as reps
from public.daily_wods, jsonb_array_elements(workout_data->'rows') r
where wod_date = '2026-12-23';
