// Movements shown on the preview before Rob runs their database update
// (supabase/migrations/20261224_mace_and_tyson.sql). The live site never shows these.
// Temporary: remove this file and its uses before the code goes live.

const DRAFTS: ({ slug: string; name: string; daily_wod_eligible: boolean } & Record<string, unknown>)[] = [
  {
    "name": "Mace Swing",
    "slug": "mace-swing",
    "category": "mace",
    "equipment_category": "mace",
    "tags": [
      "lower",
      "full"
    ],
    "muscles": "Glutes, hamstrings, lower back, grip, core",
    "description": "The two-hand swing works like a kettlebell swing. You hinge at the hips, then snap them forward so the mace or steel club floats up to chest height. The longer handle makes your grip work harder than a kettlebell does.",
    "tips": [
      "Hold the handle with both hands, feet a little wider than your hips.",
      "Push your hips back and let the weight swing between your legs, back flat.",
      "Snap your hips forward and stand tall. Your arms only guide the weight.",
      "Stop at chest height, then let it fall back into the next hinge.",
      "If yours is adjustable, check that every section is screwed tight before you start."
    ],
    "scaling_options": "[{\"level\": \"beginner\", \"movement\": \"Mace deadlift\", \"notes\": \"Learn the hip hinge before you swing.\"}, {\"level\": \"scaled\", \"movement\": \"Mace swing, light\", \"notes\": \"Lightest setting, swinging to waist height.\"}, {\"level\": \"rx\", \"movement\": \"Mace swing\", \"notes\": \"To chest height, hips doing the work.\"}]",
    "common_faults": "[{\"mistake\": \"Squatting the swing\", \"fix\": \"Send your hips back, not down.\"}, {\"mistake\": \"Lifting with your arms\", \"fix\": \"Keep your arms loose and let your hips throw the weight.\"}]",
    "equipment": [
      "mace"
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
    "wod_tip": "Hips back, then snap. Stop at chest height.",
    "muscle_groups": [
      "hips",
      "hamstrings",
      "glutes",
      "back",
      "core"
    ],
    "warmup_eligible": false,
    "movement_pattern": "hinge",
    "tabata_suitable": true,
    "body_area": "full",
    "muscle_main": [
      "glutes",
      "hamstrings"
    ],
    "muscle_secondary": [
      "lower-back",
      "forearms",
      "core"
    ],
    "conditioning": true,
    "youtube_url": "https://www.youtube.com/watch?v=9JHFkrjW4_Y"
  },
  {
    "name": "Mace 360",
    "slug": "mace-360",
    "category": "mace",
    "equipment_category": "mace",
    "tags": [
      "upper",
      "pull"
    ],
    "muscles": "Shoulders, upper back, lats, triceps, grip, core",
    "description": "The 360 is the classic mace move: a full circle around your head. The weight drops behind your back, swings across like a pendulum, and comes over the other shoulder to the front. It works your shoulders, upper back and grip. A steel club works too.",
    "tips": [
      "Hold the mace straight up in front of you, hands together near the bottom of the handle.",
      "Tip it over one shoulder and let the weight hang down behind your back.",
      "Let it swing across your back, then pull it over the other shoulder to the front.",
      "Keep your ribs down and your body still. Do half the reps in each direction.",
      "Start with the lightest setting you have, with clear space all around you. If yours is adjustable, check that every section is screwed tight before you start."
    ],
    "scaling_options": "[{\"level\": \"beginner\", \"movement\": \"Slow 360 with no weight\", \"notes\": \"Practice the path with a broomstick or an empty handle.\"}, {\"level\": \"scaled\", \"movement\": \"Mace 360, hands higher\", \"notes\": \"Hands closer to the weight makes it feel lighter.\"}, {\"level\": \"rx\", \"movement\": \"Mace 360\", \"notes\": \"Hands near the end of the handle, smooth circles.\"}]",
    "common_faults": "[{\"mistake\": \"Arching your back\", \"fix\": \"Squeeze your glutes and keep your ribs down.\"}, {\"mistake\": \"Circling too high behind you\", \"fix\": \"Let your elbows bend and point up so the weight can hang low.\"}]",
    "equipment": [
      "mace"
    ],
    "daily_wod_eligible": true,
    "timed": false,
    "beginner_reps": [
      4,
      6
    ],
    "intermediate_reps": [
      6,
      6
    ],
    "advanced_reps": [
      8,
      8
    ],
    "wod_tip": "Light weight. Switch direction each round.",
    "muscle_groups": [
      "shoulders",
      "back",
      "arms",
      "core"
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
      "lats",
      "triceps",
      "forearms",
      "core"
    ],
    "conditioning": false,
    "youtube_url": "https://www.youtube.com/watch?v=WMog8YuuVaM"
  },
  {
    "name": "Mace Shield Cast",
    "slug": "mace-shield-cast",
    "category": "mace",
    "equipment_category": "mace",
    "tags": [
      "upper"
    ],
    "muscles": "Shoulders, triceps, upper back, grip, core",
    "description": "The shield cast moves a mace or steel club in a half circle close behind your head, from one shoulder to the other. Each rep ends with the weight upright in front of your chest. It's a good first step before the 360.",
    "tips": [
      "Hold the handle with both hands in front of your chest, weight pointing straight up.",
      "Lift your elbows and pass the weight over one shoulder and behind your head.",
      "Keep it close as it crosses your upper back, then bring it over the other shoulder.",
      "Stop upright in front of your chest. Go back the other way on the next rep.",
      "Start with the lightest setting you have. If yours is adjustable, check that every section is screwed tight before you start."
    ],
    "scaling_options": "[{\"level\": \"beginner\", \"movement\": \"Shield cast with no weight\", \"notes\": \"Practice with an empty handle or a broomstick.\"}, {\"level\": \"scaled\", \"movement\": \"Shield cast, light\", \"notes\": \"Lightest setting, with a pause in front every rep.\"}, {\"level\": \"rx\", \"movement\": \"Mace shield cast\", \"notes\": \"Smooth from side to side, with a clean stop in front.\"}]",
    "common_faults": "[{\"mistake\": \"Swinging wide\", \"fix\": \"Keep the handle close to your head and shoulders.\"}, {\"mistake\": \"Leaning back\", \"fix\": \"Brace your core and keep your ribs down.\"}]",
    "equipment": [
      "mace"
    ],
    "daily_wod_eligible": true,
    "timed": false,
    "beginner_reps": [
      4,
      6
    ],
    "intermediate_reps": [
      6,
      6
    ],
    "advanced_reps": [
      8,
      8
    ],
    "wod_tip": "Close to your head. Stop in front each rep.",
    "muscle_groups": [
      "shoulders",
      "arms",
      "back",
      "core"
    ],
    "warmup_eligible": false,
    "movement_pattern": "push",
    "tabata_suitable": false,
    "body_area": "upper",
    "muscle_main": [
      "shoulders",
      "triceps"
    ],
    "muscle_secondary": [
      "upper-back",
      "forearms",
      "core"
    ],
    "conditioning": false,
    "youtube_url": "https://www.youtube.com/watch?v=CKMDy9NeA7U"
  },
  {
    "name": "Mace Front Squat",
    "slug": "mace-front-squat",
    "category": "mace",
    "equipment_category": "mace",
    "tags": [
      "lower"
    ],
    "muscles": "Quads, glutes, core",
    "description": "A squat with the mace held across the front of your shoulders. The weight sits on one side, so your core works to keep you level. With a short steel club, hold it upright against your chest instead.",
    "tips": [
      "Hold the mace across the front of your shoulders, hands wide enough to balance it.",
      "Keep your elbows up and your chest tall.",
      "Sit down between your hips, heels flat, knees in line with your toes.",
      "Stand up without letting the heavy side drop.",
      "Switch the heavy side halfway through your reps."
    ],
    "scaling_options": "[{\"level\": \"beginner\", \"movement\": \"Air squat\", \"notes\": \"Get comfortable with the depth first.\"}, {\"level\": \"scaled\", \"movement\": \"Mace front squat, light\", \"notes\": \"Hands closer to the weight so it feels more even.\"}, {\"level\": \"rx\", \"movement\": \"Mace front squat\", \"notes\": \"Heavier setting, hips below your knees.\"}]",
    "common_faults": "[{\"mistake\": \"Tilting to the heavy side\", \"fix\": \"Slow down, brace your core, or slide a hand toward the weight.\"}, {\"mistake\": \"Heels lifting\", \"fix\": \"Sit back a little and press through your whole foot.\"}]",
    "equipment": [
      "mace"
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
    "wod_tip": "Stay level. Switch sides each round.",
    "muscle_groups": [
      "quads",
      "glutes",
      "core"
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
      "core",
      "hamstrings",
      "shoulders"
    ],
    "conditioning": false,
    "youtube_url": "https://www.youtube.com/watch?v=Gx7jk9kxRaQ"
  },
  {
    "name": "Mace Squat to Press",
    "slug": "mace-squat-to-press",
    "category": "mace",
    "equipment_category": "mace",
    "tags": [
      "full",
      "lower",
      "push"
    ],
    "muscles": "Quads, glutes, shoulders, triceps, core",
    "description": "A front squat straight into an overhead press. Your legs start the press and your arms finish it. The uneven weight makes your core work to keep the mace level overhead. A steel club works too: hold it upright and press it up.",
    "tips": [
      "Hold the mace across the front of your shoulders, hands a little wider than your shoulders.",
      "Squat down with your chest tall and heels flat.",
      "Stand up fast and use that drive to press the mace overhead.",
      "Finish with your arms straight and the mace level.",
      "Bring it back to your shoulders, then squat again. Switch the heavy side halfway."
    ],
    "scaling_options": "[{\"level\": \"beginner\", \"movement\": \"Mace front squat, then press\", \"notes\": \"Stand up fully and pause before you press.\"}, {\"level\": \"scaled\", \"movement\": \"Squat to press, light\", \"notes\": \"Use a light setting and a shallower squat.\"}, {\"level\": \"rx\", \"movement\": \"Mace squat to press\", \"notes\": \"One smooth move from the squat to overhead.\"}]",
    "common_faults": "[{\"mistake\": \"Pressing too early\", \"fix\": \"Finish standing before your arms push.\"}, {\"mistake\": \"Arching your back overhead\", \"fix\": \"Squeeze your glutes and keep your ribs down.\"}]",
    "equipment": [
      "mace"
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
    "wod_tip": "Legs start the press. Switch sides each round.",
    "muscle_groups": [
      "quads",
      "glutes",
      "shoulders",
      "core"
    ],
    "warmup_eligible": false,
    "movement_pattern": "fullbody",
    "tabata_suitable": true,
    "body_area": "full",
    "muscle_main": [
      "quads",
      "shoulders"
    ],
    "muscle_secondary": [
      "glutes",
      "triceps",
      "core"
    ],
    "conditioning": true,
    "youtube_url": "https://www.youtube.com/watch?v=XSw1QH36-bs"
  },
  {
    "name": "Mace Lunge and Chop",
    "slug": "mace-lunge-and-chop",
    "category": "mace",
    "equipment_category": "mace",
    "tags": [
      "lower",
      "core"
    ],
    "muscles": "Quads, glutes, obliques, shoulders",
    "description": "Step into a lunge and bring the mace down across your body to the outside of your front leg. It trains your legs while your core turns and slows the weight down. A steel club works too.",
    "tips": [
      "Hold the mace upright at one shoulder, one hand high and one hand low.",
      "Step forward with the opposite leg and lower into a lunge.",
      "Turn and bring the weight down past the outside of your front leg.",
      "Push off your front foot to stand, bringing the mace back to your shoulder.",
      "Do half the reps on one side, then switch your hands and legs."
    ],
    "scaling_options": "[{\"level\": \"beginner\", \"movement\": \"Lunge with a slow twist\", \"notes\": \"No weight. Turn toward your front leg at the bottom.\"}, {\"level\": \"scaled\", \"movement\": \"Lunge and chop, light\", \"notes\": \"Lightest setting and a shorter step.\"}, {\"level\": \"rx\", \"movement\": \"Mace lunge and chop\", \"notes\": \"Back knee close to the floor, weight under control.\"}]",
    "common_faults": "[{\"mistake\": \"Front knee caving in\", \"fix\": \"Keep your knee in line with your toes as you turn.\"}, {\"mistake\": \"Letting the weight pull you over\", \"fix\": \"Go lighter and slow the chop down.\"}]",
    "equipment": [
      "mace"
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
    "wod_tip": "Chop past your front leg. Switch sides each round.",
    "muscle_groups": [
      "quads",
      "glutes",
      "core",
      "shoulders"
    ],
    "warmup_eligible": false,
    "movement_pattern": "squat",
    "tabata_suitable": false,
    "body_area": "full",
    "muscle_main": [
      "quads",
      "glutes",
      "core"
    ],
    "muscle_secondary": [
      "hamstrings",
      "shoulders",
      "upper-back"
    ],
    "conditioning": false,
    "youtube_url": "https://www.youtube.com/watch?v=PLsblWp06Lk"
  },
  {
    "name": "Mace Bent-Over Row",
    "slug": "mace-bent-over-row",
    "category": "mace",
    "equipment_category": "mace",
    "tags": [
      "pull"
    ],
    "muscles": "Upper back, lats, biceps, core",
    "description": "A two-hand row with the weight on one side. Your upper back does the pulling while your core stops you from tipping toward the heavy end. A steel club works too.",
    "tips": [
      "Hold the mace with both palms facing you, hands about shoulder width apart.",
      "Push your hips back until your chest is over your toes, back flat.",
      "Pull the handle to your stomach and squeeze your shoulder blades together.",
      "Lower it slowly until your arms are straight, keeping it level.",
      "Switch the heavy side halfway through your reps."
    ],
    "scaling_options": "[{\"level\": \"beginner\", \"movement\": \"Mace row, light\", \"notes\": \"Learn the hinge position first.\"}, {\"level\": \"scaled\", \"movement\": \"Mace row, one hand near the weight\", \"notes\": \"Easier to keep level.\"}, {\"level\": \"rx\", \"movement\": \"Mace bent-over row\", \"notes\": \"Heavier setting, still and level.\"}]",
    "common_faults": "[{\"mistake\": \"Standing up as you pull\", \"fix\": \"Hold your hinge still the whole set.\"}, {\"mistake\": \"One side dropping\", \"fix\": \"Slide a hand toward the weight, or go lighter.\"}]",
    "equipment": [
      "mace"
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
    "wod_tip": "Back flat, handle level. Switch sides each round.",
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
      "upper-back",
      "lats"
    ],
    "muscle_secondary": [
      "biceps",
      "forearms",
      "core",
      "lower-back"
    ],
    "conditioning": false,
    "youtube_url": "https://www.youtube.com/watch?v=Cd2DD4B0sag"
  },
  {
    "name": "Mace Side Swing",
    "slug": "mace-side-swing",
    "category": "mace",
    "equipment_category": "mace",
    "tags": [
      "core"
    ],
    "muscles": "Obliques, core, hips, shoulders",
    "description": "Swing the mace from side to side in front of you and use your core to slow it down and turn it around. Nothing gets hit: the work is in stopping the weight. A steel club works too.",
    "tips": [
      "Stand with your feet a little wider than your hips, knees soft.",
      "Hold the mace in front of you at about waist height with both hands.",
      "Turn your chest and hips to swing it to one side.",
      "Slow it down with your core, then swing back the other way.",
      "Leave plenty of space on both sides. If yours is adjustable, check that every section is screwed tight before you start."
    ],
    "scaling_options": "[{\"level\": \"beginner\", \"movement\": \"Slow side-to-side turns\", \"notes\": \"Hands close to the weight, small turns.\"}, {\"level\": \"scaled\", \"movement\": \"Mace side swing, light\", \"notes\": \"Lightest setting at an easy pace.\"}, {\"level\": \"rx\", \"movement\": \"Mace side swing\", \"notes\": \"Full turn each way, always under control.\"}]",
    "common_faults": "[{\"mistake\": \"Swinging only with your arms\", \"fix\": \"Turn your chest and hips with the mace.\"}, {\"mistake\": \"Twisting your lower back\", \"fix\": \"Let your back heel lift so your hips can turn.\"}]",
    "equipment": [
      "mace"
    ],
    "daily_wod_eligible": true,
    "timed": false,
    "beginner_reps": [
      10,
      12
    ],
    "intermediate_reps": [
      12,
      16
    ],
    "advanced_reps": [
      16,
      20
    ],
    "wod_tip": "Turn your hips. Count each side as one rep.",
    "muscle_groups": [
      "core",
      "shoulders",
      "glutes"
    ],
    "warmup_eligible": false,
    "movement_pattern": "core",
    "tabata_suitable": true,
    "body_area": "core",
    "muscle_main": [
      "core"
    ],
    "muscle_secondary": [
      "glutes",
      "shoulders",
      "forearms"
    ],
    "conditioning": false,
    "youtube_url": "https://www.youtube.com/watch?v=UtfPF1Rqacs"
  },
  {
    "name": "Tyson Push-Ups",
    "slug": "tyson-push-ups",
    "category": "push",
    "equipment_category": "bodyweight",
    "tags": [],
    "muscles": "Chest, shoulders, triceps, core, quads",
    "description": "A push-up named after Mike Tyson. With your feet against a wall, you do a push-up, then push your hips back toward the wall and slide forward into the next one. It works your chest, shoulders and triceps, and your legs and core join in.",
    "tips": [
      "Start in a push-up position with the bottoms of your feet flat against a wall.",
      "Lower your chest to the floor and press back up, body straight.",
      "Bend your knees and push your hips back toward the wall, hands staying where they are.",
      "Drive forward off the wall, back to a straight body, and go into the next push-up.",
      "No wall? Do them on a floor where your feet won't slip."
    ],
    "scaling_options": "[{\"level\": \"beginner\", \"movement\": \"Tyson push-up from your knees\", \"notes\": \"Push-up on your knees, then sit your hips back to your heels.\"}, {\"level\": \"scaled\", \"movement\": \"Push-up, then rock back\", \"notes\": \"Pause between the push-up and the rock back.\"}, {\"level\": \"rx\", \"movement\": \"Tyson push-up\", \"notes\": \"Feet on the wall, one smooth motion.\"}]",
    "common_faults": "[{\"mistake\": \"Hips sagging\", \"fix\": \"Squeeze your glutes and brace your core in the push-up.\"}, {\"mistake\": \"Skipping the push-up depth\", \"fix\": \"Get your chest close to the floor before you rock back.\"}]",
    "equipment": [],
    "daily_wod_eligible": false,
    "timed": false,
    "beginner_reps": [
      4,
      6
    ],
    "intermediate_reps": [
      8,
      10
    ],
    "advanced_reps": [
      12,
      15
    ],
    "wod_tip": "Push-up, hips back to the wall, drive forward.",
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
      "shoulders",
      "triceps"
    ],
    "muscle_secondary": [
      "core",
      "quads"
    ],
    "conditioning": false,
    "youtube_url": "https://www.youtube.com/watch?v=1JL33sz2z-U"
  }
];

/** The rows from the database plus any drafts it doesn't have yet. */
export function withDrafts<T>(rows: T[] | null, keep: (d: { slug: string; daily_wod_eligible: boolean }) => boolean = () => true): T[] {
  const have = rows ?? [];
  if (process.env.VERCEL_ENV === "production") return have;
  const slugs = new Set(have.map((r) => (r as { slug: string }).slug));
  const extra = DRAFTS.filter((d) => !slugs.has(d.slug) && keep(d)).map((d) => ({ id: d.slug, machine_id: null, machine: null, ...d }));
  return [...have, ...(extra as unknown as T[])];
}
