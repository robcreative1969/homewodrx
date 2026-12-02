-- Treadmill Sprint Intervals (Rob, Dec 2 2026): a timed treadmill interval for the WOD Builder's
-- new Treadmill choice, shaped like Air Bike Intervals (30s / 45s / 60s of work by level).
-- Rob pastes this into the Supabase SQL editor himself. A row whose slug already exists is
-- skipped, so running it twice is harmless. No demo video yet: youtube_url stays empty and the
-- movement page shows the text only until one is added in the admin.

insert into movements (name, slug, category, equipment_category, tags, muscles, description, tips, scaling_options, common_faults, youtube_url, equipment, daily_wod_eligible, timed, beginner_reps, intermediate_reps, advanced_reps, wod_tip, muscle_groups, warmup_eligible, movement_pattern, tabata_suitable, machine_id, body_area, muscle_main, muscle_secondary, conditioning)
select r.name, r.slug, r.category, r.equipment_category, r.tags, r.muscles, r.description, r.tips, r.scaling_options, r.common_faults, r.youtube_url, r.equipment, r.daily_wod_eligible, r.timed, r.beginner_reps, r.intermediate_reps, r.advanced_reps, r.wod_tip, r.muscle_groups, r.warmup_eligible, r.movement_pattern, r.tabata_suitable, r.machine_id, r.body_area, r.muscle_main, r.muscle_secondary, r.conditioning
from json_populate_recordset(null::movements, $json$
[
  {
    "name": "Treadmill Sprint Intervals",
    "slug": "treadmill-sprint-intervals",
    "category": "cardio",
    "equipment_category": "treadmill",
    "tags": ["cardio", "full"],
    "muscles": "Quads, hamstrings, glutes, calves, cardiovascular system",
    "description": "Treadmill sprint intervals are short, hard runs on a treadmill. You raise the speed for the work interval, then drop to a walk to recover before the next one. They build speed and conditioning without needing a track or good weather, and you control the pace with the buttons instead of guessing.",
    "tips": [
      "Clip on the safety key before you start.",
      "Change the speed with the buttons. Never jump on or off a moving belt.",
      "Give the belt a few seconds to reach sprint speed, and start your timer once it's there.",
      "For a hill sprint feel, set an incline of 4–6% or more and lower the speed a little.",
      "Run tall, with a quick, light stride under your hips. Don't hold the handrails.",
      "Drop to an easy walk between intervals instead of stopping the belt."
    ],
    "scaling_options": "[{\"level\":\"beginner\",\"movement\":\"Treadmill intervals at a fast jog\",\"notes\":\"Work at a pace you could hold for a few minutes, with a walk between intervals.\"},{\"level\":\"scaled\",\"movement\":\"Treadmill intervals with a slight incline\",\"notes\":\"Set a 2-4% incline and lower the speed; the hill keeps the effort high with less pounding.\"},{\"level\":\"rx\",\"movement\":\"Treadmill Sprint Intervals\",\"notes\":\"A hard pace you can hold for the whole interval, the same speed every round.\"}]",
    "common_faults": "[{\"mistake\":\"Jumping onto a moving belt\",\"fix\":\"Raise and lower the speed with the buttons while you run or walk. Straddling the belt and jumping on is how people fall.\"},{\"mistake\":\"Holding the handrails\",\"fix\":\"Let go and drive your arms. Holding on takes work out of your legs and throws off your stride.\"},{\"mistake\":\"Starting too fast\",\"fix\":\"Pick a speed you can repeat every round. If you have to slow down after the first two, start slower.\"},{\"mistake\":\"Overstriding\",\"fix\":\"Keep your feet landing under your hips with quick steps, not out in front of you.\"}]",
    "youtube_url": null,
    "equipment": ["treadmill"],
    "daily_wod_eligible": true,
    "timed": false,
    "beginner_reps": ["30s"],
    "intermediate_reps": ["45s"],
    "advanced_reps": ["60s"],
    "wod_tip": "Raise the speed for the work, walk to recover. Never jump on a moving belt",
    "muscle_groups": ["hips", "hamstrings", "calves"],
    "warmup_eligible": false,
    "movement_pattern": "monostructural",
    "tabata_suitable": true,
    "machine_id": null,
    "body_area": "cardio",
    "muscle_main": ["quads", "hamstrings", "glutes"],
    "muscle_secondary": ["calves"],
    "conditioning": true
  }
]
$json$::json) as r
where not exists (select 1 from movements m where m.slug = r.slug);
