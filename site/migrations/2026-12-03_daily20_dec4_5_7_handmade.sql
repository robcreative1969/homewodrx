-- Hand-made Daily 20s for Dec 4, 5 and 7 (Rob, Dec 3 2026): the generated ones repeated
-- swings, jump rope and banded deadlifts day after day, and Dec 5 was five hinge moves.
-- Each row replaces that day's generated workout on the site and in the morning email.
-- Safe to run twice (upsert on the date).
insert into daily_wods (wod_date, is_manual, workout_data) values
('2026-12-04', true, '{
  "title": "The Daily 20", "format": "fortime", "isManual": true, "duration": 20, "timeCap": 20, "rounds": 3,
  "difficulty": "advanced", "bodyFocus": "full-body",
  "description": "Do every movement for 30 reps, then 20, then 10, as fast as you can.",
  "scoring": "Your score is your finish time.",
  "equipment": ["Bodyweight"],
  "rows": [
    {"movement": "Burpees", "slug": "burpees", "reps": "30-20-10", "tip": "Step out if needed — keep moving"},
    {"movement": "Lateral Lunges", "slug": "lateral-lunges", "reps": "30-20-10", "tip": "Alternate sides, count both legs. Sit back into the working hip"},
    {"movement": "Hollow Rocks", "slug": "hollow-rocks", "reps": "30-20-10", "tip": "Lower back stays curved — rock with control"}
  ]}'::jsonb),
('2026-12-05', true, '{
  "title": "The Daily 20", "format": "circuit", "isManual": true, "duration": 20, "rounds": 4,
  "difficulty": "intermediate", "bodyFocus": "legs-glutes",
  "description": "Do all 4 movements back to back, then rest 60 seconds. 4 rounds.",
  "scoring": "Your score is your total time.",
  "equipment": ["Dumbbells"],
  "rows": [
    {"movement": "DB Goblet Squat", "slug": "db-goblet-squat", "reps": "15", "tip": "Elbows inside knees at the bottom"},
    {"movement": "DB Romanian Deadlift", "slug": "db-romanian-deadlift", "reps": "12", "tip": "Hinge until hamstrings load, then drive"},
    {"movement": "Broad Jumps", "slug": "broad-jumps", "reps": "8", "tip": "Max distance each rep, stick the landing"},
    {"movement": "Single-Leg Glute Bridge", "slug": "single-leg-glute-bridge", "reps": "12 each side", "tip": "Drive through heel, keep hips level"}
  ]}'::jsonb),
('2026-12-07', true, '{
  "title": "The Daily 20", "format": "amrap", "isManual": true, "duration": 20,
  "difficulty": "intermediate", "bodyFocus": "full-body",
  "description": "As many rounds as possible in 20 minutes. Pick a pace you can hold from start to finish.",
  "scoring": "Your score is your rounds plus extra reps, for example 8 rounds + 12 reps.",
  "equipment": ["Pull-Up Bar", "Kettlebell"],
  "rows": [
    {"movement": "Reverse Lunges", "slug": "reverse-lunges", "reps": "16", "tip": "Alternate legs, 8 each side. Back knee kisses the floor"},
    {"movement": "Pull-Ups", "slug": "pull-ups", "reps": "4", "tip": "Full hang to chin over bar"},
    {"movement": "KB Push Press", "slug": "kb-push-press", "reps": "12", "tip": "Dip and drive — legs assist the press"},
    {"movement": "Burpees", "slug": "burpees", "reps": "10", "tip": "Step out if needed — keep moving"}
  ]}'::jsonb)
on conflict (wod_date) do update set workout_data = excluded.workout_data, is_manual = true;

select wod_date, workout_data->>'format' as format, jsonb_array_length(workout_data->'rows') as moves
from daily_wods where wod_date in ('2026-12-04','2026-12-05','2026-12-07') order by wod_date;
