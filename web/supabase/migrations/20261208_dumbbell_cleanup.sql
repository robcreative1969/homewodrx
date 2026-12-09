-- Dumbbell clean-up (Rob, Dec 8 2026). Rob pastes this into the Supabase SQL editor himself.
-- 1. Four movements were in the library twice. The DB version stays (the Daily 20 uses it and
--    it has reps, common mistakes and scaling); the "Dumbbell" copy is deleted. Their old
--    addresses forward to the DB pages (next.config.ts). The copies' "use in warm-ups" mark
--    moves to the DB version.
-- 2. The other eight "Dumbbell …" names become "DB …", like the other 28 dumbbell movements.
-- 3. Saved Daily 20s show the new names.
-- Safe to run twice.

-- 1a. Keep the warm-up mark.
update movements set warmup_eligible = true, updated_at = now()
where slug in ('db-goblet-squat', 'db-romanian-deadlift') and warmup_eligible is distinct from true;

-- 1b. Delete the four copies (only if the DB version is there).
delete from movements d
where d.slug in ('dumbbell-goblet-squat', 'dumbbell-push-press', 'dumbbell-romanian-deadlift', 'dumbbell-thruster')
  and exists (
    select 1 from movements k
    where k.slug = case d.slug
      when 'dumbbell-goblet-squat' then 'db-goblet-squat'
      when 'dumbbell-push-press' then 'db-push-press'
      when 'dumbbell-romanian-deadlift' then 'db-romanian-deadlift'
      when 'dumbbell-thruster' then 'db-thrusters'
    end
  );

-- 2. DB names (addresses stay the same).
update movements set name = 'DB ' || substr(name, length('Dumbbell ') + 1), updated_at = now()
where equipment_category = 'dumbbells' and name like 'Dumbbell %';

-- 3. Saved Daily 20s.
update daily_wods
set workout_data = regexp_replace(workout_data::text, '"movement": "Dumbbell ', '"movement": "DB ', 'g')::jsonb
where workout_data::text like '%"movement": "Dumbbell %';

-- Check: no "Dumbbell …" names or copies left (both should be empty), then the DB movements.
select slug, name from movements where name like 'Dumbbell %' or slug in ('dumbbell-goblet-squat', 'dumbbell-push-press', 'dumbbell-romanian-deadlift', 'dumbbell-thruster');
select wod_date from daily_wods where workout_data::text like '%"movement": "Dumbbell %';
select name, slug, warmup_eligible from movements where name like 'DB %' order by name;
