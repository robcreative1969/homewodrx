-- Hill Sprints (Rob, Dec 2 2026): short uphill sprints for leg days, used by the WOD Builder
-- when Running Space is ticked. A timed sprint (15s / 20s / 30s by level) with the walk back
-- down as the rest. Rob pastes this into the Supabase SQL editor himself. A row whose slug
-- already exists is skipped, so running it twice is harmless. No demo video yet.

insert into movements (name, slug, category, equipment_category, tags, muscles, description, tips, scaling_options, common_faults, youtube_url, equipment, daily_wod_eligible, timed, beginner_reps, intermediate_reps, advanced_reps, wod_tip, muscle_groups, warmup_eligible, movement_pattern, tabata_suitable, machine_id, body_area, muscle_main, muscle_secondary, conditioning)
select r.name, r.slug, r.category, r.equipment_category, r.tags, r.muscles, r.description, r.tips, r.scaling_options, r.common_faults, r.youtube_url, r.equipment, r.daily_wod_eligible, r.timed, r.beginner_reps, r.intermediate_reps, r.advanced_reps, r.wod_tip, r.muscle_groups, r.warmup_eligible, r.movement_pattern, r.tabata_suitable, r.machine_id, r.body_area, r.muscle_main, r.muscle_secondary, r.conditioning
from json_populate_recordset(null::movements, $json$
[
  {
    "name": "Hill Sprints",
    "slug": "hill-sprints",
    "category": "cardio",
    "equipment_category": "running",
    "tags": ["cardio", "lower"],
    "muscles": "Glutes, hamstrings, quads, calves, cardiovascular system",
    "description": "Hill sprints are short, hard runs up a slope, with an easy walk back down as your rest. The hill makes every stride a push from the glutes and hamstrings, so they build leg power and conditioning together, and the slope keeps your speed lower, which is easier on the hamstrings than a flat-out sprint.",
    "tips": [
      "Pick a moderate hill you can sprint up for 15 to 30 seconds without slowing to a jog.",
      "Lean slightly forward from the ankles and drive your knees up.",
      "Push the ground behind you and pump your arms hard.",
      "Walk back down slowly. The walk is your rest, so take all of it.",
      "Stop the set when your form breaks down, not when you're out of breath."
    ],
    "scaling_options": "[{\"level\":\"beginner\",\"movement\":\"Hill strides\",\"notes\":\"Run up at about 70% effort, smooth and relaxed, and walk back down.\"},{\"level\":\"scaled\",\"movement\":\"Stair or driveway sprints\",\"notes\":\"No hill? Sprint up stadium stairs or a steep driveway, or do flat sprints of the same time.\"},{\"level\":\"rx\",\"movement\":\"Hill Sprints\",\"notes\":\"Near-max effort up a moderate hill for the full time, every rep at the same pace.\"}]",
    "common_faults": "[{\"mistake\":\"Hill too steep\",\"fix\":\"If you're bent over and taking tiny steps, find a gentler slope. You should still be sprinting.\"},{\"mistake\":\"Running back down\",\"fix\":\"Walk down. Running downhill tired is hard on the knees and cuts your rest short.\"},{\"mistake\":\"Leaning from the waist\",\"fix\":\"Keep your chest up and lean from the ankles, so your hips stay under you.\"},{\"mistake\":\"Going all out on the first rep\",\"fix\":\"Pick a pace you can repeat. The last sprint should look like the first.\"}]",
    "youtube_url": null,
    "equipment": ["hill"],
    "daily_wod_eligible": true,
    "timed": false,
    "beginner_reps": ["15s"],
    "intermediate_reps": ["20s"],
    "advanced_reps": ["30s"],
    "wod_tip": "Drive the knees uphill, walk back down as your rest",
    "muscle_groups": ["hips", "hamstrings", "calves"],
    "warmup_eligible": false,
    "movement_pattern": "monostructural",
    "tabata_suitable": false,
    "machine_id": null,
    "body_area": "cardio",
    "muscle_main": ["glutes", "hamstrings", "quads"],
    "muscle_secondary": ["calves"],
    "conditioning": true
  }
]
$json$::json) as r
where not exists (select 1 from movements m where m.slug = r.slug);
