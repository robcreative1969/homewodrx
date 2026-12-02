-- Three bodyweight pulling moves for no-equipment workouts (Rob, Dec 2 2026):
-- Table Rows, Doorframe Rows and Prone Y-T Raises. Rob pastes this into the Supabase SQL
-- editor himself, AFTER the code from the bodyweight-pulls branch is live on main.
--
-- Source of truth: web/scripts/new-movements-2026-12-02.json (the tests read the same file).
-- json_populate_recordset turns each JSON field into the column's own type, so the
-- arrays and reps land in the same shape as the existing rows. Rows whose slug already
-- exists are skipped, so running it twice is harmless.

insert into movements (name, slug, category, equipment_category, tags, muscles, description, tips, scaling_options, common_faults, youtube_url, equipment, daily_wod_eligible, timed, beginner_reps, intermediate_reps, advanced_reps, wod_tip, muscle_groups, warmup_eligible, movement_pattern, tabata_suitable, machine_id, body_area, muscle_main, muscle_secondary, conditioning)
select r.name, r.slug, r.category, r.equipment_category, r.tags, r.muscles, r.description, r.tips, r.scaling_options, r.common_faults, r.youtube_url, r.equipment, r.daily_wod_eligible, r.timed, r.beginner_reps, r.intermediate_reps, r.advanced_reps, r.wod_tip, r.muscle_groups, r.warmup_eligible, r.movement_pattern, r.tabata_suitable, r.machine_id, r.body_area, r.muscle_main, r.muscle_secondary, r.conditioning
from json_populate_recordset(null::movements, $json$
[
  {
    "name": "Table Rows",
    "slug": "table-rows",
    "category": "gymnastics",
    "equipment_category": "bodyweight",
    "tags": [
      "pull"
    ],
    "muscles": "Lats, rhomboids, rear deltoids, biceps, core",
    "description": "Table rows are a bodyweight row you do lying under a sturdy table. You hold the table's edge, keep your body straight from heels to shoulders, and pull your chest up to the table. They work your upper back, lats and biceps, and they're the no-equipment way to train pulling at home. Test the table first: it must be solid enough to hold your weight without tipping or sliding.",
    "tips": [
      "Use a heavy, solid table. Push down on the edge first to make sure it won't tip or slide.",
      "Lie under the table with your chest below the edge and grip the edge about shoulder-width apart.",
      "Brace your trunk and squeeze your glutes so your body stays straight from heels to shoulders.",
      "Pull your chest up to the table, squeezing your shoulder blades together at the top.",
      "Lower all the way until your arms are straight. Bend your knees and put your feet flat to make it easier."
    ],
    "scaling_options": "[{\"level\":\"beginner\",\"movement\":\"Table rows with knees bent\",\"notes\":\"Bend your knees and plant your feet flat, so your legs take some of your weight.\"},{\"level\":\"scaled\",\"movement\":\"Doorframe rows\",\"notes\":\"Stand in a doorway, hold both sides of the frame and lean back; walk your feet closer to make it harder.\"},{\"level\":\"rx\",\"movement\":\"Table rows\",\"notes\":\"Legs straight, body in one line, chest to the table and arms straight at the bottom of every rep.\"}]",
    "common_faults": "[{\"mistake\":\"Hips sagging\",\"fix\":\"Squeeze your glutes and brace your trunk so your body moves as one straight line.\"},{\"mistake\":\"Half reps\",\"fix\":\"Straighten your arms fully at the bottom and bring your chest to the table at the top.\"},{\"mistake\":\"Pulling with the arms only\",\"fix\":\"Start each rep by pulling your shoulder blades back, then finish with the arms.\"},{\"mistake\":\"Using a light or wobbly table\",\"fix\":\"Only use a heavy, stable table. If it shifts at all, switch to doorframe rows.\"}]",
    "youtube_url": "https://www.youtube.com/watch?v=jjSaYXeKiNk",
    "equipment": [
      "sturdy table"
    ],
    "daily_wod_eligible": true,
    "timed": false,
    "beginner_reps": [
      6,
      8
    ],
    "intermediate_reps": [
      8,
      12
    ],
    "advanced_reps": [
      12,
      15
    ],
    "wod_tip": "Body straight, chest to the table",
    "muscle_groups": [
      "back",
      "shoulders",
      "arms"
    ],
    "warmup_eligible": false,
    "movement_pattern": "pull",
    "tabata_suitable": true,
    "machine_id": null,
    "body_area": "upper",
    "muscle_main": [
      "lats",
      "upper-back",
      "biceps"
    ],
    "muscle_secondary": [
      "shoulders",
      "core"
    ],
    "conditioning": false
  },
  {
    "name": "Doorframe Rows",
    "slug": "doorframe-rows",
    "category": "gymnastics",
    "equipment_category": "bodyweight",
    "tags": [
      "pull"
    ],
    "muscles": "Lats, rhomboids, rear deltoids, biceps, forearms",
    "description": "Doorframe rows are a standing bodyweight row. You hold both sides of a doorframe, lean back with straight arms, then pull your chest back toward the frame. The closer your feet are to the doorway, the harder it gets. They train your upper back and biceps when you have no equipment and no sturdy table.",
    "tips": [
      "Stand in a doorway and grip both sides of the frame at chest height.",
      "Walk your feet forward toward the doorway and lean back until your arms are straight.",
      "Keep your body straight from heels to head, with your trunk braced.",
      "Pull your chest toward the frame, leading with your elbows and squeezing your shoulder blades.",
      "Lower slowly back to straight arms. Move your feet closer to the doorway to make it harder."
    ],
    "scaling_options": "[{\"level\":\"beginner\",\"movement\":\"Doorframe rows, standing tall\",\"notes\":\"Keep your feet back so you lean only a little; the more upright you are, the easier it is.\"},{\"level\":\"scaled\",\"movement\":\"Single-arm doorframe rows\",\"notes\":\"Hold one side of the frame and row with one arm at a time, at a gentle lean.\"},{\"level\":\"rx\",\"movement\":\"Doorframe rows\",\"notes\":\"Feet close to the doorway, a deep lean, chest to the frame on every rep.\"}]",
    "common_faults": "[{\"mistake\":\"Bending at the hips\",\"fix\":\"Keep your body in one straight line; bending at the hips takes the work off your back.\"},{\"mistake\":\"Shrugging\",\"fix\":\"Keep your shoulders down and away from your ears as you pull.\"},{\"mistake\":\"Dropping back fast\",\"fix\":\"Lower under control; the slow return builds strength too.\"},{\"mistake\":\"Hands slipping\",\"fix\":\"Grip a solid part of the frame with dry hands, and wear shoes that won't slide.\"}]",
    "youtube_url": "https://www.youtube.com/watch?v=ArEa-iXsVuE",
    "equipment": [],
    "daily_wod_eligible": true,
    "timed": false,
    "beginner_reps": [
      10,
      12
    ],
    "intermediate_reps": [
      12,
      15
    ],
    "advanced_reps": [
      15,
      20
    ],
    "wod_tip": "Lean back, pull chest to the frame",
    "muscle_groups": [
      "back",
      "shoulders",
      "arms"
    ],
    "warmup_eligible": true,
    "movement_pattern": "pull",
    "tabata_suitable": true,
    "machine_id": null,
    "body_area": "upper",
    "muscle_main": [
      "upper-back",
      "lats",
      "biceps"
    ],
    "muscle_secondary": [
      "forearms",
      "shoulders"
    ],
    "conditioning": false
  },
  {
    "name": "Prone Y-T Raises",
    "slug": "prone-y-t-raises",
    "category": "gymnastics",
    "equipment_category": "bodyweight",
    "tags": [
      "pull"
    ],
    "muscles": "Rear deltoids, middle and lower trapezius, rhomboids, lower back",
    "description": "Prone Y-T raises strengthen the upper back and the backs of the shoulders. Lying face down, you lift your arms into a Y shape overhead, lower, then lift them out to the sides in a T. They build the muscles that pull your shoulders back and help your posture, with no equipment at all.",
    "tips": [
      "Lie face down with your forehead just off the floor and your legs straight.",
      "For the Y, reach your arms overhead at an angle with thumbs up, and lift them off the floor.",
      "Lower, then for the T, lift your arms straight out to the sides with thumbs up.",
      "Squeeze your shoulder blades back and down on every lift; don't shrug.",
      "One Y plus one T is one rep. Move slowly and pause briefly at the top."
    ],
    "scaling_options": "[{\"level\":\"beginner\",\"movement\":\"T raises only\",\"notes\":\"Lift your arms out to the sides only; the T is easier to control than the Y.\"},{\"level\":\"scaled\",\"movement\":\"Y-T raises, smaller lift\",\"notes\":\"Lift your arms only a few inches, with a slow, controlled squeeze.\"},{\"level\":\"rx\",\"movement\":\"Prone Y-T raises\",\"notes\":\"Full Y and full T on every rep, with a one-second pause at the top.\"}]",
    "common_faults": "[{\"mistake\":\"Shrugging up to the ears\",\"fix\":\"Pull your shoulder blades down and back before you lift.\"},{\"mistake\":\"Arching the lower back to lift higher\",\"fix\":\"Keep your hips and legs on the floor; lift with your upper back, not by bending your lower back.\"},{\"mistake\":\"Rushing\",\"fix\":\"Slow down and pause at the top; speed hides weak upper-back muscles.\"}]",
    "youtube_url": "https://www.youtube.com/watch?v=ZpZEQ2JCXyc",
    "equipment": [],
    "daily_wod_eligible": true,
    "timed": false,
    "beginner_reps": [
      8,
      10
    ],
    "intermediate_reps": [
      10,
      12
    ],
    "advanced_reps": [
      12,
      15
    ],
    "wod_tip": "Thumbs up, squeeze shoulder blades",
    "muscle_groups": [
      "back",
      "shoulders"
    ],
    "warmup_eligible": true,
    "movement_pattern": "pull",
    "tabata_suitable": true,
    "machine_id": null,
    "body_area": "upper",
    "muscle_main": [
      "upper-back",
      "shoulders"
    ],
    "muscle_secondary": [
      "lower-back"
    ],
    "conditioning": false
  }
]
$json$) as r
where not exists (select 1 from movements m where m.slug = r.slug);

-- Check: three rows, all bodyweight, all on the Daily 20 list.
select slug, name, equipment_category, daily_wod_eligible, tags, beginner_reps, intermediate_reps, advanced_reps, body_area
from movements
where slug in ('table-rows', 'doorframe-rows', 'prone-y-t-raises')
order by name;
