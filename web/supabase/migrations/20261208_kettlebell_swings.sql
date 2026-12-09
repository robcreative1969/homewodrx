-- Kettlebell clean-up (Rob, Dec 8 2026). Rob pastes this into the Supabase SQL editor himself.
-- 1. Two swings: "Kettlebell Swings" becomes "American KB Swings" (overhead, the CrossFit
--    standard, which named workouts mean). A new "Russian KB Swings" (to eye level) joins
--    the movement library and the Daily 20.
-- 2. Swings and the KB sumo deadlift high pull are full body, not lower body.
-- 3. The three "Kettlebell …" names become "KB …", like the other 29 kettlebell movements.
-- 4. Saved Daily 20s (through Dec 21) show the new names.
-- Safe to run twice. Past Daily 20s are saved, so none of them change; the new swing can
-- show up in generated days from Dec 22 on.

-- 1a. The new Russian swing (copied from the American swing, then its own words).
insert into movements (name, slug, category, equipment_category, tags, muscles, description, tips, scaling_options, common_faults, youtube_url, equipment, daily_wod_eligible, timed, beginner_reps, intermediate_reps, advanced_reps, wod_tip, muscle_groups, warmup_eligible, movement_pattern, tabata_suitable, machine_id, body_area, muscle_main, muscle_secondary, conditioning)
select r.name, r.slug, r.category, r.equipment_category, r.tags, r.muscles, r.description, r.tips, r.scaling_options, r.common_faults, r.youtube_url, r.equipment, r.daily_wod_eligible, r.timed, r.beginner_reps, r.intermediate_reps, r.advanced_reps, r.wod_tip, r.muscle_groups, r.warmup_eligible, r.movement_pattern, r.tabata_suitable, r.machine_id, r.body_area, r.muscle_main, r.muscle_secondary, r.conditioning
from json_populate_recordset(null::movements, $json$
[
  {
    "name": "Russian KB Swings",
    "slug": "russian-kettlebell-swings",
    "category": "kettlebell",
    "equipment_category": "kettlebell",
    "tags": ["full", "lower", "cardio"],
    "muscles": "Glutes, hamstrings, lower back, core, grip",
    "description": "The Russian kettlebell swing is a two-handed swing that stops at chest to eye height. A hard hip snap sends the bell forward, and it floats for a moment before you guide it back between your legs. It stays a pure hip hinge, so you can swing a heavier bell than overhead, and it needs no ceiling room.",
    "tips": [
      "Hinge at the hips with a flat back: hips go back, not down.",
      "Hike the bell back high between your thighs, then snap your hips forward.",
      "Stand tall at the top: glutes squeezed, ribs down, arms straight and relaxed.",
      "The bell floats at chest to eye height. Your hips send it there, not your arms.",
      "Let it fall back and hinge as your forearms meet your thighs."
    ],
    "scaling_options": "[{\"level\":\"beginner\",\"movement\":\"KB deadlift\",\"notes\":\"Learn the hinge first: lift the bell from between your feet with a flat back.\"},{\"level\":\"scaled\",\"movement\":\"Russian KB swings, lighter bell\",\"notes\":\"Same swing with a bell you can control for every rep.\"},{\"level\":\"rx\",\"movement\":\"Russian KB swings\",\"notes\":\"A heavy bell to chest or eye height, every rep a strong hip snap.\"}]",
    "common_faults": "[{\"mistake\":\"Squatting the swing\",\"fix\":\"Keep the shins nearly vertical and push the hips back, like a deadlift.\"},{\"mistake\":\"Lifting with the arms\",\"fix\":\"Arms stay long and loose; the hips do the work.\"},{\"mistake\":\"Leaning back at the top\",\"fix\":\"Finish standing straight, glutes and abs tight, like a standing plank.\"},{\"mistake\":\"Bell too low between the legs\",\"fix\":\"Hike it back toward your hips, wrists near the top of your thighs.\"}]",
    "youtube_url": null,
    "equipment": ["kettlebell"],
    "daily_wod_eligible": true,
    "timed": false,
    "beginner_reps": [10, 15],
    "intermediate_reps": [15, 20],
    "advanced_reps": [20, 30],
    "wod_tip": "Snap the hips, bell floats to eye height",
    "muscle_groups": ["hips", "hamstrings", "back", "core", "glutes"],
    "warmup_eligible": false,
    "movement_pattern": "hinge",
    "tabata_suitable": true,
    "machine_id": null,
    "body_area": "full",
    "muscle_main": ["glutes", "hamstrings", "lower-back"],
    "muscle_secondary": ["core", "forearms"],
    "conditioning": false
  }
]
$json$::json) as r
where not exists (select 1 from movements m where m.slug = r.slug);

-- 1b. The existing swing is the American one.
update movements
set name = 'American KB Swings',
    description = 'The American kettlebell swing is a two-handed swing that finishes overhead, with the bell straight above your shoulders and your arms locked out. It is the CrossFit standard, so a named workout that says kettlebell swings means this one. The hip snap does the work; the arms only guide the bell the last part of the way. New to swings, or short on ceiling room? Do Russian swings to eye level instead.',
    wod_tip = 'Hip hinge, not a squat. Snap the hips, finish overhead',
    scaling_options = '[{"level":"beginner","movement":"KB deadlift","notes":"Groove the hip hinge with a light bell before swinging."},{"level":"scaled","movement":"Russian KB swings (to eye level)","notes":"Same hip snap, stopping at chest to eye height. Use this for a low ceiling too."},{"level":"rx","movement":"American KB swings","notes":"Full overhead finish: bell straight above the shoulders, arms locked, ears visible."}]',
    updated_at = now()
where slug = 'kettlebell-swings';

-- 2. Full body.
update movements set body_area = 'full', updated_at = now()
where slug in ('kettlebell-swings', 'russian-kettlebell-swings', 'kb-single-arm-swing', 'kb-sumo-deadlift-high-pull')
  and body_area is distinct from 'full';

-- 3. KB names.
update movements set name = 'KB Front-Rack Carry', updated_at = now() where slug = 'kettlebell-front-rack-carry';
update movements set name = 'KB Front-Rack Walking Lunges', updated_at = now() where slug = 'kettlebell-front-rack-walking-lunges';
update movements set name = 'KB Overhead Carry', updated_at = now() where slug = 'kettlebell-overhead-carry';

-- 4. Saved Daily 20s use the new names.
update daily_wods
set workout_data = replace(replace(replace(replace(workout_data::text,
      '"Kettlebell Swings"', '"American KB Swings"'),
      '"Kettlebell Front-Rack Carry"', '"KB Front-Rack Carry"'),
      '"Kettlebell Front-Rack Walking Lunges"', '"KB Front-Rack Walking Lunges"'),
      '"Kettlebell Overhead Carry"', '"KB Overhead Carry"')::jsonb
where workout_data::text ~ '"Kettlebell (Swings|Front-Rack Carry|Front-Rack Walking Lunges|Overhead Carry)"';

-- Check: the four kettlebell rows, then any saved day still using an old name (should be none).
select slug, name, body_area, daily_wod_eligible from movements
where slug in ('kettlebell-swings', 'russian-kettlebell-swings', 'kb-single-arm-swing', 'kb-sumo-deadlift-high-pull',
               'kettlebell-front-rack-carry', 'kettlebell-front-rack-walking-lunges', 'kettlebell-overhead-carry')
order by name;
select wod_date from daily_wods where workout_data::text ~ '"Kettlebell (Swings|Front-Rack Carry|Front-Rack Walking Lunges|Overhead Carry)"';
