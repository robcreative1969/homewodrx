-- TRX movements: 36 suspension-trainer moves for the TRX Workouts collection (Rob, Dec 13 2026).
-- One row per distinct setup or body position; one-arm, one-leg and angle versions live in scaling.
-- Gear code 'trx' (equipment_category and equipment). They're open to the WOD Builder when TRX
-- is picked as gear; the Daily 20 doesn't use TRX. Demo videos (youtube_url) come later.
-- Rob pastes this into the Supabase SQL editor himself. Safe to run twice: existing slugs are skipped.
insert into movements (name, slug, category, equipment_category, tags, muscles, description, tips, scaling_options, common_faults, equipment, daily_wod_eligible, timed, beginner_reps, intermediate_reps, advanced_reps, wod_tip, muscle_groups, warmup_eligible, movement_pattern, tabata_suitable, body_area, muscle_main, muscle_secondary, conditioning, youtube_url)
select r.name, r.slug, r.category, r.equipment_category, r.tags, r.muscles, r.description, r.tips, r.scaling_options, r.common_faults, r.equipment, r.daily_wod_eligible, r.timed, r.beginner_reps, r.intermediate_reps, r.advanced_reps, r.wod_tip, r.muscle_groups, r.warmup_eligible, r.movement_pattern, r.tabata_suitable, r.body_area, r.muscle_main, r.muscle_secondary, r.conditioning, r.youtube_url
from json_populate_recordset(null::movements, $json$
[
 {
  "name": "TRX Rows",
  "slug": "trx-rows",
  "category": "trx",
  "equipment_category": "trx",
  "tags": [],
  "muscles": "Lats, upper back, biceps, rear shoulders, core",
  "description": "Face the anchor, hold the handles with straight arms and lean back with your body in a straight line. Pull your chest up to your hands, then lower with control. Your body angle sets the load, so the same move works for a first-timer and an athlete.",
  "tips": [
   "Face the anchor, straps mid-length, arms straight.",
   "Body straight from head to heels: squeeze your glutes.",
   "Pull your shoulder blades back first, then bend your elbows.",
   "Hands finish beside your ribs, chest up to the handles.",
   "Walk your feet toward the anchor to make it harder, away to make it easier."
  ],
  "scaling_options": "[{\"level\": \"beginner\", \"movement\": \"TRX rows, upright\", \"notes\": \"Stand almost straight up so you lift a small share of your weight.\"}, {\"level\": \"scaled\", \"movement\": \"TRX rows, 45 degrees\", \"notes\": \"Lean back to about a 45-degree angle.\"}, {\"level\": \"rx\", \"movement\": \"TRX rows, steep\", \"notes\": \"Feet walked in until your body is close to level with the floor.\"}]",
  "common_faults": "[{\"mistake\": \"Hips sagging\", \"fix\": \"Squeeze your glutes and brace like a plank.\"}, {\"mistake\": \"Shrugging\", \"fix\": \"Keep your shoulders down, away from your ears.\"}, {\"mistake\": \"Short reps\", \"fix\": \"Straighten your arms fully at the bottom of each rep.\"}]",
  "equipment": [
   "trx"
  ],
  "daily_wod_eligible": true,
  "timed": false,
  "beginner_reps": [
   8,
   10
  ],
  "intermediate_reps": [
   10,
   15
  ],
  "advanced_reps": [
   15,
   20
  ],
  "wod_tip": "Body straight, pull chest to hands",
  "muscle_groups": [
   "back",
   "arms",
   "core"
  ],
  "warmup_eligible": false,
  "movement_pattern": "pull",
  "tabata_suitable": true,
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
  "conditioning": false,
  "youtube_url": null
 },
 {
  "name": "TRX Chest Press",
  "slug": "trx-chest-press",
  "category": "trx",
  "equipment_category": "trx",
  "tags": [],
  "muscles": "Chest, front shoulders, triceps, core",
  "description": "Face away from the anchor with the straps fully lengthened, arms straight in front of you at chest height, and lean forward. Lower your chest between your hands, then press back up. It's a push-up you can make as easy or hard as you need by changing your angle.",
  "tips": [
   "Face away from the anchor, straps fully lengthened.",
   "Hands at chest height, arms straight, body leaning forward in a straight line.",
   "Lower until your hands are beside your chest, elbows at about 45 degrees.",
   "Press back up without letting your hips sag.",
   "Walk your feet back toward the anchor to make it harder, forward to make it easier."
  ],
  "scaling_options": "[{\"level\": \"beginner\", \"movement\": \"TRX chest press, upright\", \"notes\": \"Stand nearly straight so only a little weight goes through your hands.\"}, {\"level\": \"scaled\", \"movement\": \"TRX chest press, moderate lean\", \"notes\": \"Lean forward to about 45 degrees.\"}, {\"level\": \"rx\", \"movement\": \"TRX chest press, deep lean\", \"notes\": \"Feet back until you're close to a push-up angle.\"}]",
  "common_faults": "[{\"mistake\": \"Straps rubbing your arms\", \"fix\": \"Keep the straps beside your arms, not under them, and hands at chest width.\"}, {\"mistake\": \"Hips sagging\", \"fix\": \"Squeeze your glutes and brace your abs.\"}, {\"mistake\": \"Elbows flaring\", \"fix\": \"Keep elbows at about 45 degrees from your body.\"}]",
  "equipment": [
   "trx"
  ],
  "daily_wod_eligible": true,
  "timed": false,
  "beginner_reps": [
   8,
   10
  ],
  "intermediate_reps": [
   10,
   15
  ],
  "advanced_reps": [
   15,
   20
  ],
  "wod_tip": "Lean in, straight body, press",
  "muscle_groups": [
   "chest",
   "shoulders",
   "arms",
   "core"
  ],
  "warmup_eligible": false,
  "movement_pattern": "push",
  "tabata_suitable": true,
  "body_area": "upper",
  "muscle_main": [
   "chest",
   "triceps",
   "shoulders"
  ],
  "muscle_secondary": [
   "core"
  ],
  "conditioning": false,
  "youtube_url": null
 },
 {
  "name": "TRX Squats",
  "slug": "trx-squats",
  "category": "trx",
  "equipment_category": "trx",
  "tags": [],
  "muscles": "Quads, glutes, hamstrings, core",
  "description": "Face the anchor and hold the handles with your arms out in front. Sit back and down into a deep squat, using the straps only for balance, then stand up. The straps help beginners reach full depth with good posture.",
  "tips": [
   "Face the anchor, straps mid-length, light grip.",
   "Feet shoulder-width apart, toes slightly out.",
   "Sit your hips back and down, chest up, heels down.",
   "Go as deep as you can with a flat back, then drive up through your heels.",
   "Use the straps for balance, not to pull yourself up."
  ],
  "scaling_options": "[{\"level\": \"beginner\", \"movement\": \"TRX squats, assisted\", \"notes\": \"Pull a little on the straps to help you stand up.\"}, {\"level\": \"scaled\", \"movement\": \"TRX squats\", \"notes\": \"Full depth, straps for balance only.\"}, {\"level\": \"rx\", \"movement\": \"TRX squats, paused\", \"notes\": \"Hold 2 seconds at the bottom of each rep.\"}]",
  "common_faults": "[{\"mistake\": \"Pulling with the arms\", \"fix\": \"Keep a light grip; your legs do the work.\"}, {\"mistake\": \"Heels lifting\", \"fix\": \"Sit back more and push through your whole foot.\"}, {\"mistake\": \"Knees caving in\", \"fix\": \"Push your knees out over your toes.\"}]",
  "equipment": [
   "trx"
  ],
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
  "wod_tip": "Sit back, chest up, light grip",
  "muscle_groups": [
   "legs",
   "glutes",
   "quads"
  ],
  "warmup_eligible": false,
  "movement_pattern": "squat",
  "tabata_suitable": true,
  "body_area": "lower",
  "muscle_main": [
   "quads",
   "glutes"
  ],
  "muscle_secondary": [
   "hamstrings",
   "core"
  ],
  "conditioning": false,
  "youtube_url": null
 },
 {
  "name": "TRX Suspended Lunges",
  "slug": "trx-suspended-lunges",
  "category": "trx",
  "equipment_category": "trx",
  "tags": [],
  "muscles": "Quads, glutes, hamstrings, hip flexors, balance",
  "description": "Face away from the anchor with one foot in the foot cradles behind you. Bend your front knee and lower your back knee toward the floor as the strap swings back, then stand up. It's a split squat with a moving back foot, so it trains balance too.",
  "tips": [
   "Loop one handle through the other so there's one foot cradle, about knee height.",
   "Face away from the anchor, rest the top of your back foot in the cradle.",
   "Hop your front foot forward so your front knee stays over your ankle at the bottom.",
   "Lower straight down, back knee toward the floor, chest tall.",
   "Drive up through your front heel. Do all reps on one side, then switch."
  ],
  "scaling_options": "[{\"level\": \"beginner\", \"movement\": \"Reverse lunges holding the handles\", \"notes\": \"Face the anchor and step back into a lunge, using the straps for balance.\"}, {\"level\": \"scaled\", \"movement\": \"TRX suspended lunges, partial depth\", \"notes\": \"Lower only as far as you can control.\"}, {\"level\": \"rx\", \"movement\": \"TRX suspended lunges\", \"notes\": \"Back knee close to the floor, front heel down.\"}]",
  "common_faults": "[{\"mistake\": \"Front knee shooting forward\", \"fix\": \"Move your front foot farther from the anchor.\"}, {\"mistake\": \"Leaning forward\", \"fix\": \"Keep your chest tall, hands on your hips or out in front.\"}, {\"mistake\": \"Pushing off the back foot\", \"fix\": \"The back foot just rests in the strap; the front leg does the work.\"}]",
  "equipment": [
   "trx"
  ],
  "daily_wod_eligible": true,
  "timed": false,
  "beginner_reps": [
   6,
   8
  ],
  "intermediate_reps": [
   8,
   10
  ],
  "advanced_reps": [
   10,
   12
  ],
  "wod_tip": "Back foot rests, front leg works",
  "muscle_groups": [
   "legs",
   "glutes",
   "quads",
   "hips"
  ],
  "warmup_eligible": false,
  "movement_pattern": "squat",
  "tabata_suitable": false,
  "body_area": "lower",
  "muscle_main": [
   "quads",
   "glutes"
  ],
  "muscle_secondary": [
   "hamstrings",
   "hip-flexors",
   "core"
  ],
  "conditioning": false,
  "youtube_url": null
 },
 {
  "name": "TRX Single-Leg Squats",
  "slug": "trx-single-leg-squats",
  "category": "trx",
  "equipment_category": "trx",
  "tags": [],
  "muscles": "Quads, glutes, balance, core",
  "description": "Face the anchor holding the handles, lift one foot off the floor and squat down on the other leg, then stand up. The straps take enough of your weight that a deep single-leg squat, like a pistol, becomes possible for most people.",
  "tips": [
   "Face the anchor, straps mid-length, arms out in front.",
   "Stand on one leg and hold the other foot just off the floor in front of you.",
   "Sit your hips back and down, keeping your heel down.",
   "Go as deep as you can control, then stand up.",
   "Pull on the straps as little as you can, and a little less each week."
  ],
  "scaling_options": "[{\"level\": \"beginner\", \"movement\": \"TRX squats\", \"notes\": \"Squat on both legs until single-leg feels possible.\"}, {\"level\": \"scaled\", \"movement\": \"TRX single-leg squats, partial depth\", \"notes\": \"Lower only to a box or bench height.\"}, {\"level\": \"rx\", \"movement\": \"TRX single-leg squats\", \"notes\": \"Full depth with only light help from the straps.\"}]",
  "common_faults": "[{\"mistake\": \"Knee caving in\", \"fix\": \"Push the knee out in line with your toes.\"}, {\"mistake\": \"Heel lifting\", \"fix\": \"Sit back more and keep your weight in your heel.\"}, {\"mistake\": \"Pulling up with the arms\", \"fix\": \"Use your arms only to balance.\"}]",
  "equipment": [
   "trx"
  ],
  "daily_wod_eligible": true,
  "timed": false,
  "beginner_reps": [
   3,
   5
  ],
  "intermediate_reps": [
   5,
   8
  ],
  "advanced_reps": [
   8,
   10
  ],
  "wod_tip": "Light grip, heel down, go deep",
  "muscle_groups": [
   "legs",
   "glutes",
   "quads"
  ],
  "warmup_eligible": false,
  "movement_pattern": "squat",
  "tabata_suitable": false,
  "body_area": "lower",
  "muscle_main": [
   "quads",
   "glutes"
  ],
  "muscle_secondary": [
   "hamstrings",
   "core"
  ],
  "conditioning": false,
  "youtube_url": null
 },
 {
  "name": "TRX Hamstring Curls",
  "slug": "trx-hamstring-curls",
  "category": "trx",
  "equipment_category": "trx",
  "tags": [],
  "muscles": "Hamstrings, glutes, core",
  "description": "Lie on your back with your heels in the foot cradles, lift your hips into a bridge, then pull your heels toward your glutes and push them back out, keeping your hips up. It works the back of the legs, which most bodyweight workouts miss.",
  "tips": [
   "Foot cradles about 20 cm (8 in) off the floor, lie on your back under the anchor.",
   "Heels in the cradles, arms on the floor beside you.",
   "Lift your hips so your body is straight from shoulders to heels.",
   "Curl your heels toward your glutes, lifting your hips higher as you go.",
   "Straighten your legs slowly without letting your hips drop."
  ],
  "scaling_options": "[{\"level\": \"beginner\", \"movement\": \"TRX hip press\", \"notes\": \"Hold the bridge and lift up and down without the curl.\"}, {\"level\": \"scaled\", \"movement\": \"TRX hamstring curls\", \"notes\": \"Both legs, hips up the whole time.\"}, {\"level\": \"rx\", \"movement\": \"TRX single-leg hamstring curls\", \"notes\": \"One heel in the cradles, other leg held up.\"}]",
  "common_faults": "[{\"mistake\": \"Hips dropping\", \"fix\": \"Squeeze your glutes; if they still drop, switch to hip press.\"}, {\"mistake\": \"Cramping\", \"fix\": \"Normal at first. Rest, then do fewer reps.\"}, {\"mistake\": \"Straps swinging sideways\", \"fix\": \"Keep your knees together and move slowly.\"}]",
  "equipment": [
   "trx"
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
  "wod_tip": "Hips up, curl heels to glutes",
  "muscle_groups": [
   "hamstrings",
   "glutes",
   "legs"
  ],
  "warmup_eligible": false,
  "movement_pattern": "hinge",
  "tabata_suitable": false,
  "body_area": "lower",
  "muscle_main": [
   "hamstrings",
   "glutes"
  ],
  "muscle_secondary": [
   "core",
   "calves"
  ],
  "conditioning": false,
  "youtube_url": null
 },
 {
  "name": "TRX Hip Press",
  "slug": "trx-hip-press",
  "category": "trx",
  "equipment_category": "trx",
  "tags": [],
  "muscles": "Glutes, hamstrings, core",
  "description": "A glute bridge with your heels in the foot cradles. Lie on your back, drive your heels down into the straps and lift your hips until your body is straight from shoulders to knees, then lower slowly. The unstable straps make the glutes and core work harder than a floor bridge.",
  "tips": [
   "Foot cradles about 20 cm (8 in) off the floor, lie on your back under the anchor.",
   "Heels in the cradles, knees bent at about 90 degrees.",
   "Press your heels down and lift your hips until they're in line with your knees.",
   "Squeeze your glutes at the top for a second.",
   "Lower slowly and tap your hips to the floor."
  ],
  "scaling_options": "[{\"level\": \"beginner\", \"movement\": \"Floor glute bridge\", \"notes\": \"Same move with your feet flat on the floor.\"}, {\"level\": \"scaled\", \"movement\": \"TRX hip press\", \"notes\": \"Both heels in the cradles.\"}, {\"level\": \"rx\", \"movement\": \"TRX single-leg hip press\", \"notes\": \"One heel in the cradles, other leg up.\"}]",
  "common_faults": "[{\"mistake\": \"Arching the lower back\", \"fix\": \"Lift with your glutes and keep your ribs down.\"}, {\"mistake\": \"Feet swinging\", \"fix\": \"Keep your knees together and move slowly.\"}, {\"mistake\": \"Rushing\", \"fix\": \"Pause at the top of each rep.\"}]",
  "equipment": [
   "trx"
  ],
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
  "wod_tip": "Heels down, squeeze at the top",
  "muscle_groups": [
   "glutes",
   "hamstrings",
   "core"
  ],
  "warmup_eligible": false,
  "movement_pattern": "hinge",
  "tabata_suitable": false,
  "body_area": "lower",
  "muscle_main": [
   "glutes",
   "hamstrings"
  ],
  "muscle_secondary": [
   "core"
  ],
  "conditioning": false,
  "youtube_url": null
 },
 {
  "name": "TRX Knee Tucks",
  "slug": "trx-knee-tucks",
  "category": "trx",
  "equipment_category": "trx",
  "tags": [],
  "muscles": "Abs, hip flexors, shoulders",
  "description": "Start in a high plank on your hands with your feet in the foot cradles. Pull your knees in toward your chest, then push them back out to a straight plank. It's a hard core move because the straps let your legs swing.",
  "tips": [
   "Foot cradles about 30 cm (12 in) off the floor.",
   "Feet in the cradles (toes down), hands under your shoulders in a high plank.",
   "Pull both knees toward your chest, rounding your back slightly.",
   "Push your legs back out to a straight plank.",
   "Move slowly enough that the straps don't swing."
  ],
  "scaling_options": "[{\"level\": \"beginner\", \"movement\": \"Floor mountain climbers, slow\", \"notes\": \"One knee at a time on the floor.\"}, {\"level\": \"scaled\", \"movement\": \"TRX knee tucks, small range\", \"notes\": \"Pull your knees in only partway.\"}, {\"level\": \"rx\", \"movement\": \"TRX knee tucks\", \"notes\": \"Knees all the way to your chest, straight plank between reps.\"}]",
  "common_faults": "[{\"mistake\": \"Hips sagging at the plank\", \"fix\": \"Brace your abs and squeeze your glutes.\"}, {\"mistake\": \"Shoulders behind your hands\", \"fix\": \"Keep your shoulders right over your wrists.\"}, {\"mistake\": \"Swinging\", \"fix\": \"Slow down and pause in the plank.\"}]",
  "equipment": [
   "trx"
  ],
  "daily_wod_eligible": true,
  "timed": false,
  "beginner_reps": [
   6,
   8
  ],
  "intermediate_reps": [
   10,
   12
  ],
  "advanced_reps": [
   12,
   15
  ],
  "wod_tip": "Knees to chest, straight plank out",
  "muscle_groups": [
   "core",
   "hips"
  ],
  "warmup_eligible": false,
  "movement_pattern": "core",
  "tabata_suitable": true,
  "body_area": "core",
  "muscle_main": [
   "core",
   "hip-flexors"
  ],
  "muscle_secondary": [
   "shoulders"
  ],
  "conditioning": false,
  "youtube_url": null
 },
 {
  "name": "TRX Pikes",
  "slug": "trx-pikes",
  "category": "trx",
  "equipment_category": "trx",
  "tags": [],
  "muscles": "Abs, shoulders, hip flexors",
  "description": "From a high plank with your feet in the foot cradles, lift your hips straight up toward the ceiling, keeping your legs straight, then lower back to the plank. One of the hardest TRX core moves.",
  "tips": [
   "Foot cradles about 30 cm (12 in) off the floor, feet in, high plank.",
   "Keep your legs straight and lift your hips toward the ceiling.",
   "Push the floor away so your shoulders stay over your hands.",
   "Go as high as you can control, then lower slowly to a straight plank.",
   "Build up from knee tucks first."
  ],
  "scaling_options": "[{\"level\": \"beginner\", \"movement\": \"TRX plank\", \"notes\": \"Hold the plank with your feet in the cradles.\"}, {\"level\": \"scaled\", \"movement\": \"TRX knee tucks\", \"notes\": \"Bend your knees and pull them in.\"}, {\"level\": \"rx\", \"movement\": \"TRX pikes\", \"notes\": \"Hips stacked over your shoulders, legs straight.\"}]",
  "common_faults": "[{\"mistake\": \"Bending the knees\", \"fix\": \"Keep your legs straight; if you can't, do knee tucks.\"}, {\"mistake\": \"Shoulders sinking\", \"fix\": \"Push the floor away the whole time.\"}, {\"mistake\": \"Dropping fast\", \"fix\": \"Lower to the plank slowly.\"}]",
  "equipment": [
   "trx"
  ],
  "daily_wod_eligible": true,
  "timed": false,
  "beginner_reps": [
   5,
   6
  ],
  "intermediate_reps": [
   8,
   10
  ],
  "advanced_reps": [
   10,
   12
  ],
  "wod_tip": "Straight legs, hips to the ceiling",
  "muscle_groups": [
   "core",
   "shoulders"
  ],
  "warmup_eligible": false,
  "movement_pattern": "core",
  "tabata_suitable": false,
  "body_area": "core",
  "muscle_main": [
   "core",
   "shoulders"
  ],
  "muscle_secondary": [
   "hip-flexors"
  ],
  "conditioning": false,
  "youtube_url": null
 },
 {
  "name": "TRX Atomic Push-Ups",
  "slug": "trx-atomic-push-ups",
  "category": "trx",
  "equipment_category": "trx",
  "tags": [],
  "muscles": "Chest, triceps, shoulders, abs",
  "description": "A push-up followed by a knee tuck, with your feet in the foot cradles. Do one push-up, pull your knees to your chest, push them back out, and that's one rep. It trains pushing strength and core control together.",
  "tips": [
   "Foot cradles about 30 cm (12 in) off the floor, feet in, high plank.",
   "Lower your chest between your hands, elbows at about 45 degrees, and push back up.",
   "Pull your knees to your chest, then push them back out.",
   "Keep your body straight in every plank.",
   "Move slowly enough that the straps don't swing."
  ],
  "scaling_options": "[{\"level\": \"beginner\", \"movement\": \"Push-up plus floor knee drive\", \"notes\": \"Do a push-up on the floor, then bring one knee in.\"}, {\"level\": \"scaled\", \"movement\": \"TRX knee tucks plus incline push-ups\", \"notes\": \"Do them as two separate moves.\"}, {\"level\": \"rx\", \"movement\": \"TRX atomic push-ups\", \"notes\": \"Full push-up and full tuck every rep.\"}]",
  "common_faults": "[{\"mistake\": \"Hips sagging in the push-up\", \"fix\": \"Brace your abs and squeeze your glutes.\"}, {\"mistake\": \"Half push-ups\", \"fix\": \"Chest close to the floor on every rep.\"}, {\"mistake\": \"Swinging feet\", \"fix\": \"Pause in the plank before each tuck.\"}]",
  "equipment": [
   "trx"
  ],
  "daily_wod_eligible": true,
  "timed": false,
  "beginner_reps": [
   4,
   6
  ],
  "intermediate_reps": [
   6,
   8
  ],
  "advanced_reps": [
   8,
   12
  ],
  "wod_tip": "Push-up, tuck, straight plank",
  "muscle_groups": [
   "chest",
   "arms",
   "core"
  ],
  "warmup_eligible": false,
  "movement_pattern": "push",
  "tabata_suitable": false,
  "body_area": "upper",
  "muscle_main": [
   "chest",
   "triceps",
   "core"
  ],
  "muscle_secondary": [
   "shoulders",
   "hip-flexors"
  ],
  "conditioning": false,
  "youtube_url": null
 },
 {
  "name": "TRX Plank",
  "slug": "trx-plank",
  "category": "trx",
  "equipment_category": "trx",
  "tags": [],
  "muscles": "Abs, shoulders, glutes",
  "description": "A plank with your feet in the foot cradles, on your forearms or hands. The hanging feet make your core work harder to keep your body still.",
  "tips": [
   "Foot cradles about 30 cm (12 in) off the floor, feet in.",
   "Elbows under your shoulders (forearm plank) or hands under shoulders (high plank).",
   "Straight line from head to heels.",
   "Squeeze your glutes and pull your ribs down.",
   "Breathe and keep the straps still."
  ],
  "scaling_options": "[{\"level\": \"beginner\", \"movement\": \"Floor forearm plank\", \"notes\": \"Same plank with your feet on the floor; knees down if needed.\"}, {\"level\": \"scaled\", \"movement\": \"TRX plank, short holds\", \"notes\": \"Hold 15 to 20 seconds at a time.\"}, {\"level\": \"rx\", \"movement\": \"TRX plank\", \"notes\": \"Hold 45 to 60 seconds without the straps moving.\"}]",
  "common_faults": "[{\"mistake\": \"Hips sagging\", \"fix\": \"Squeeze your glutes and pull your belly button in.\"}, {\"mistake\": \"Hips too high\", \"fix\": \"Lower until your body is a straight line.\"}, {\"mistake\": \"Holding your breath\", \"fix\": \"Breathe slowly through the hold.\"}]",
  "equipment": [
   "trx"
  ],
  "daily_wod_eligible": true,
  "timed": true,
  "beginner_reps": [
   20,
   30
  ],
  "intermediate_reps": [
   30,
   45
  ],
  "advanced_reps": [
   45,
   60
  ],
  "wod_tip": "Straight line, straps still",
  "muscle_groups": [
   "core",
   "shoulders"
  ],
  "warmup_eligible": false,
  "movement_pattern": "core",
  "tabata_suitable": false,
  "body_area": "core",
  "muscle_main": [
   "core"
  ],
  "muscle_secondary": [
   "shoulders",
   "glutes"
  ],
  "conditioning": false,
  "youtube_url": null
 },
 {
  "name": "TRX Side Plank",
  "slug": "trx-side-plank",
  "category": "trx",
  "equipment_category": "trx",
  "tags": [],
  "muscles": "Obliques, abs, hips, shoulders",
  "description": "A side plank with both feet in the foot cradles, stacked or one in front of the other. Holding your hips up while your feet hang works the sides of your core hard.",
  "tips": [
   "Foot cradles about 20 cm (8 in) off the floor.",
   "Lie on your side with your feet in the cradles, elbow under your shoulder.",
   "Lift your hips so your body is straight from head to feet.",
   "Keep your hips stacked; don't let them roll forward.",
   "Hold, then switch sides."
  ],
  "scaling_options": "[{\"level\": \"beginner\", \"movement\": \"Floor side plank, knee down\", \"notes\": \"On your forearm with your bottom knee on the floor.\"}, {\"level\": \"scaled\", \"movement\": \"Floor side plank\", \"notes\": \"Feet on the floor, stacked.\"}, {\"level\": \"rx\", \"movement\": \"TRX side plank\", \"notes\": \"Both feet in the cradles, hips high.\"}]",
  "common_faults": "[{\"mistake\": \"Hips dropping\", \"fix\": \"Push your bottom hip up toward the ceiling.\"}, {\"mistake\": \"Rolling forward\", \"fix\": \"Stack your hips and shoulders.\"}, {\"mistake\": \"Shoulder sinking\", \"fix\": \"Push the floor away with your elbow.\"}]",
  "equipment": [
   "trx"
  ],
  "daily_wod_eligible": true,
  "timed": true,
  "beginner_reps": [
   15,
   20
  ],
  "intermediate_reps": [
   20,
   30
  ],
  "advanced_reps": [
   30,
   45
  ],
  "wod_tip": "Hips high and stacked",
  "muscle_groups": [
   "core",
   "hips"
  ],
  "warmup_eligible": false,
  "movement_pattern": "core",
  "tabata_suitable": false,
  "body_area": "core",
  "muscle_main": [
   "core"
  ],
  "muscle_secondary": [
   "shoulders",
   "glutes"
  ],
  "conditioning": false,
  "youtube_url": null
 },
 {
  "name": "TRX Mountain Climbers",
  "slug": "trx-mountain-climbers",
  "category": "trx",
  "equipment_category": "trx",
  "tags": [],
  "muscles": "Abs, hip flexors, shoulders",
  "description": "A high plank with your feet in the foot cradles, driving one knee toward your chest at a time. The straps make it harder to keep your hips still, so your core works the whole time.",
  "tips": [
   "Foot cradles about 30 cm (12 in) off the floor, feet in, high plank.",
   "Shoulders over your hands, body straight.",
   "Drive one knee toward your chest, then switch.",
   "Keep your hips level, not bouncing up and down.",
   "Start slow, then speed up as you get steadier."
  ],
  "scaling_options": "[{\"level\": \"beginner\", \"movement\": \"Floor mountain climbers, slow\", \"notes\": \"Feet on the floor.\"}, {\"level\": \"scaled\", \"movement\": \"TRX mountain climbers, slow\", \"notes\": \"Feet in the cradles, steady pace.\"}, {\"level\": \"rx\", \"movement\": \"TRX mountain climbers\", \"notes\": \"Feet in the cradles, quick pace, hips level.\"}]",
  "common_faults": "[{\"mistake\": \"Hips bouncing\", \"fix\": \"Slow down and brace your abs.\"}, {\"mistake\": \"Shoulders behind your hands\", \"fix\": \"Keep your shoulders over your wrists.\"}, {\"mistake\": \"Short knee drive\", \"fix\": \"Bring each knee up toward your chest.\"}]",
  "equipment": [
   "trx"
  ],
  "daily_wod_eligible": true,
  "timed": false,
  "beginner_reps": [
   10,
   16
  ],
  "intermediate_reps": [
   16,
   24
  ],
  "advanced_reps": [
   24,
   40
  ],
  "wod_tip": "Hips level, knees to chest",
  "muscle_groups": [
   "core",
   "hips"
  ],
  "warmup_eligible": false,
  "movement_pattern": "core",
  "tabata_suitable": true,
  "body_area": "core",
  "muscle_main": [
   "core",
   "hip-flexors"
  ],
  "muscle_secondary": [
   "shoulders"
  ],
  "conditioning": true,
  "youtube_url": null
 },
 {
  "name": "TRX Y-Fly",
  "slug": "trx-y-fly",
  "category": "trx",
  "equipment_category": "trx",
  "tags": [],
  "muscles": "Rear shoulders, upper back, traps",
  "description": "Face the anchor, lean back with straight arms, then raise your arms up and out into a Y over your head to pull your body up. It strengthens the small muscles that keep your shoulders healthy. Lighter than it looks: start upright.",
  "tips": [
   "Face the anchor, straps mid-length, palms facing each other.",
   "Lean back with straight arms and a straight body.",
   "Keep your arms nearly straight and raise them up and out into a Y.",
   "Squeeze your shoulder blades back and down at the top.",
   "Lower slowly. Start almost upright; this one gets hard fast."
  ],
  "scaling_options": "[{\"level\": \"beginner\", \"movement\": \"TRX Y-fly, upright\", \"notes\": \"Stand nearly straight up.\"}, {\"level\": \"scaled\", \"movement\": \"TRX face pulls\", \"notes\": \"Pull the handles toward your face instead.\"}, {\"level\": \"rx\", \"movement\": \"TRX Y-fly\", \"notes\": \"A moderate lean, arms straight, full Y.\"}]",
  "common_faults": "[{\"mistake\": \"Bending the elbows\", \"fix\": \"Keep your arms nearly straight; if you can't, stand more upright.\"}, {\"mistake\": \"Shrugging\", \"fix\": \"Pull your shoulders down as your arms go up.\"}, {\"mistake\": \"Arching your back\", \"fix\": \"Keep your ribs down and glutes tight.\"}]",
  "equipment": [
   "trx"
  ],
  "daily_wod_eligible": true,
  "timed": false,
  "beginner_reps": [
   6,
   8
  ],
  "intermediate_reps": [
   8,
   10
  ],
  "advanced_reps": [
   10,
   12
  ],
  "wod_tip": "Straight arms, make a Y",
  "muscle_groups": [
   "shoulders",
   "back",
   "traps"
  ],
  "warmup_eligible": false,
  "movement_pattern": "pull",
  "tabata_suitable": false,
  "body_area": "upper",
  "muscle_main": [
   "shoulders",
   "upper-back"
  ],
  "muscle_secondary": [
   "core"
  ],
  "conditioning": false,
  "youtube_url": null
 },
 {
  "name": "TRX Face Pulls",
  "slug": "trx-face-pulls",
  "category": "trx",
  "equipment_category": "trx",
  "tags": [],
  "muscles": "Rear shoulders, upper back, rotator cuff",
  "description": "Face the anchor, lean back, and pull the handles toward your face with your elbows high and wide. Good for posture and shoulder health, and a fine balance to pressing.",
  "tips": [
   "Face the anchor, straps mid-length, palms down.",
   "Lean back with straight arms and a straight body.",
   "Pull the handles toward your forehead, elbows high and wide.",
   "Finish with your hands beside your ears, shoulder blades squeezed.",
   "Lower slowly."
  ],
  "scaling_options": "[{\"level\": \"beginner\", \"movement\": \"TRX face pulls, upright\", \"notes\": \"Stand nearly straight up.\"}, {\"level\": \"scaled\", \"movement\": \"TRX face pulls, moderate lean\", \"notes\": \"Lean back to about 30 degrees.\"}, {\"level\": \"rx\", \"movement\": \"TRX face pulls, steep\", \"notes\": \"Walk your feet in for a deeper lean.\"}]",
  "common_faults": "[{\"mistake\": \"Elbows dropping\", \"fix\": \"Keep your elbows at shoulder height.\"}, {\"mistake\": \"Hips sagging\", \"fix\": \"Squeeze your glutes.\"}, {\"mistake\": \"Neck poking forward\", \"fix\": \"Pull your hands to your face, not your face to your hands.\"}]",
  "equipment": [
   "trx"
  ],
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
  "wod_tip": "Elbows high, hands to ears",
  "muscle_groups": [
   "shoulders",
   "back"
  ],
  "warmup_eligible": false,
  "movement_pattern": "pull",
  "tabata_suitable": false,
  "body_area": "upper",
  "muscle_main": [
   "shoulders",
   "upper-back"
  ],
  "muscle_secondary": [
   "core"
  ],
  "conditioning": false,
  "youtube_url": null
 },
 {
  "name": "TRX Biceps Curls",
  "slug": "trx-biceps-curls",
  "category": "trx",
  "equipment_category": "trx",
  "tags": [],
  "muscles": "Biceps, forearms, core",
  "description": "Face the anchor with palms up, lean back with straight arms, then curl your hands toward your forehead, keeping your elbows high and still. Your body weight is the load.",
  "tips": [
   "Face the anchor, straps mid-length, palms up.",
   "Lean back with your arms straight out at shoulder height.",
   "Keep your elbows high and curl your hands toward your forehead.",
   "Your body moves toward the anchor; your elbows stay where they are.",
   "Lower slowly."
  ],
  "scaling_options": "[{\"level\": \"beginner\", \"movement\": \"TRX biceps curls, upright\", \"notes\": \"Stand nearly straight up.\"}, {\"level\": \"scaled\", \"movement\": \"TRX biceps curls, moderate lean\", \"notes\": \"Lean back to about 30 degrees.\"}, {\"level\": \"rx\", \"movement\": \"TRX biceps curls, steep\", \"notes\": \"Walk your feet in for more lean.\"}]",
  "common_faults": "[{\"mistake\": \"Elbows dropping\", \"fix\": \"Keep your elbows at shoulder height the whole rep.\"}, {\"mistake\": \"Hips sagging\", \"fix\": \"Keep your body straight like a plank.\"}, {\"mistake\": \"Rowing instead of curling\", \"fix\": \"Only your forearms move.\"}]",
  "equipment": [
   "trx"
  ],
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
  "wod_tip": "Elbows high, curl to your forehead",
  "muscle_groups": [
   "arms"
  ],
  "warmup_eligible": false,
  "movement_pattern": "pull",
  "tabata_suitable": false,
  "body_area": "upper",
  "muscle_main": [
   "biceps"
  ],
  "muscle_secondary": [
   "forearms",
   "core"
  ],
  "conditioning": false,
  "youtube_url": null
 },
 {
  "name": "TRX Triceps Extensions",
  "slug": "trx-triceps-extensions",
  "category": "trx",
  "equipment_category": "trx",
  "tags": [],
  "muscles": "Triceps, core, shoulders",
  "description": "Face away from the anchor with the straps fully lengthened, arms straight out in front, and lean forward. Bend only at the elbows to lower your head between your hands, then straighten your arms to push back up.",
  "tips": [
   "Face away from the anchor, straps fully lengthened.",
   "Arms straight in front at shoulder height, palms down, lean forward.",
   "Bend only your elbows, bringing your hands toward your forehead.",
   "Keep your elbows pointing forward and your body straight.",
   "Straighten your arms to push back up."
  ],
  "scaling_options": "[{\"level\": \"beginner\", \"movement\": \"TRX triceps extensions, upright\", \"notes\": \"Stand nearly straight up.\"}, {\"level\": \"scaled\", \"movement\": \"TRX triceps extensions, moderate lean\", \"notes\": \"Lean forward to about 30 degrees.\"}, {\"level\": \"rx\", \"movement\": \"TRX triceps extensions, steep\", \"notes\": \"Step your feet back for more lean.\"}]",
  "common_faults": "[{\"mistake\": \"Elbows flaring out\", \"fix\": \"Keep your elbows pointing forward.\"}, {\"mistake\": \"Hips sagging\", \"fix\": \"Squeeze your glutes and brace.\"}, {\"mistake\": \"Turning it into a press\", \"fix\": \"Your upper arms stay still; only your elbows bend.\"}]",
  "equipment": [
   "trx"
  ],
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
  "wod_tip": "Only the elbows bend",
  "muscle_groups": [
   "arms"
  ],
  "warmup_eligible": false,
  "movement_pattern": "push",
  "tabata_suitable": false,
  "body_area": "upper",
  "muscle_main": [
   "triceps"
  ],
  "muscle_secondary": [
   "core",
   "shoulders"
  ],
  "conditioning": false,
  "youtube_url": null
 },
 {
  "name": "TRX Jump Squats",
  "slug": "trx-jump-squats",
  "category": "trx",
  "equipment_category": "trx",
  "tags": [],
  "muscles": "Quads, glutes, calves",
  "description": "A squat into a jump, holding the handles. The straps help you balance and soften the landing, so you can jump with less stress on your knees than a regular jump squat.",
  "tips": [
   "Face the anchor, straps mid-length, arms out in front.",
   "Squat down with your chest up.",
   "Jump straight up, keeping light tension on the straps.",
   "Land softly on the balls of your feet and sink right into the next squat.",
   "Use the straps to lighten the landing if your knees need it."
  ],
  "scaling_options": "[{\"level\": \"beginner\", \"movement\": \"TRX squats\", \"notes\": \"No jump.\"}, {\"level\": \"scaled\", \"movement\": \"TRX jump squats, small hops\", \"notes\": \"Jump only a few inches.\"}, {\"level\": \"rx\", \"movement\": \"TRX jump squats\", \"notes\": \"Full squat, full jump, soft landing.\"}]",
  "common_faults": "[{\"mistake\": \"Landing stiff-legged\", \"fix\": \"Land softly and bend your knees right away.\"}, {\"mistake\": \"Knees caving in\", \"fix\": \"Push your knees out on the landing.\"}, {\"mistake\": \"Yanking the straps\", \"fix\": \"Keep a light grip; your legs drive the jump.\"}]",
  "equipment": [
   "trx"
  ],
  "daily_wod_eligible": true,
  "timed": false,
  "beginner_reps": [
   8,
   10
  ],
  "intermediate_reps": [
   10,
   15
  ],
  "advanced_reps": [
   15,
   20
  ],
  "wod_tip": "Soft landing, light grip",
  "muscle_groups": [
   "legs",
   "glutes",
   "quads",
   "calves"
  ],
  "warmup_eligible": false,
  "movement_pattern": "squat",
  "tabata_suitable": true,
  "body_area": "lower",
  "muscle_main": [
   "quads",
   "glutes"
  ],
  "muscle_secondary": [
   "calves",
   "hamstrings"
  ],
  "conditioning": true,
  "youtube_url": null
 },
 {
  "name": "TRX Push-Ups",
  "slug": "trx-push-ups",
  "category": "trx",
  "equipment_category": "trx",
  "tags": [],
  "muscles": "Chest, triceps, front shoulders, core",
  "description": "A push-up with your feet in the foot cradles and your hands on the floor. The hanging feet make your core work hard to keep your body straight, so it's harder than a floor push-up.",
  "tips": [
   "Foot cradles about 30 cm (12 in) off the floor.",
   "Feet in the cradles (toes down), hands under your shoulders.",
   "Lower your chest close to the floor, elbows at about 45 degrees.",
   "Push back up to a straight plank.",
   "Keep the straps still: move slowly."
  ],
  "scaling_options": "[{\"level\": \"beginner\", \"movement\": \"Floor push-ups\", \"notes\": \"Same push-up with your feet on the floor, knees down if needed.\"}, {\"level\": \"scaled\", \"movement\": \"TRX chest press, deep lean\", \"notes\": \"Standing, leaning well forward.\"}, {\"level\": \"rx\", \"movement\": \"TRX push-ups\", \"notes\": \"Feet in the cradles, chest close to the floor every rep.\"}]",
  "common_faults": "[{\"mistake\": \"Hips sagging\", \"fix\": \"Squeeze your glutes and brace your abs.\"}, {\"mistake\": \"Half reps\", \"fix\": \"Chest close to the floor each time.\"}, {\"mistake\": \"Feet swinging\", \"fix\": \"Slow down and pause at the top.\"}]",
  "equipment": [
   "trx"
  ],
  "daily_wod_eligible": true,
  "timed": false,
  "beginner_reps": [
   5,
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
  "wod_tip": "Feet in, straight body, chest low",
  "muscle_groups": [
   "chest",
   "arms",
   "core"
  ],
  "warmup_eligible": false,
  "movement_pattern": "push",
  "tabata_suitable": false,
  "body_area": "upper",
  "muscle_main": [
   "chest",
   "triceps"
  ],
  "muscle_secondary": [
   "shoulders",
   "core"
  ],
  "conditioning": false,
  "youtube_url": null
 },
 {
  "name": "TRX Chest Fly",
  "slug": "trx-chest-fly",
  "category": "trx",
  "equipment_category": "trx",
  "tags": [],
  "muscles": "Chest, front shoulders, core",
  "description": "Face away from the anchor with your arms straight out in front, lean forward, and open your arms wide as your chest lowers, then squeeze them back together. Harder than it looks: start nearly upright.",
  "tips": [
   "Face away from the anchor, straps fully lengthened, palms facing each other.",
   "Lean forward with straight arms and a straight body.",
   "Open your arms out wide with a slight bend in the elbows.",
   "Go only as wide as you can control.",
   "Squeeze your hands back together in front of your chest."
  ],
  "scaling_options": "[{\"level\": \"beginner\", \"movement\": \"TRX chest fly, upright\", \"notes\": \"Stand nearly straight up.\"}, {\"level\": \"scaled\", \"movement\": \"TRX chest press\", \"notes\": \"Bend the elbows and press instead.\"}, {\"level\": \"rx\", \"movement\": \"TRX chest fly\", \"notes\": \"A moderate lean, full range.\"}]",
  "common_faults": "[{\"mistake\": \"Bending the elbows into a press\", \"fix\": \"Keep a soft, fixed bend in the elbows.\"}, {\"mistake\": \"Going too wide\", \"fix\": \"Stop where you still control it.\"}, {\"mistake\": \"Hips sagging\", \"fix\": \"Squeeze your glutes.\"}]",
  "equipment": [
   "trx"
  ],
  "daily_wod_eligible": true,
  "timed": false,
  "beginner_reps": [
   6,
   8
  ],
  "intermediate_reps": [
   8,
   10
  ],
  "advanced_reps": [
   10,
   12
  ],
  "wod_tip": "Soft elbows, open wide, squeeze in",
  "muscle_groups": [
   "chest",
   "shoulders"
  ],
  "warmup_eligible": false,
  "movement_pattern": "push",
  "tabata_suitable": false,
  "body_area": "upper",
  "muscle_main": [
   "chest",
   "shoulders"
  ],
  "muscle_secondary": [
   "core"
  ],
  "conditioning": false,
  "youtube_url": null
 },
 {
  "name": "TRX T-Fly",
  "slug": "trx-t-fly",
  "category": "trx",
  "equipment_category": "trx",
  "tags": [],
  "muscles": "Rear shoulders, upper back",
  "description": "Face the anchor, lean back with straight arms, then open your arms out to your sides in a T to pull your body up. It works the upper back and rear shoulders, which most people need more of.",
  "tips": [
   "Face the anchor, straps mid-length, palms facing each other.",
   "Lean back with straight arms and a straight body.",
   "Keep your arms straight and open them out to the sides at shoulder height.",
   "Squeeze your shoulder blades together at the top.",
   "Lower slowly."
  ],
  "scaling_options": "[{\"level\": \"beginner\", \"movement\": \"TRX T-fly, upright\", \"notes\": \"Stand nearly straight up.\"}, {\"level\": \"scaled\", \"movement\": \"TRX face pulls\", \"notes\": \"Bend the elbows and pull to your face.\"}, {\"level\": \"rx\", \"movement\": \"TRX T-fly\", \"notes\": \"A moderate lean, arms straight.\"}]",
  "common_faults": "[{\"mistake\": \"Bending the elbows\", \"fix\": \"Keep your arms nearly straight.\"}, {\"mistake\": \"Shrugging\", \"fix\": \"Keep your shoulders down.\"}, {\"mistake\": \"Hips sagging\", \"fix\": \"Squeeze your glutes.\"}]",
  "equipment": [
   "trx"
  ],
  "daily_wod_eligible": true,
  "timed": false,
  "beginner_reps": [
   6,
   8
  ],
  "intermediate_reps": [
   8,
   10
  ],
  "advanced_reps": [
   10,
   12
  ],
  "wod_tip": "Straight arms, open into a T",
  "muscle_groups": [
   "back",
   "shoulders"
  ],
  "warmup_eligible": false,
  "movement_pattern": "pull",
  "tabata_suitable": false,
  "body_area": "upper",
  "muscle_main": [
   "upper-back",
   "shoulders"
  ],
  "muscle_secondary": [
   "core"
  ],
  "conditioning": false,
  "youtube_url": null
 },
 {
  "name": "TRX Power Pull",
  "slug": "trx-power-pull",
  "category": "trx",
  "equipment_category": "trx",
  "tags": [],
  "muscles": "Lats, upper back, obliques, biceps",
  "description": "A one-arm row with a twist. Hold one handle, lean back and let your body rotate open toward the floor, then pull and turn back to face the anchor, reaching your free arm forward. It trains pulling and rotation together.",
  "tips": [
   "Loop one handle through the other so you hold a single handle; straps mid-length.",
   "Face the anchor, hold the handle in one hand, lean back with a straight body.",
   "Let your body rotate open, free arm reaching down and back toward the floor.",
   "Pull the handle to your ribs as you turn back, free arm reaching toward the anchor.",
   "Do all reps on one side, then switch."
  ],
  "scaling_options": "[{\"level\": \"beginner\", \"movement\": \"TRX rows, upright\", \"notes\": \"Two hands, no twist.\"}, {\"level\": \"scaled\", \"movement\": \"TRX power pull, upright\", \"notes\": \"One hand, standing more upright.\"}, {\"level\": \"rx\", \"movement\": \"TRX power pull\", \"notes\": \"A steeper lean with full rotation.\"}]",
  "common_faults": "[{\"mistake\": \"Hips twisting away from the shoulders\", \"fix\": \"Turn your whole body as one piece.\"}, {\"mistake\": \"Shrugging\", \"fix\": \"Keep your shoulder down.\"}, {\"mistake\": \"Rushing the lowering\", \"fix\": \"Lower slowly as you rotate open.\"}]",
  "equipment": [
   "trx"
  ],
  "daily_wod_eligible": true,
  "timed": false,
  "beginner_reps": [
   5,
   6
  ],
  "intermediate_reps": [
   6,
   8
  ],
  "advanced_reps": [
   8,
   10
  ],
  "wod_tip": "Rotate open, pull and turn back",
  "muscle_groups": [
   "back",
   "core",
   "arms"
  ],
  "warmup_eligible": false,
  "movement_pattern": "pull",
  "tabata_suitable": false,
  "body_area": "upper",
  "muscle_main": [
   "lats",
   "upper-back",
   "core"
  ],
  "muscle_secondary": [
   "biceps",
   "shoulders"
  ],
  "conditioning": false,
  "youtube_url": null
 },
 {
  "name": "TRX Lateral Lunge",
  "slug": "trx-lateral-lunge",
  "category": "trx",
  "equipment_category": "trx",
  "tags": [],
  "muscles": "Quads, glutes, inner thighs",
  "description": "Face the anchor holding the handles, step wide to one side and sit back into that hip with the other leg straight, then push back to the middle. The straps help you balance and sit deeper.",
  "tips": [
   "Face the anchor, straps mid-length, arms out in front.",
   "Step wide to one side.",
   "Sit your hips back into that side, keeping the other leg straight.",
   "Keep your chest up and both feet flat.",
   "Push back to standing. Alternate sides, or do all reps on one side."
  ],
  "scaling_options": "[{\"level\": \"beginner\", \"movement\": \"TRX lateral lunge, shallow\", \"notes\": \"Sit only partway down.\"}, {\"level\": \"scaled\", \"movement\": \"TRX lateral lunge\", \"notes\": \"Deep, straps for balance.\"}, {\"level\": \"rx\", \"movement\": \"TRX lateral lunge, light grip\", \"notes\": \"Barely touch the straps.\"}]",
  "common_faults": "[{\"mistake\": \"Knee caving in\", \"fix\": \"Keep the bent knee over your toes.\"}, {\"mistake\": \"Heel lifting\", \"fix\": \"Sit back and keep the foot flat.\"}, {\"mistake\": \"Pulling on the straps\", \"fix\": \"Use them for balance only.\"}]",
  "equipment": [
   "trx"
  ],
  "daily_wod_eligible": true,
  "timed": false,
  "beginner_reps": [
   6,
   8
  ],
  "intermediate_reps": [
   8,
   10
  ],
  "advanced_reps": [
   10,
   12
  ],
  "wod_tip": "Step wide, sit into one hip",
  "muscle_groups": [
   "legs",
   "glutes",
   "inner-thighs"
  ],
  "warmup_eligible": false,
  "movement_pattern": "squat",
  "tabata_suitable": false,
  "body_area": "lower",
  "muscle_main": [
   "quads",
   "glutes"
  ],
  "muscle_secondary": [
   "hamstrings"
  ],
  "conditioning": false,
  "youtube_url": null
 },
 {
  "name": "TRX Sprinter Start",
  "slug": "trx-sprinter-start",
  "category": "trx",
  "equipment_category": "trx",
  "tags": [],
  "muscles": "Quads, glutes, hip flexors, core",
  "description": "Face away from the anchor with the handles at your shoulders and lean forward into a sprinter's start, one foot back. Drive the back knee up as you push onto the toes of your front foot, then step back. Strong and quick, it builds single-leg power.",
  "tips": [
   "Face away from the anchor, straps mid-length, hands at your shoulders, arms bent.",
   "Lean forward and step one foot back, like a sprinter in the blocks.",
   "Drive the back knee up and rise onto the toes of your front foot.",
   "Step back down with control.",
   "Do all reps on one side, then switch."
  ],
  "scaling_options": "[{\"level\": \"beginner\", \"movement\": \"TRX sprinter start, slow\", \"notes\": \"Stand more upright and move slowly.\"}, {\"level\": \"scaled\", \"movement\": \"TRX sprinter start\", \"notes\": \"A forward lean, quick knee drive.\"}, {\"level\": \"rx\", \"movement\": \"TRX sprinter start with a hop\", \"notes\": \"Hop off the front foot at the top.\"}]",
  "common_faults": "[{\"mistake\": \"Straps slipping off your shoulders\", \"fix\": \"Keep your elbows bent and hands by your shoulders.\"}, {\"mistake\": \"Leaning back\", \"fix\": \"Keep your body leaning forward the whole time.\"}, {\"mistake\": \"Short knee drive\", \"fix\": \"Bring the knee up to hip height.\"}]",
  "equipment": [
   "trx"
  ],
  "daily_wod_eligible": true,
  "timed": false,
  "beginner_reps": [
   6,
   8
  ],
  "intermediate_reps": [
   8,
   10
  ],
  "advanced_reps": [
   10,
   12
  ],
  "wod_tip": "Lean in, drive the knee up",
  "muscle_groups": [
   "legs",
   "glutes",
   "hips"
  ],
  "warmup_eligible": false,
  "movement_pattern": "squat",
  "tabata_suitable": false,
  "body_area": "lower",
  "muscle_main": [
   "quads",
   "glutes",
   "hip-flexors"
  ],
  "muscle_secondary": [
   "core",
   "calves"
  ],
  "conditioning": true,
  "youtube_url": null
 },
 {
  "name": "TRX Squat Row",
  "slug": "trx-squat-row",
  "category": "trx",
  "equipment_category": "trx",
  "tags": [],
  "muscles": "Quads, glutes, lats, upper back",
  "description": "Face the anchor and sit into a squat with your arms straight, then stand up and pull straight into a row at the top. One move that works legs and back together, good for conditioning.",
  "tips": [
   "Face the anchor, straps mid-length, arms straight.",
   "Sit into a deep squat, chest up, heels down.",
   "Stand up and, as your legs straighten, row your hands to your ribs.",
   "Straighten your arms as you sit back down.",
   "Keep it smooth: one flowing rep."
  ],
  "scaling_options": "[{\"level\": \"beginner\", \"movement\": \"TRX squats\", \"notes\": \"Squat only, no row.\"}, {\"level\": \"scaled\", \"movement\": \"TRX squat row\", \"notes\": \"Full squat, row at the top.\"}, {\"level\": \"rx\", \"movement\": \"TRX squat row, steeper\", \"notes\": \"Walk your feet in for more lean on the row.\"}]",
  "common_faults": "[{\"mistake\": \"Rowing too early\", \"fix\": \"Stand up first, then row.\"}, {\"mistake\": \"Heels lifting\", \"fix\": \"Sit back and push through your heels.\"}, {\"mistake\": \"Shrugging on the row\", \"fix\": \"Shoulders down, squeeze your shoulder blades.\"}]",
  "equipment": [
   "trx"
  ],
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
  "wod_tip": "Squat, stand, row",
  "muscle_groups": [
   "legs",
   "back",
   "full"
  ],
  "warmup_eligible": false,
  "movement_pattern": "fullbody",
  "tabata_suitable": true,
  "body_area": "full",
  "muscle_main": [
   "quads",
   "glutes",
   "lats"
  ],
  "muscle_secondary": [
   "upper-back",
   "biceps"
  ],
  "conditioning": false,
  "youtube_url": null
 },
 {
  "name": "TRX Fallout",
  "slug": "trx-fallout",
  "category": "trx",
  "equipment_category": "trx",
  "tags": [],
  "muscles": "Abs, lats, shoulders",
  "description": "Face away from the anchor with the straps fully lengthened and your arms straight in front. Keeping your body straight, lean forward as your arms rise overhead, then pull back to the start. It works the core like an ab-wheel rollout.",
  "tips": [
   "Face away from the anchor, straps fully lengthened, arms straight at chest height.",
   "Body straight from head to heels, abs tight.",
   "Lean forward as your straight arms rise overhead.",
   "Go only as far as you can without your lower back arching.",
   "Pull your arms back down to return."
  ],
  "scaling_options": "[{\"level\": \"beginner\", \"movement\": \"TRX fallout, upright\", \"notes\": \"Stand nearly straight, small range.\"}, {\"level\": \"scaled\", \"movement\": \"TRX fallout\", \"notes\": \"A moderate lean, arms to overhead.\"}, {\"level\": \"rx\", \"movement\": \"TRX fallout, deep\", \"notes\": \"Feet back for a steeper lean.\"}]",
  "common_faults": "[{\"mistake\": \"Lower back arching\", \"fix\": \"Shorten the range and squeeze your glutes.\"}, {\"mistake\": \"Bending at the hips\", \"fix\": \"Keep your body straight like a plank.\"}, {\"mistake\": \"Bending the elbows\", \"fix\": \"Keep your arms straight.\"}]",
  "equipment": [
   "trx"
  ],
  "daily_wod_eligible": true,
  "timed": false,
  "beginner_reps": [
   5,
   6
  ],
  "intermediate_reps": [
   8,
   10
  ],
  "advanced_reps": [
   10,
   12
  ],
  "wod_tip": "Straight body, arms overhead",
  "muscle_groups": [
   "core",
   "shoulders",
   "back"
  ],
  "warmup_eligible": false,
  "movement_pattern": "core",
  "tabata_suitable": false,
  "body_area": "core",
  "muscle_main": [
   "core",
   "lats"
  ],
  "muscle_secondary": [
   "shoulders"
  ],
  "conditioning": false,
  "youtube_url": null
 },
 {
  "name": "TRX Body Saw",
  "slug": "trx-body-saw",
  "category": "trx",
  "equipment_category": "trx",
  "tags": [],
  "muscles": "Abs, shoulders",
  "description": "A forearm plank with your feet in the foot cradles. Rock your body forward and back from your shoulders, like a saw, while keeping it straight. Small moves, very hard on the core.",
  "tips": [
   "Foot cradles about 30 cm (12 in) off the floor, feet in.",
   "Forearm plank, elbows under your shoulders.",
   "Push your body back so your shoulders move behind your elbows.",
   "Pull forward again past your elbows.",
   "Keep your hips level the whole time."
  ],
  "scaling_options": "[{\"level\": \"beginner\", \"movement\": \"TRX plank\", \"notes\": \"Hold still instead of rocking.\"}, {\"level\": \"scaled\", \"movement\": \"TRX body saw, small range\", \"notes\": \"Rock only a few inches.\"}, {\"level\": \"rx\", \"movement\": \"TRX body saw\", \"notes\": \"Full range, hips level.\"}]",
  "common_faults": "[{\"mistake\": \"Hips piking up\", \"fix\": \"Keep your body straight; shorten the range.\"}, {\"mistake\": \"Lower back sagging\", \"fix\": \"Squeeze your glutes and brace.\"}, {\"mistake\": \"Moving too fast\", \"fix\": \"Slow, controlled rocks.\"}]",
  "equipment": [
   "trx"
  ],
  "daily_wod_eligible": true,
  "timed": false,
  "beginner_reps": [
   6,
   8
  ],
  "intermediate_reps": [
   8,
   10
  ],
  "advanced_reps": [
   10,
   15
  ],
  "wod_tip": "Rock from the shoulders, hips level",
  "muscle_groups": [
   "core",
   "shoulders"
  ],
  "warmup_eligible": false,
  "movement_pattern": "core",
  "tabata_suitable": false,
  "body_area": "core",
  "muscle_main": [
   "core"
  ],
  "muscle_secondary": [
   "shoulders"
  ],
  "conditioning": false,
  "youtube_url": null
 },
 {
  "name": "TRX Oblique Crunch",
  "slug": "trx-oblique-crunch",
  "category": "trx",
  "equipment_category": "trx",
  "tags": [],
  "muscles": "Obliques, abs, hip flexors",
  "description": "A knee tuck with a twist. From a high plank with your feet in the foot cradles, pull both knees toward one elbow, return to the plank, then go to the other side.",
  "tips": [
   "Foot cradles about 30 cm (12 in) off the floor, feet in, high plank.",
   "Pull both knees toward your right elbow, twisting at the hips.",
   "Push back to a straight plank.",
   "Pull both knees toward your left elbow.",
   "Each side counts as one rep."
  ],
  "scaling_options": "[{\"level\": \"beginner\", \"movement\": \"Floor cross-body mountain climbers\", \"notes\": \"One knee toward the opposite elbow, feet on the floor.\"}, {\"level\": \"scaled\", \"movement\": \"TRX knee tucks\", \"notes\": \"Straight in, no twist.\"}, {\"level\": \"rx\", \"movement\": \"TRX oblique crunch\", \"notes\": \"Both knees to each side, straight plank between.\"}]",
  "common_faults": "[{\"mistake\": \"Hips sagging in the plank\", \"fix\": \"Brace your abs between reps.\"}, {\"mistake\": \"Shoulders drifting behind the hands\", \"fix\": \"Keep your shoulders over your wrists.\"}, {\"mistake\": \"Swinging\", \"fix\": \"Pause in the plank each rep.\"}]",
  "equipment": [
   "trx"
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
   16
  ],
  "wod_tip": "Knees to one elbow, then the other",
  "muscle_groups": [
   "core",
   "hips"
  ],
  "warmup_eligible": false,
  "movement_pattern": "core",
  "tabata_suitable": false,
  "body_area": "core",
  "muscle_main": [
   "core",
   "hip-flexors"
  ],
  "muscle_secondary": [
   "shoulders"
  ],
  "conditioning": false,
  "youtube_url": null
 },
 {
  "name": "TRX I-Raise",
  "slug": "trx-i-raise",
  "category": "trx",
  "equipment_category": "trx",
  "tags": [],
  "muscles": "Rear shoulders, upper back, lower traps",
  "description": "Face the anchor, lean back with straight arms, then raise both arms straight overhead in an I, close to your ears, to pull your body up. The narrowest and hardest of the I, Y and T raises.",
  "tips": [
   "Face the anchor, straps mid-length, palms facing each other.",
   "Lean back with straight arms and a straight body.",
   "Keep your arms straight and raise them overhead, close to your ears.",
   "Keep your ribs down; don't arch your back.",
   "Lower slowly. Stand nearly upright: this one is hard."
  ],
  "scaling_options": "[{\"level\": \"beginner\", \"movement\": \"TRX I-raise, upright\", \"notes\": \"Stand nearly straight up.\"}, {\"level\": \"scaled\", \"movement\": \"TRX Y-fly\", \"notes\": \"Raise your arms wider, into a Y.\"}, {\"level\": \"rx\", \"movement\": \"TRX I-raise\", \"notes\": \"A moderate lean, arms straight overhead.\"}]",
  "common_faults": "[{\"mistake\": \"Arching your back\", \"fix\": \"Squeeze your glutes and keep your ribs down.\"}, {\"mistake\": \"Bending the elbows\", \"fix\": \"Keep your arms straight; stand more upright if needed.\"}, {\"mistake\": \"Shrugging\", \"fix\": \"Pull your shoulders down as your arms rise.\"}]",
  "equipment": [
   "trx"
  ],
  "daily_wod_eligible": true,
  "timed": false,
  "beginner_reps": [
   5,
   6
  ],
  "intermediate_reps": [
   6,
   8
  ],
  "advanced_reps": [
   8,
   10
  ],
  "wod_tip": "Straight arms overhead, ribs down",
  "muscle_groups": [
   "shoulders",
   "back",
   "traps"
  ],
  "warmup_eligible": false,
  "movement_pattern": "pull",
  "tabata_suitable": false,
  "body_area": "upper",
  "muscle_main": [
   "shoulders",
   "upper-back"
  ],
  "muscle_secondary": [
   "core"
  ],
  "conditioning": false,
  "youtube_url": null
 },
 {
  "name": "TRX High Row",
  "slug": "trx-high-row",
  "category": "trx",
  "equipment_category": "trx",
  "tags": [],
  "muscles": "Upper back, rear shoulders, biceps",
  "description": "A row with your palms down and elbows lifted to shoulder height, pulling your hands toward your chest. It works the upper back more than a regular row.",
  "tips": [
   "Face the anchor, straps mid-length, palms facing down.",
   "Lean back with straight arms and a straight body.",
   "Pull your hands toward your chest with your elbows out at shoulder height.",
   "Squeeze your shoulder blades together at the top.",
   "Lower slowly."
  ],
  "scaling_options": "[{\"level\": \"beginner\", \"movement\": \"TRX high row, upright\", \"notes\": \"Stand nearly straight up.\"}, {\"level\": \"scaled\", \"movement\": \"TRX high row, moderate lean\", \"notes\": \"Lean back to about 45 degrees.\"}, {\"level\": \"rx\", \"movement\": \"TRX high row, steep\", \"notes\": \"Walk your feet in for more lean.\"}]",
  "common_faults": "[{\"mistake\": \"Elbows dropping\", \"fix\": \"Keep your elbows at shoulder height.\"}, {\"mistake\": \"Hips sagging\", \"fix\": \"Squeeze your glutes.\"}, {\"mistake\": \"Shrugging\", \"fix\": \"Keep your shoulders down.\"}]",
  "equipment": [
   "trx"
  ],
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
  "wod_tip": "Palms down, elbows high, pull to chest",
  "muscle_groups": [
   "back",
   "shoulders"
  ],
  "warmup_eligible": false,
  "movement_pattern": "pull",
  "tabata_suitable": true,
  "body_area": "upper",
  "muscle_main": [
   "upper-back",
   "shoulders"
  ],
  "muscle_secondary": [
   "biceps",
   "core"
  ],
  "conditioning": false,
  "youtube_url": null
 },
 {
  "name": "TRX Hip Hinge",
  "slug": "trx-hip-hinge",
  "category": "trx",
  "equipment_category": "trx",
  "tags": [],
  "muscles": "Hamstrings, glutes, lower back",
  "description": "Face the anchor holding the handles with straight arms. Push your hips back and lower your chest with a flat back, then drive your hips forward to stand tall. The straps let you practice the deadlift pattern safely.",
  "tips": [
   "Face the anchor, straps mid-length, arms straight.",
   "Soft knees, flat back.",
   "Push your hips back as your chest lowers and your arms rise in front.",
   "Go until you feel a stretch in your hamstrings.",
   "Squeeze your glutes and drive your hips forward to stand tall."
  ],
  "scaling_options": "[{\"level\": \"beginner\", \"movement\": \"TRX hip hinge, small range\", \"notes\": \"Hinge only partway down.\"}, {\"level\": \"scaled\", \"movement\": \"TRX hip hinge\", \"notes\": \"Full hinge with a flat back.\"}, {\"level\": \"rx\", \"movement\": \"TRX single-leg hip hinge\", \"notes\": \"One leg reaches back as you hinge.\"}]",
  "common_faults": "[{\"mistake\": \"Rounding your back\", \"fix\": \"Keep your chest proud; only go as low as your back stays flat.\"}, {\"mistake\": \"Squatting\", \"fix\": \"Hips go back, not down.\"}, {\"mistake\": \"Pulling with the arms\", \"fix\": \"Arms stay straight; your hips do the work.\"}]",
  "equipment": [
   "trx"
  ],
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
  "wod_tip": "Hips back, flat back, stand tall",
  "muscle_groups": [
   "hamstrings",
   "glutes",
   "back"
  ],
  "warmup_eligible": false,
  "movement_pattern": "hinge",
  "tabata_suitable": false,
  "body_area": "lower",
  "muscle_main": [
   "hamstrings",
   "glutes"
  ],
  "muscle_secondary": [
   "lower-back",
   "core"
  ],
  "conditioning": false,
  "youtube_url": null
 },
 {
  "name": "TRX Hamstring Runner",
  "slug": "trx-hamstring-runner",
  "category": "trx",
  "equipment_category": "trx",
  "tags": [],
  "muscles": "Hamstrings, glutes, core",
  "description": "Lie on your back with your heels in the foot cradles and hips lifted, then curl one heel toward your glutes as the other leg straightens, switching back and forth like running. Harder on each leg than a two-leg curl.",
  "tips": [
   "Foot cradles about 20 cm (8 in) off the floor, lie on your back under the anchor.",
   "Heels in the cradles, lift your hips into a bridge.",
   "Curl one heel toward your glutes while the other leg stays straight.",
   "Switch legs smoothly, keeping your hips up.",
   "Each curl counts as one rep."
  ],
  "scaling_options": "[{\"level\": \"beginner\", \"movement\": \"TRX hip press\", \"notes\": \"Hold the bridge and lift up and down.\"}, {\"level\": \"scaled\", \"movement\": \"TRX hamstring curls\", \"notes\": \"Both legs curl together.\"}, {\"level\": \"rx\", \"movement\": \"TRX hamstring runner\", \"notes\": \"Alternate legs, hips up the whole time.\"}]",
  "common_faults": "[{\"mistake\": \"Hips dropping\", \"fix\": \"Squeeze your glutes; slow down.\"}, {\"mistake\": \"Straps swinging\", \"fix\": \"Keep your knees close and move steadily.\"}, {\"mistake\": \"Cramping\", \"fix\": \"Normal at first. Rest, then do fewer reps.\"}]",
  "equipment": [
   "trx"
  ],
  "daily_wod_eligible": true,
  "timed": false,
  "beginner_reps": [
   8,
   10
  ],
  "intermediate_reps": [
   10,
   16
  ],
  "advanced_reps": [
   16,
   20
  ],
  "wod_tip": "Hips up, alternate heels",
  "muscle_groups": [
   "hamstrings",
   "glutes",
   "legs"
  ],
  "warmup_eligible": false,
  "movement_pattern": "hinge",
  "tabata_suitable": false,
  "body_area": "lower",
  "muscle_main": [
   "hamstrings",
   "glutes"
  ],
  "muscle_secondary": [
   "core"
  ],
  "conditioning": false,
  "youtube_url": null
 },
 {
  "name": "TRX Crossing Balance Lunge",
  "slug": "trx-crossing-balance-lunge",
  "category": "trx",
  "equipment_category": "trx",
  "tags": [],
  "muscles": "Glutes, quads, outer hips, balance",
  "description": "Face the anchor holding the handles. Step one leg back and behind the other, like a curtsy, and lower into a lunge, then stand up. It works the outer hip and balance more than a straight lunge.",
  "tips": [
   "Face the anchor, straps mid-length, arms out in front.",
   "Step your right foot back and behind your left.",
   "Lower into a lunge, keeping your front knee over your ankle and your hips square.",
   "Push through your front heel to stand up.",
   "Do all reps on one side, then switch."
  ],
  "scaling_options": "[{\"level\": \"beginner\", \"movement\": \"TRX reverse lunge\", \"notes\": \"Step straight back instead of across.\"}, {\"level\": \"scaled\", \"movement\": \"TRX crossing balance lunge, partial depth\", \"notes\": \"Lower only partway.\"}, {\"level\": \"rx\", \"movement\": \"TRX crossing balance lunge\", \"notes\": \"Full depth, light grip.\"}]",
  "common_faults": "[{\"mistake\": \"Front knee caving in\", \"fix\": \"Push the front knee out over your toes.\"}, {\"mistake\": \"Hips twisting\", \"fix\": \"Keep your hips facing the anchor.\"}, {\"mistake\": \"Pulling on the straps\", \"fix\": \"Use them for balance only.\"}]",
  "equipment": [
   "trx"
  ],
  "daily_wod_eligible": true,
  "timed": false,
  "beginner_reps": [
   6,
   8
  ],
  "intermediate_reps": [
   8,
   10
  ],
  "advanced_reps": [
   10,
   12
  ],
  "wod_tip": "Step back and across, hips square",
  "muscle_groups": [
   "legs",
   "glutes",
   "hips"
  ],
  "warmup_eligible": false,
  "movement_pattern": "squat",
  "tabata_suitable": false,
  "body_area": "lower",
  "muscle_main": [
   "glutes",
   "quads"
  ],
  "muscle_secondary": [
   "hamstrings",
   "core"
  ],
  "conditioning": false,
  "youtube_url": null
 },
 {
  "name": "TRX Calf Raise",
  "slug": "trx-calf-raise",
  "category": "trx",
  "equipment_category": "trx",
  "tags": [],
  "muscles": "Calves",
  "description": "Face the anchor holding the handles and lean back a little, then rise onto the balls of your feet and lower slowly. The straps let you lean and balance, so you can go higher and slower than a free-standing calf raise.",
  "tips": [
   "Face the anchor, straps mid-length, arms straight, a slight lean back.",
   "Feet hip-width apart.",
   "Rise as high as you can onto the balls of your feet.",
   "Pause at the top.",
   "Lower slowly until your heels touch."
  ],
  "scaling_options": "[{\"level\": \"beginner\", \"movement\": \"TRX calf raise, upright\", \"notes\": \"Stand straight up, both legs.\"}, {\"level\": \"scaled\", \"movement\": \"TRX calf raise, lean\", \"notes\": \"Lean back a little more.\"}, {\"level\": \"rx\", \"movement\": \"TRX single-leg calf raise\", \"notes\": \"One foot at a time.\"}]",
  "common_faults": "[{\"mistake\": \"Bouncing\", \"fix\": \"Pause at the top and lower slowly.\"}, {\"mistake\": \"Short range\", \"fix\": \"Rise all the way up every rep.\"}, {\"mistake\": \"Bending the knees\", \"fix\": \"Keep your legs straight.\"}]",
  "equipment": [
   "trx"
  ],
  "daily_wod_eligible": true,
  "timed": false,
  "beginner_reps": [
   12,
   15
  ],
  "intermediate_reps": [
   15,
   20
  ],
  "advanced_reps": [
   20,
   25
  ],
  "wod_tip": "All the way up, slow down",
  "muscle_groups": [
   "calves",
   "legs"
  ],
  "warmup_eligible": false,
  "movement_pattern": "squat",
  "tabata_suitable": false,
  "body_area": "lower",
  "muscle_main": [
   "calves"
  ],
  "muscle_secondary": [
   "core"
  ],
  "conditioning": false,
  "youtube_url": null
 },
 {
  "name": "TRX Side Plank Hip Drops",
  "slug": "trx-side-plank-hip-drops",
  "category": "trx",
  "equipment_category": "trx",
  "tags": [],
  "muscles": "Obliques, abs, hips",
  "description": "From a side plank with your feet in the foot cradles, lower your hips toward the floor and lift them back up past straight. It turns the side plank into a moving rep.",
  "tips": [
   "Foot cradles about 20 cm (8 in) off the floor.",
   "Side plank on your forearm, feet in the cradles, elbow under your shoulder.",
   "Lower your hips toward the floor.",
   "Lift them back up a little past a straight line.",
   "Do all reps on one side, then switch."
  ],
  "scaling_options": "[{\"level\": \"beginner\", \"movement\": \"Floor side plank hip drops\", \"notes\": \"Feet on the floor, bottom knee down if needed.\"}, {\"level\": \"scaled\", \"movement\": \"TRX side plank\", \"notes\": \"Hold still instead.\"}, {\"level\": \"rx\", \"movement\": \"TRX side plank hip drops\", \"notes\": \"Full range, feet in the cradles.\"}]",
  "common_faults": "[{\"mistake\": \"Hips rolling forward\", \"fix\": \"Keep your hips stacked.\"}, {\"mistake\": \"Shoulder sinking\", \"fix\": \"Push the floor away with your elbow.\"}, {\"mistake\": \"Rushing\", \"fix\": \"Move slowly and keep the straps still.\"}]",
  "equipment": [
   "trx"
  ],
  "daily_wod_eligible": true,
  "timed": false,
  "beginner_reps": [
   6,
   8
  ],
  "intermediate_reps": [
   8,
   10
  ],
  "advanced_reps": [
   10,
   12
  ],
  "wod_tip": "Drop and lift, hips stacked",
  "muscle_groups": [
   "core",
   "hips"
  ],
  "warmup_eligible": false,
  "movement_pattern": "core",
  "tabata_suitable": false,
  "body_area": "core",
  "muscle_main": [
   "core"
  ],
  "muscle_secondary": [
   "shoulders",
   "glutes"
  ],
  "conditioning": false,
  "youtube_url": null
 },
 {
  "name": "TRX Burpee",
  "slug": "trx-burpee",
  "category": "trx",
  "equipment_category": "trx",
  "tags": [],
  "muscles": "Full body: legs, chest, core, heart and lungs",
  "description": "A one-leg burpee with your back foot in the foot cradle. Squat down and plant your hands, kick the free leg back into a plank, do a push-up, jump the free foot back in, and stand. Hard and very good for conditioning.",
  "tips": [
   "Loop one handle through the other so there's one foot cradle, about knee height.",
   "Face away from the anchor, top of your back foot in the cradle.",
   "Squat down on your front leg and plant your hands.",
   "Step the front foot back into a plank (both feet now behind you) and do a push-up.",
   "Bring the front foot back in and stand up on it. Do all reps on one side, then switch."
  ],
  "scaling_options": "[{\"level\": \"beginner\", \"movement\": \"Floor burpees, step back\", \"notes\": \"A normal burpee, stepping back and in.\"}, {\"level\": \"scaled\", \"movement\": \"TRX burpee, no push-up\", \"notes\": \"Skip the push-up.\"}, {\"level\": \"rx\", \"movement\": \"TRX burpee\", \"notes\": \"Push-up included, hop at the top.\"}]",
  "common_faults": "[{\"mistake\": \"Hips sagging in the plank\", \"fix\": \"Brace your abs before the push-up.\"}, {\"mistake\": \"Losing balance standing up\", \"fix\": \"Put your hand on a wall or slow down.\"}, {\"mistake\": \"Front knee caving in\", \"fix\": \"Push the knee out over your toes.\"}]",
  "equipment": [
   "trx"
  ],
  "daily_wod_eligible": true,
  "timed": false,
  "beginner_reps": [
   4,
   6
  ],
  "intermediate_reps": [
   6,
   8
  ],
  "advanced_reps": [
   8,
   10
  ],
  "wod_tip": "One foot in, plank, push-up, stand",
  "muscle_groups": [
   "full",
   "legs",
   "chest",
   "core"
  ],
  "warmup_eligible": false,
  "movement_pattern": "fullbody",
  "tabata_suitable": false,
  "body_area": "full",
  "muscle_main": [
   "quads",
   "chest",
   "core"
  ],
  "muscle_secondary": [
   "glutes",
   "shoulders",
   "triceps"
  ],
  "conditioning": true,
  "youtube_url": null
 }
]
$json$) r
where not exists (select 1 from movements m where m.slug = r.slug);
