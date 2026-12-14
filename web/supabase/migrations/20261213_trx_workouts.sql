-- TRX workouts: 10 HomeWODRx Originals that need a suspension trainer and bodyweight
-- (Rob, Dec 13 2026; drafts from the Decision Board, trx-01 to trx-10). They show on /wods/trx
-- through subcategory 'trx'. Run 20261213_trx_movements.sql first so the movement names link.
-- Rob pastes this into the Supabase SQL editor himself. Safe to run twice: existing slugs are skipped.
--
-- Timer notes: the timer runs one movement per EMOM minute, so Push Pull and One Leg at a Time
-- (drafted as every 2 and every 3 minutes) are 12- and 15-minute EMOMs with one move a minute,
-- and Core Cradle's 40 on / 20 off is an EMOM with 40-second holds. Strap Tabata runs each
-- movement's 8 rounds back to back (the drafted alternating pairs aren't a timer option).
insert into benchmark_workouts (name, slug, category, subcategory, format, scheme, duration_estimate, difficulty, body_focus, equipment, scoring_type, description, movements, scoring_notes, scaling_notes, coaching_tips, tips, faqs, youtube_url)
select r.name, r.slug, r.category, r.subcategory, r.format, r.scheme, r.duration_estimate, r.difficulty, r.body_focus, r.equipment, r.scoring_type, r.description, r.movements, r.scoring_notes, r.scaling_notes, r.coaching_tips, r.tips, r.faqs, r.youtube_url
from json_populate_recordset(null::benchmark_workouts, $json$
[
 {
  "name": "Strap Starter",
  "slug": "strap-starter",
  "category": "original",
  "subcategory": "trx",
  "format": "EMOM",
  "scheme": "12-min EMOM · 4 Rounds",
  "duration_estimate": "12 min",
  "difficulty": "beginner",
  "body_focus": "full-body",
  "equipment": [
   "trx"
  ],
  "scoring_type": "reps",
  "description": "Twelve minutes, three movements, one per minute: rows, squats and a plank with your feet in the straps, then rest until the next minute starts.\n\nIt's the place to start if you're new to a suspension trainer. Your body angle sets the difficulty, so you'll learn how far to lean on each move.",
  "movements": [
   {
    "name": "TRX Rows",
    "reps": "10",
    "tip": "Straight body from head to heels. Pull your chest up to your hands."
   },
   {
    "name": "TRX Squats",
    "reps": "10",
    "tip": "Sit back and down, chest up. Use the straps for balance, not to pull."
   },
   {
    "name": "TRX Plank",
    "reps": "30 sec",
    "tip": "Feet in the foot cradles, on your hands. Squeeze your glutes and keep the straps still."
   }
  ],
  "scoring_notes": "No score. Keep at least 15 seconds of rest each minute.",
  "scaling_notes": "Beginner: 8 rows standing nearly upright, 8 squats using the straps for balance, and a 20-second forearm plank on the floor. Harder: 12 rows with your feet walked in, 15 squats with a 2-second pause at the bottom, and a 45-second TRX plank. Straps: mid-length for rows and squats; foot cradles about 30 cm (12 in) off the floor for the plank.",
  "coaching_tips": [
   "Your body angle is the weight: walk in to make it harder, out to make it easier.",
   "Keep at least 15 seconds of rest each minute.",
   "If your hips sag on the plank, put your feet on the floor."
  ],
  "tips": [],
  "faqs": [
   {
    "question": "How do I make it easier or harder?",
    "answer": "Change your body angle. Walk your feet toward the anchor to make rows and curls harder, or away to make them easier. For chest press and triceps, step back to make them harder."
   },
   {
    "question": "Is this a good first TRX workout?",
    "answer": "Yes. It uses three basic moves, and the beginner version keeps every one easy while you learn the straps."
   }
  ],
  "youtube_url": null
 },
 {
  "name": "Push Pull",
  "slug": "push-pull",
  "category": "original",
  "subcategory": "trx",
  "format": "EMOM",
  "scheme": "12-min EMOM · 4 Rounds",
  "duration_estimate": "12 min",
  "difficulty": "beginner",
  "body_focus": "upper-body",
  "equipment": [
   "trx"
  ],
  "scoring_type": "reps",
  "description": "A 12-minute EMOM for the upper body: rows, chest press and face pulls, one per minute, then rest until the next minute.\n\nPulling and pushing take turns, so every muscle gets two minutes to recover. Face pulls round it out for your shoulders and posture.",
  "movements": [
   {
    "name": "TRX Rows",
    "reps": "12",
    "tip": "Shoulder blades back first, then bend your elbows."
   },
   {
    "name": "TRX Chest Press",
    "reps": "12",
    "tip": "Face away from the anchor, straps fully lengthened. Lower your chest between your hands."
   },
   {
    "name": "TRX Face Pulls",
    "reps": "10",
    "tip": "Elbows high and wide, hands finish beside your ears."
   }
  ],
  "scoring_notes": "No score. Every minute should leave at least 15 seconds of rest.",
  "scaling_notes": "Beginner: 8 of each, standing more upright on every move. Harder: 15 of each at a steeper lean, and add 5 TRX Atomic Push-Ups after the chest press in rounds 3 and 4. Straps: mid-length for rows and face pulls, fully lengthened for chest press.",
  "coaching_tips": [
   "Keep a straight line from head to heels on every rep.",
   "If your hips sag, step to a more upright angle.",
   "Move your feet, not the straps, to change the difficulty."
  ],
  "tips": [],
  "faqs": [
   {
    "question": "How do I make it easier or harder?",
    "answer": "Change your body angle. Walk your feet toward the anchor to make rows and curls harder, or away to make them easier. For chest press and triceps, step back to make them harder."
   },
   {
    "question": "Why face pulls?",
    "answer": "They work the upper back and rear shoulders, which balance out all the pressing and help your posture."
   }
  ],
  "youtube_url": null
 },
 {
  "name": "Hang Legs",
  "slug": "hang-legs",
  "category": "original",
  "subcategory": "trx",
  "format": "Circuit",
  "scheme": "3 Rounds",
  "duration_estimate": "15–18 min",
  "difficulty": "intermediate",
  "body_focus": "lower-body",
  "equipment": [
   "trx"
  ],
  "scoring_type": "time",
  "description": "Three rounds for the legs: squats, suspended lunges, hamstring curls and hip press. Rest a minute between rounds.\n\nThe curls and hip press work the back of your legs, which most bodyweight workouts miss. Go for control, not speed.",
  "movements": [
   {
    "name": "TRX Squats",
    "reps": "12",
    "tip": "Sit back, chest up, heels down."
   },
   {
    "name": "TRX Suspended Lunges",
    "reps": "8 each leg",
    "tip": "Back foot rests in the cradle; the front leg does the work."
   },
   {
    "name": "TRX Hamstring Curls",
    "reps": "10",
    "tip": "Hips up the whole time. Curl your heels to your glutes."
   },
   {
    "name": "TRX Hip Press",
    "reps": "12",
    "tip": "Heels down into the straps, squeeze your glutes at the top."
   }
  ],
  "scoring_notes": "Time for 3 rounds. No race: aim for control on every rep.",
  "scaling_notes": "Beginner: 10 squats, 12 reverse lunges holding the handles (no foot in the strap), 8 hamstring curls (or 12 more hip press), 10 hip press. Harder: 4 rounds, 15 squats with a jump on the last 5, 10 suspended lunges each leg, 12 single-leg hamstring curls (6 each leg), 15 hip press. Straps: mid-length for squats; one handle looped through the other for lunges, cradle at knee height; cradles about 20 cm (8 in) off the floor for curls and hip press.",
  "coaching_tips": [
   "On hamstring curls, keep your hips up. If they drop, switch to hip press.",
   "Rest a minute between rounds.",
   "Front knee stays over your ankle on the lunges."
  ],
  "tips": [],
  "faqs": [
   {
    "question": "How do I make it easier or harder?",
    "answer": "Change your body angle. Walk your feet toward the anchor to make rows and curls harder, or away to make them easier. For chest press and triceps, step back to make them harder."
   },
   {
    "question": "My hamstrings cramp. Is that normal?",
    "answer": "Yes, at first. Stop, stretch for a moment, then do fewer reps. It fades after a few sessions."
   }
  ],
  "youtube_url": null
 },
 {
  "name": "Core Cradle",
  "slug": "core-cradle",
  "category": "original",
  "subcategory": "trx",
  "format": "EMOM",
  "scheme": "12-min EMOM · 3 Rounds",
  "duration_estimate": "12 min",
  "difficulty": "intermediate",
  "body_focus": "core",
  "equipment": [
   "trx"
  ],
  "scoring_type": "reps",
  "description": "Twelve minutes of core work with your feet in the straps: 40 seconds of work at the start of each minute, then 20 seconds of rest. Knee tucks, pikes and a side plank on each side.\n\nShort enough to add after another workout.",
  "movements": [
   {
    "name": "TRX Knee Tucks",
    "reps": "40 sec",
    "tip": "High plank, feet in the cradles. Pull your knees to your chest, push back out."
   },
   {
    "name": "TRX Pikes",
    "reps": "40 sec",
    "tip": "Straight legs, lift your hips toward the ceiling."
   },
   {
    "name": "TRX Side Plank",
    "reps": "40 sec, right side",
    "tip": "Hips high and stacked."
   },
   {
    "name": "TRX Side Plank",
    "reps": "40 sec, left side",
    "tip": "Hips high and stacked."
   }
  ],
  "scoring_notes": "No score. Count tucks and pikes if you want a number to beat.",
  "scaling_notes": "Beginner: slow floor mountain climbers for the tucks, a TRX plank on your hands for the pikes, and floor side planks with the bottom knee down. Harder: TRX Atomic Push-Ups in place of tucks, full pikes with hips over shoulders, and side planks with the top leg lifted. Straps: foot cradles about 30 cm (12 in) off the floor.",
  "coaching_tips": [
   "Squeeze your glutes and keep your ribs down.",
   "Shaking is fine; sagging isn't.",
   "Move slowly enough that the straps don't swing."
  ],
  "tips": [],
  "faqs": [
   {
    "question": "Can I add this to another workout?",
    "answer": "Yes. It's 12 minutes, so it fits after a short strength or cardio workout."
   }
  ],
  "youtube_url": null
 },
 {
  "name": "Walk It In",
  "slug": "walk-it-in",
  "category": "original",
  "subcategory": "trx",
  "format": "Circuit",
  "scheme": "5 Rounds",
  "duration_estimate": "15–20 min",
  "difficulty": "beginner",
  "body_focus": "full-body",
  "equipment": [
   "trx"
  ],
  "scoring_type": "reps",
  "description": "Five rounds of rows, chest press and squats. The reps stay the same, but each round you move your feet one shoe length, so every round is harder. Rest a minute between rounds.\n\nOn a suspension trainer your body angle is the weight. This workout makes that your score: how far you moved with good form.",
  "movements": [
   {
    "name": "TRX Rows",
    "reps": "10",
    "tip": "Walk your feet one shoe length toward the anchor each round."
   },
   {
    "name": "TRX Chest Press",
    "reps": "10",
    "tip": "Walk your feet one shoe length back toward the anchor each round."
   },
   {
    "name": "TRX Squats",
    "reps": "10",
    "tip": "Sit back and down, light grip."
   }
  ],
  "scoring_notes": "How many shoe lengths you moved with good form. Write it down and beat it next time.",
  "scaling_notes": "Beginner: 4 rounds, starting nearly upright; stop moving your feet when your form slips and stay at that angle. Harder: 12 of each, and add 6 TRX Atomic Push-Ups in rounds 4 and 5. Straps: mid-length for rows and squats, fully lengthened for chest press. Mark your starting spot with a shoe or tape.",
  "coaching_tips": [
   "Stop moving your feet the round your body stops making a straight line.",
   "Rest a full minute between rounds.",
   "Same reps every round: only the angle changes."
  ],
  "tips": [],
  "faqs": [
   {
    "question": "How do I make it easier or harder?",
    "answer": "Change your body angle. Walk your feet toward the anchor to make rows and curls harder, or away to make them easier. For chest press and triceps, step back to make them harder."
   },
   {
    "question": "How do I track my score?",
    "answer": "Put a shoe or a strip of tape where your feet start. Count how many shoe lengths you moved by the last round you did with good form."
   }
  ],
  "youtube_url": null
 },
 {
  "name": "Tuck and Jump",
  "slug": "tuck-and-jump",
  "category": "original",
  "subcategory": "trx",
  "format": "AMRAP 20",
  "scheme": "AMRAP 20",
  "duration_estimate": "20 min",
  "difficulty": "intermediate",
  "body_focus": "full-body",
  "equipment": [
   "trx"
  ],
  "scoring_type": "rounds_reps",
  "description": "A 20-minute AMRAP: rows, atomic push-ups, jump squats and mountain climbers. Half the moves use the handles and half put your feet in the straps.\n\nSwitching between them takes a few seconds, which is part of the pacing.",
  "movements": [
   {
    "name": "TRX Rows",
    "reps": "10",
    "tip": "Straight body, chest to hands."
   },
   {
    "name": "TRX Atomic Push-Ups",
    "reps": "6",
    "tip": "A push-up, then a knee tuck. Hips stay level."
   },
   {
    "name": "TRX Jump Squats",
    "reps": "10",
    "tip": "Land softly; let the straps lighten the landing."
   },
   {
    "name": "TRX Mountain Climbers",
    "reps": "10",
    "tip": "5 each leg. Hips level, shoulders over hands."
   }
  ],
  "scoring_notes": "Total rounds plus reps. About 6 to 8 rounds is solid for the standard version.",
  "scaling_notes": "Beginner: 10 rows standing more upright, 6 incline push-ups on a bench or counter, 10 TRX Squats with no jump, 10 floor mountain climbers. Harder: 12 rows with your feet walked in, 8 atomic push-ups, 12 jump squats, 20 mountain climbers. Straps: mid-length for rows and jump squats; foot cradles about 30 cm (12 in) off the floor for push-ups and climbers.",
  "coaching_tips": [
   "Land jump squats softly.",
   "Slow down if your hips sag on the push-ups.",
   "Keep moving: change straps at a walk, not a sprint."
  ],
  "tips": [],
  "faqs": [
   {
    "question": "How do I make it easier or harder?",
    "answer": "Change your body angle. Walk your feet toward the anchor to make rows and curls harder, or away to make them easier. For chest press and triceps, step back to make them harder."
   },
   {
    "question": "Is a good score 6 rounds or more?",
    "answer": "About 6 to 8 rounds is solid for the standard version. Steady rounds matter more than a fast first few."
   }
  ],
  "youtube_url": null
 },
 {
  "name": "One Leg at a Time",
  "slug": "one-leg-at-a-time",
  "category": "original",
  "subcategory": "trx",
  "format": "EMOM",
  "scheme": "15-min EMOM · 5 Rounds",
  "duration_estimate": "15 min",
  "difficulty": "intermediate",
  "body_focus": "lower-body",
  "equipment": [
   "trx"
  ],
  "scoring_type": "reps",
  "description": "A 15-minute EMOM for single-leg strength and balance: single-leg squats, hamstring curls and a side plank on each side, one per minute.\n\nThe straps make a deep single-leg squat, like a pistol, possible for most people. Pull on them a little less each round.",
  "movements": [
   {
    "name": "TRX Single-Leg Squats",
    "reps": "5 each leg",
    "tip": "Light grip, heel down, as deep as you can control."
   },
   {
    "name": "TRX Hamstring Curls",
    "reps": "10",
    "tip": "Hips up the whole time."
   },
   {
    "name": "TRX Side Plank",
    "reps": "20 sec each side",
    "tip": "Hips high and stacked."
   }
  ],
  "scoring_notes": "No score. Use the straps only as much as you need, and a little less each round.",
  "scaling_notes": "Beginner: 10 TRX Squats on two legs, slow; 12 TRX Hip Press; 15-second floor side plank each side. Harder: 8 single-leg squats each leg; 10 single-leg hamstring curls (5 each leg); 30-second TRX side plank each side. Straps: mid-length for squats; foot cradles about 20 cm (8 in) off the floor for curls and side plank.",
  "coaching_tips": [
   "Pull less on the straps as you get stronger.",
   "Knee tracks over your toes on the single-leg squat.",
   "Keep your hips up on every curl."
  ],
  "tips": [],
  "faqs": [
   {
    "question": "I can't do a single-leg squat yet. Is that OK?",
    "answer": "Yes. Do the beginner version on two legs, or squat on one leg only as deep as you can control, holding the straps."
   }
  ],
  "youtube_url": null
 },
 {
  "name": "Arms and Shoulders",
  "slug": "arms-and-shoulders",
  "category": "original",
  "subcategory": "trx",
  "format": "Circuit",
  "scheme": "3 Rounds",
  "duration_estimate": "12–15 min",
  "difficulty": "beginner",
  "body_focus": "upper-body",
  "equipment": [
   "trx"
  ],
  "scoring_type": "time",
  "description": "Three rounds for your arms and shoulders: curls, triceps extensions, Y-fly, face pulls and a plank.\n\nOnly your arms move on each rep; your body stays straight like a plank. Go light on the Y-fly. It's harder than it looks.",
  "movements": [
   {
    "name": "TRX Biceps Curls",
    "reps": "12",
    "tip": "Elbows high and still, curl your hands to your forehead."
   },
   {
    "name": "TRX Triceps Extensions",
    "reps": "12",
    "tip": "Face away from the anchor. Only your elbows bend."
   },
   {
    "name": "TRX Y-Fly",
    "reps": "10",
    "tip": "Straight arms, raise them into a Y. Start nearly upright."
   },
   {
    "name": "TRX Face Pulls",
    "reps": "10",
    "tip": "Elbows high, hands to your ears."
   },
   {
    "name": "TRX Plank",
    "reps": "30 sec",
    "tip": "Feet in the cradles, straight line, straps still."
   }
  ],
  "scoring_notes": "No score. Rest as needed between rounds.",
  "scaling_notes": "Beginner: 10 of each at a more upright angle and a 20-second forearm plank on the floor. Harder: 4 rounds of 15, walking your feet in a little more each round, and a 45-second plank. Straps: mid-length for curls, Y-fly and face pulls; fully lengthened for triceps; cradles about 30 cm (12 in) off the floor for the plank.",
  "coaching_tips": [
   "Only your arms move.",
   "Keep your body straight like a plank on every rep.",
   "Go light on the Y-fly."
  ],
  "tips": [],
  "faqs": [
   {
    "question": "How do I make it easier or harder?",
    "answer": "Change your body angle. Walk your feet toward the anchor to make rows and curls harder, or away to make them easier. For chest press and triceps, step back to make them harder."
   }
  ],
  "youtube_url": null
 },
 {
  "name": "Strap Tabata",
  "slug": "strap-tabata",
  "category": "original",
  "subcategory": "trx",
  "format": "Tabata",
  "scheme": "Tabata · 3 movements",
  "duration_estimate": "12 min",
  "difficulty": "intermediate",
  "body_focus": "full-body",
  "equipment": [
   "trx"
  ],
  "scoring_type": "reps",
  "description": "Three Tabatas back to back: 20 seconds of work and 10 seconds of rest, 8 rounds of each movement. Rows, then jump squats, then mountain climbers.\n\nTwelve hard minutes for a busy day.",
  "movements": [
   {
    "name": "TRX Rows",
    "reps": "20 sec",
    "tip": "Pick an angle you can hold for all 8 rounds."
   },
   {
    "name": "TRX Jump Squats",
    "reps": "20 sec",
    "tip": "Soft landings, light grip."
   },
   {
    "name": "TRX Mountain Climbers",
    "reps": "20 sec",
    "tip": "Feet in the cradles, hips level."
   }
  ],
  "scoring_notes": "Your lowest round of reps across all 24 rounds.",
  "scaling_notes": "Beginner: rows standing more upright, TRX Squats with no jump, and floor mountain climbers, slow. Harder: add a fourth Tabata of TRX Knee Tucks. Straps: mid-length for rows and jump squats. For mountain climbers, put your feet in the cradles, or do them on the floor to save setup time.",
  "coaching_tips": [
   "Pick an angle you can hold for all 8 rounds. Going too steep early is the usual mistake.",
   "Use the 10 seconds to breathe, not to adjust straps.",
   "Steady reps beat a fast first round."
  ],
  "tips": [],
  "faqs": [
   {
    "question": "How do I score a Tabata?",
    "answer": "Count reps in each 20-second round. Your score is your lowest round, so a steady pace scores better than a fast start."
   }
  ],
  "youtube_url": null
 },
 {
  "name": "Long Hang",
  "slug": "long-hang",
  "category": "original",
  "subcategory": "trx",
  "format": "AMRAP 30",
  "scheme": "AMRAP 30",
  "duration_estimate": "30 min",
  "difficulty": "beginner",
  "body_focus": "full-body",
  "equipment": [
   "trx"
  ],
  "scoring_type": "rounds_reps",
  "description": "A 30-minute AMRAP at a pace you could talk at: rows, squats, chest press, suspended lunges and knee tucks.\n\nA steady effort, not a race. If you can't talk in short sentences, slow down.",
  "movements": [
   {
    "name": "TRX Rows",
    "reps": "10",
    "tip": "Straight body, chest to hands."
   },
   {
    "name": "TRX Squats",
    "reps": "10",
    "tip": "Sit back, chest up."
   },
   {
    "name": "TRX Chest Press",
    "reps": "10",
    "tip": "Face away, straps fully lengthened."
   },
   {
    "name": "TRX Suspended Lunges",
    "reps": "5 each leg",
    "tip": "Back foot in the cradle, front leg works."
   },
   {
    "name": "TRX Knee Tucks",
    "reps": "10",
    "tip": "Feet in the cradles, knees to chest."
   }
  ],
  "scoring_notes": "Total rounds plus reps. About 3 minutes a round (10 rounds) is a strong steady pace.",
  "scaling_notes": "Beginner: 8 rows, 8 squats and 8 chest press, all more upright; 8 reverse lunges holding the handles; a 20-second forearm plank on the floor in place of tucks. Harder: 12 of each, plus single-leg hamstring curls (5 each leg) at the end of each round. Straps: mid-length for everything except chest press (fully lengthened); one handle looped through the other for lunges.",
  "coaching_tips": [
   "A steady effort, not a race.",
   "If you can't talk in short sentences, slow down.",
   "Change straps calmly; that's part of the rest."
  ],
  "tips": [],
  "faqs": [
   {
    "question": "How do I make it easier or harder?",
    "answer": "Change your body angle. Walk your feet toward the anchor to make rows and curls harder, or away to make them easier. For chest press and triceps, step back to make them harder."
   }
  ],
  "youtube_url": null
 }
]
$json$) r
where not exists (select 1 from benchmark_workouts w where w.slug = r.slug);

select name, slug, subcategory, format, scheme from benchmark_workouts where subcategory = 'trx' order by name;
