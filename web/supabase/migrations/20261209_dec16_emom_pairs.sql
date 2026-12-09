-- Dec 16 Daily 20 (saved EMOM) in the new two-movements-a-minute style (Rob, Dec 9 2026).
-- Odd minutes: dips + KB rows. Even minutes: Arnold press + negative pull-ups. Reps cut to
-- about three quarters so each pair takes 40-45 seconds. Rob pastes this into Supabase himself.
update daily_wods
set workout_data = workout_data
  || jsonb_build_object(
    'description', 'Every minute on the minute for 20 minutes. Odd minutes: do the first two movements back to back. Even minutes: the other two. Rest for whatever is left of the minute.',
    'scoring', 'Note whether you finish both movements before the next minute starts. If you keep missing, cut the reps.',
    'rows', $json$[
      {"movement": "Tricep Dips", "slug": "tricep-dips", "reps": "9 reps", "tip": "Use chair — straight legs = harder", "minute": 1},
      {"movement": "KB Rows", "slug": "kb-rows", "reps": "8 reps", "tip": "Brace core, pull elbow past hip", "minute": 1},
      {"movement": "DB Arnold Press", "slug": "db-arnold-press", "reps": "9 reps", "tip": "Rotate palms out as you press — rotate back as you lower", "minute": 2},
      {"movement": "Negative Pull-Ups", "slug": "negative-pull-ups", "reps": "5 reps", "tip": "Lower as slowly as possible — full arm extension at bottom", "minute": 2}
    ]$json$::jsonb)
where wod_date = '2026-12-16';

select wod_date, jsonb_array_length(workout_data->'rows') as moves, workout_data->'rows'->0->>'minute' as first_minute from daily_wods where wod_date = '2026-12-16';
