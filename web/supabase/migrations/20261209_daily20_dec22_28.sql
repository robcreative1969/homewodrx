-- Daily 20s for Dec 22–28 (Rob, Dec 9 2026: "get on it"). Rob pastes this into Supabase himself.
-- Saved as hand-made days so they can't change. Coach fixes: Dec 22 new leg ladder (no lunges the day after
-- curtsy lunges), Dec 23 first big-sets EMOM with push-up sets trimmed, Dec 25 rows instead of pull-aparts,
-- one-sided moves say how they count, Dec 24 shorter cardio rounds, Dec 25 all
-- dumbbells, Dec 26 four leg stations x 4 rounds, Dec 28 is the Double KB Complex (HomeWODRx Original).

insert into daily_wods (wod_date, workout_data, is_manual) values ('2026-12-22', $json${
 "title": "The Daily 20",
 "format": "fortime",
 "formatLabel": "For Time",
 "description": "Do every movement for 30 reps, then 20, then 10, as fast as you can. Distance and calorie work stays the same each round.",
 "scoring": "Your score is your finish time.",
 "rows": [
  {
   "movement": "DB Romanian Deadlift",
   "slug": "db-romanian-deadlift",
   "reps": "30-20-10",
   "tip": "Hinge until hamstrings load, then drive"
  },
  {
   "movement": "DB Front Squat",
   "slug": "dumbbell-front-squat",
   "reps": "30-20-10",
   "tip": "Elbows forward — hips below knees"
  },
  {
   "movement": "Jump Squats",
   "slug": "jump-squats",
   "reps": "30-20-10",
   "tip": "Land soft, absorb through the hips"
  }
 ],
 "rounds": 3,
 "timeCap": 20,
 "difficulty": "advanced",
 "bodyFocus": "lower-body",
 "equipment": [
  "Dumbbells"
 ],
 "isManual": true,
 "lockedFrom": "generator"
}$json$::jsonb, true)
on conflict (wod_date) do update set workout_data = excluded.workout_data, is_manual = true;

insert into daily_wods (wod_date, workout_data, is_manual) values ('2026-12-23', $json${
 "title": "The Daily 20",
 "format": "emom",
 "formatLabel": "EMOM",
 "description": "Every minute on the minute for 20 minutes, one movement a minute. The sets are big on purpose: aim to finish with 15 to 20 seconds to spare, then rest until the next minute.",
 "scoring": "Note whether you finish each minute's set before the next minute starts. If you keep missing, cut the reps.",
 "rows": [
  {
   "movement": "Pull-Ups",
   "slug": "pull-ups",
   "reps": "4 to 10 reps",
   "tip": "Full hang to chin over bar",
   "scale": "Can't get 4? Jumping pull-ups or slow negatives for the rest."
  },
  {
   "movement": "Elevated Pike Push-Ups",
   "slug": "elevated-pike-push-ups",
   "reps": "12 reps",
   "tip": "Hips high, lower head toward floor"
  },
  {
   "movement": "KB Rows",
   "slug": "kb-rows",
   "reps": "16 reps",
   "tip": "Brace core, pull elbow past hip",
   "scale": "8 each arm."
  },
  {
   "movement": "Hindu Push-Ups",
   "slug": "hindu-push-ups",
   "reps": "14 reps",
   "tip": "Swoop low through the arc — fluid motion"
  }
 ],
 "difficulty": "intermediate",
 "bodyFocus": "upper-body",
 "equipment": [
  "Pull-Up Bar",
  "Kettlebell"
 ],
 "isManual": true,
 "lockedFrom": "generator"
}$json$::jsonb, true)
on conflict (wod_date) do update set workout_data = excluded.workout_data, is_manual = true;

insert into daily_wods (wod_date, workout_data, is_manual) values ('2026-12-24', $json${
 "title": "The Daily 20",
 "format": "amrap",
 "formatLabel": "AMRAP",
 "description": "As many rounds as possible in 20 minutes. Pick a pace you can hold from start to finish.",
 "scoring": "Your score is your rounds plus extra reps, for example 8 rounds + 12 reps.",
 "rows": [
  {
   "movement": "Double-Unders",
   "slug": "double-unders",
   "reps": "40",
   "tip": "One big jump, two rope passes"
  },
  {
   "movement": "Burpees",
   "slug": "burpees",
   "reps": "12",
   "tip": "Step out if needed — keep moving"
  },
  {
   "movement": "Mountain Climbers",
   "slug": "mountain-climbers",
   "reps": "20",
   "tip": "Hips level, drive knees in fast",
   "scale": "Each knee counts as one rep, so 20 is 10 per side."
  },
  {
   "movement": "High Knees",
   "slug": "high-knees",
   "reps": "40",
   "tip": "Drive knees to hip height, pump arms",
   "scale": "Each knee counts as one rep."
  }
 ],
 "difficulty": "advanced",
 "bodyFocus": "cardio",
 "equipment": [
  "Jump Rope"
 ],
 "isManual": true,
 "lockedFrom": "generator"
}$json$::jsonb, true)
on conflict (wod_date) do update set workout_data = excluded.workout_data, is_manual = true;

insert into daily_wods (wod_date, workout_data, is_manual) values ('2026-12-25', $json${
 "title": "The Daily 20",
 "format": "fortime",
 "formatLabel": "For Time",
 "description": "Do every movement for 30 reps, then 20, then 10, as fast as you can. Distance and calorie work stays the same each round.",
 "scoring": "Your score is your finish time.",
 "rows": [
  {
   "movement": "DB Deadlift",
   "slug": "db-deadlift",
   "reps": "30-20-10",
   "tip": "Push floor away — DBs stay close to legs"
  },
  {
   "movement": "DB Floor Press",
   "slug": "db-floor-press",
   "reps": "30-20-10",
   "tip": "Upper arms touch floor each rep — press to full extension"
  },
  {
   "movement": "DB Bent-Over Row",
   "slug": "db-bent-over-row",
   "reps": "30-20-10",
   "tip": "90° torso, pull to lower ribs"
  }
 ],
 "rounds": 3,
 "timeCap": 20,
 "difficulty": "advanced",
 "bodyFocus": "full-body",
 "equipment": [
  "Dumbbells"
 ],
 "isManual": true,
 "lockedFrom": "generator"
}$json$::jsonb, true)
on conflict (wod_date) do update set workout_data = excluded.workout_data, is_manual = true;

insert into daily_wods (wod_date, workout_data, is_manual) values ('2026-12-26', $json${
 "title": "The Daily 20",
 "format": "stations",
 "formatLabel": "Stations",
 "description": "1 minute at each station for as many reps as you can, then straight to the next. Rest 1 minute after the last station. 4 rounds.",
 "scoring": "Your score is your total reps across every station and round.",
 "rows": [
  {
   "movement": "Russian KB Swings",
   "slug": "russian-kettlebell-swings",
   "reps": "Max reps",
   "tip": "Snap the hips, bell floats to eye height"
  },
  {
   "movement": "Lateral Lunges",
   "slug": "lateral-lunges",
   "reps": "Max reps",
   "tip": "Sit back into the working hip",
   "scale": "Alternate sides. Each leg counts as one rep."
  },
  {
   "movement": "DB Front Squat",
   "slug": "dumbbell-front-squat",
   "reps": "Max reps",
   "tip": "Elbows forward — hips below knees"
  },
  {
   "movement": "Broad Jumps",
   "slug": "broad-jumps",
   "reps": "Max reps",
   "tip": "Max distance each rep, stick the landing"
  }
 ],
 "rounds": 4,
 "difficulty": "intermediate",
 "bodyFocus": "legs-glutes",
 "equipment": [
  "Kettlebell",
  "Dumbbells"
 ],
 "isManual": true,
 "lockedFrom": "generator",
 "restSeconds": 60,
 "stationSeconds": 60
}$json$::jsonb, true)
on conflict (wod_date) do update set workout_data = excluded.workout_data, is_manual = true;

insert into daily_wods (wod_date, workout_data, is_manual) values ('2026-12-27', $json${
 "title": "The Daily 20",
 "format": "circuit",
 "formatLabel": "Circuit",
 "description": "Do all 5 movements back to back, then rest 60 seconds. 4 rounds.",
 "scoring": "Your score is your total time.",
 "rows": [
  {
   "movement": "Sit-Ups",
   "slug": "sit-ups",
   "reps": "15",
   "tip": "Anchor feet, full range of motion"
  },
  {
   "movement": "KB Windmill",
   "slug": "kb-windmill",
   "reps": "5 each side",
   "tip": "Eye on the bell — push hip out as you hinge"
  },
  {
   "movement": "Plank Hold",
   "slug": "plank-hold",
   "reps": "30s",
   "tip": "Neutral spine, squeeze glutes"
  },
  {
   "movement": "Side Plank",
   "slug": "side-plank",
   "reps": "20s each side",
   "tip": "Hips high — straight line from head to heels (seconds each side)"
  },
  {
   "movement": "Hanging Knee Raises",
   "slug": "hanging-knee-raises",
   "reps": "8",
   "tip": "Control the descent, no swinging"
  }
 ],
 "rounds": 4,
 "difficulty": "beginner",
 "bodyFocus": "core",
 "equipment": [
  "Kettlebell",
  "Pull-Up Bar"
 ],
 "isManual": true,
 "lockedFrom": "generator",
 "restSeconds": 60
}$json$::jsonb, true)
on conflict (wod_date) do update set workout_data = excluded.workout_data, is_manual = true;

insert into daily_wods (wod_date, workout_data, is_manual) values ('2026-12-28', $json${
 "title": "The Daily 20",
 "format": "amrap",
 "formatLabel": "AMRAP",
 "description": "The Double KB Complex, a HomeWODRx original. As many rounds as possible in 20 minutes: 2 cleans, 1 press, 3 front squats, all with two kettlebells, without setting them down. Rx: 2 × 24 kg (53 lb), or 2 × 16 kg (35 lb).",
 "scoring": "Your score is your rounds plus extra reps, for example 14 rounds + 3 reps.",
 "rows": [
  {
   "movement": "KB Clean",
   "slug": "kb-clean",
   "reps": "2",
   "tip": "Hip drive, tight arc — land smooth in the rack",
   "scale": "Only one kettlebell? Do the whole round single-arm, then switch arms each round."
  },
  {
   "movement": "KB Overhead Press",
   "slug": "kb-overhead-press",
   "reps": "1",
   "tip": "Rack to lockout — no torso lean"
  },
  {
   "movement": "KB Double Front Squat",
   "slug": "kb-double-front-squat",
   "reps": "3",
   "tip": "Bells tight, chest tall, sit down."
  }
 ],
 "difficulty": "intermediate",
 "bodyFocus": "full-body",
 "equipment": [
  "Kettlebell"
 ],
 "isManual": true,
 "lockedFrom": "generator"
}$json$::jsonb, true)
on conflict (wod_date) do update set workout_data = excluded.workout_data, is_manual = true;

select wod_date, workout_data->>'formatLabel' as format, jsonb_array_length(workout_data->'rows') as moves from daily_wods where wod_date between '2026-12-22' and '2026-12-28' order by wod_date;
