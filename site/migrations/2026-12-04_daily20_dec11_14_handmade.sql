-- Hand-made Daily 20s for Dec 11-14 (coach read, Dec 4 2026):
--  Dec 11: 60 inchworms "for time" is slow warm-up work and left the day with no upper body -> push-ups.
--  Dec 12: repeated Tuesday's curtsy lunges + jump squats and opened with donkey kicks (activation move) as a max-reps station.
--  Dec 13: KB windmill is a technical shoulder move for a beginner core day -> dead bugs.
--  Dec 14: was nearly a copy of Dec 7 (lunges, KB press, burpees) -> hinge, thruster, push-ups, sit-ups.
-- Safe to run twice (upsert on the date).
insert into daily_wods (wod_date, is_manual, workout_data) values
('2026-12-11', true, '{
  "title": "30-20-10 For Time", "format": "fortime", "formatLabel": "For Time", "isManual": true, "minutes": 20, "duration": 20, "timeCap": 20, "rounds": 3, "ladder": [30,20,10],
  "difficulty": "advanced", "bodyFocus": "full-body",
  "description": "Do every movement for 30 reps, then 20, then 10, as fast as you can.",
  "scoring": "Your score is your finish time.",
  "equipment": ["box"],
  "rows": [
    {"movement": "Box Step Overs", "slug": "box-step-overs", "reps": "30-20-10", "tip": "Stand tall at the top — step down with control"},
    {"movement": "Push-Ups", "slug": "push-ups", "reps": "30-20-10", "tip": "Rigid plank, chest to floor. Break into small sets early"},
    {"movement": "V-Ups", "slug": "v-ups", "reps": "30-20-10", "tip": "Meet hands to feet at the top"}
  ]}'::jsonb),
('2026-12-12', true, '{
  "title": "6-Round Stations", "format": "stations", "formatLabel": "Stations", "isManual": true, "minutes": 20, "duration": 20, "rounds": 6, "stationSeconds": 30, "restSeconds": 60,
  "difficulty": "intermediate", "bodyFocus": "legs-glutes",
  "description": "30 seconds at each station for as many reps as you can, then straight to the next. Rest 1 minute after the last station. 6 rounds.",
  "scoring": "Your score is your total reps across every station and round.",
  "equipment": ["kettlebell", "box"],
  "rows": [
    {"movement": "Glute Bridges", "slug": "glute-bridges", "reps": "Max reps", "tip": "Drive hips high, squeeze at top"},
    {"movement": "Lateral Lunges", "slug": "lateral-lunges", "reps": "Max reps", "tip": "Alternate sides. Sit back into the working hip"},
    {"movement": "KB Deadlift", "slug": "kb-deadlift", "reps": "Max reps", "tip": "Neutral spine — push the floor away"},
    {"movement": "Step-Ups", "slug": "step-ups", "reps": "Max reps", "tip": "Alternate legs. Drive through the heel on top of the box"},
    {"movement": "Air Squats", "slug": "air-squats", "reps": "Max reps", "tip": "Heels down, knees track toes"}
  ]}'::jsonb),
('2026-12-13', true, '{
  "title": "4-Round Circuit", "format": "circuit", "formatLabel": "Circuit", "isManual": true, "minutes": 20, "duration": 20, "rounds": 4,
  "difficulty": "beginner", "bodyFocus": "core",
  "description": "Do all 5 movements back to back, then rest 60 seconds. 4 rounds.",
  "scoring": "Your score is your total time.",
  "equipment": ["pullupbar"],
  "rows": [
    {"movement": "Dead Bug", "slug": "dead-bug", "reps": "10", "tip": "Low back pressed down. Opposite arm and leg, slowly, 5 each side"},
    {"movement": "Superman Hold", "slug": "superman-hold", "reps": "20s", "tip": "Squeeze glutes and upper back at top"},
    {"movement": "Toe Touches", "slug": "toe-touches", "reps": "12", "tip": "Legs vertical — crunch up to reach feet"},
    {"movement": "Hanging Knee Raises", "slug": "hanging-knee-raises", "reps": "8", "tip": "Control the descent, no swinging"},
    {"movement": "Plank Hold", "slug": "plank-hold", "reps": "30s", "tip": "Neutral spine, squeeze glutes"}
  ]}'::jsonb),
('2026-12-14', true, '{
  "title": "20-Minute AMRAP", "format": "amrap", "formatLabel": "AMRAP", "isManual": true, "minutes": 20, "duration": 20,
  "difficulty": "intermediate", "bodyFocus": "full-body",
  "description": "As many rounds as possible in 20 minutes. Pick a pace you can hold from start to finish.",
  "scoring": "Your score is your rounds plus extra reps, for example 8 rounds + 12 reps.",
  "equipment": ["dumbbells", "kettlebell"],
  "rows": [
    {"movement": "DB Deadlift", "slug": "db-deadlift", "reps": "10", "tip": "Push floor away — DBs stay close to legs"},
    {"movement": "KB Thruster", "slug": "kb-thruster", "reps": "8", "tip": "Squat drives the press — one fluid motion"},
    {"movement": "Push-Ups", "slug": "push-ups", "reps": "12", "tip": "Rigid plank, chest to floor"},
    {"movement": "Sit-Ups", "slug": "sit-ups", "reps": "20", "tip": "Anchor feet, full range of motion"}
  ]}'::jsonb)
on conflict (wod_date) do update set workout_data = excluded.workout_data, is_manual = true;

select wod_date, workout_data->>'format' as format, jsonb_array_length(workout_data->'rows') as moves
from daily_wods where wod_date between '2026-12-11' and '2026-12-14' order by wod_date;
