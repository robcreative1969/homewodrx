-- One Kettlebell workouts: 10 HomeWODRx Originals that need one kettlebell and bodyweight
-- (Rob, Dec 11 2026; drafts from the Decision Board, okb-01 to okb-10). They show on
-- /wods/one-kettlebell through subcategory 'one-kettlebell'. Rob pastes this into the
-- Supabase SQL editor himself. Safe to run twice: rows whose slug already exists are skipped.
--
-- Timer notes: EMOM workouts rotate one movement per minute, so the 4-minute rounds
-- (Swing to Snatch, Get Up and Go) have a "Rest" row as minute 4. AMRAP and EMOM lengths
-- come from duration_estimate when the format has no number.
insert into benchmark_workouts (name, slug, category, subcategory, format, scheme, duration_estimate, difficulty, body_focus, equipment, scoring_type, description, movements, scoring_notes, scaling_notes, coaching_tips, tips, faqs, youtube_url)
select r.name, r.slug, r.category, r.subcategory, r.format, r.scheme, r.duration_estimate, r.difficulty, r.body_focus, r.equipment, r.scoring_type, r.description, r.movements, r.scoring_notes, r.scaling_notes, r.coaching_tips, r.tips, r.faqs, r.youtube_url
from json_populate_recordset(null::benchmark_workouts, $json$
[
  {
    "name": "Bell Ten",
    "slug": "bell-ten",
    "category": "original",
    "subcategory": "one-kettlebell",
    "format": "EMOM",
    "scheme": "EMOM 10",
    "duration_estimate": "10 min",
    "difficulty": "beginner",
    "body_focus": "full-body",
    "equipment": ["kettlebell"],
    "scoring_type": "reps",
    "description": "Ten minutes, one kettlebell, two movements. On odd minutes you do 12 Russian swings, and on even minutes 10 goblet squats, then rest until the next minute starts.\n\nIt's the place to start if you're new to kettlebells. The swing teaches you to drive with your hips, and the goblet squat builds a deep, upright squat. Beginners do deadlifts in place of swings while they learn the hinge.",
    "movements": [
      {"name": "Russian KB Swings", "reps": "12", "tip": "Hinge, then snap your hips forward. The bell floats to chest height; your arms just guide it.", "rx_men": "16 kg (35 lb)", "rx_women": "12 kg (26 lb)"},
      {"name": "KB Goblet Squats", "reps": "10", "tip": "Hold the bell by the horns at your chest, elbows in, and sit straight down between your heels.", "rx_men": "16 kg (35 lb)", "rx_women": "12 kg (26 lb)"}
    ],
    "scoring_notes": "No score. Finish each minute with at least 15 seconds of rest. If you can't, drop 2 reps.",
    "scaling_notes": "Beginner: do 8 KB deadlifts on odd minutes while you learn the hinge, and 8 goblet squats on even minutes. Use 8 to 12 kg (18 to 26 lb) for women and 12 to 16 kg (26 to 35 lb) for men. Harder: do 15 American KB swings if your ceiling is high enough, or 18 Russian swings if it isn't, and 12 goblet squats. Use 16 kg (35 lb) for women and 20 to 24 kg (44 to 53 lb) for men.",
    "coaching_tips": [
      "Your hips move the bell, not your arms.",
      "Keep at least 15 seconds of rest each minute. If it shrinks, drop 2 reps.",
      "On the squat, keep your chest up and your heels down."
    ],
    "tips": [],
    "faqs": [
      {"question": "What if my kettlebell is lighter or heavier?", "answer": "Lighter: add a few swings and squats, or slow the squat down. Heavier: drop 2 reps so you still get at least 15 seconds of rest each minute."},
      {"question": "Is this a good first kettlebell workout?", "answer": "Yes. It uses the two basic moves, and the beginner version swaps swings for deadlifts until the hinge feels natural."}
    ],
    "youtube_url": null
  },
  {
    "name": "Halo & Hold",
    "slug": "halo-and-hold",
    "category": "original",
    "subcategory": "one-kettlebell",
    "format": "Circuit",
    "scheme": "3 Rounds",
    "duration_estimate": "10–12 min",
    "difficulty": "beginner",
    "body_focus": "core",
    "equipment": ["kettlebell"],
    "scoring_type": "time",
    "description": "Three slow rounds of halos, around-the-body passes, figure 8s and windmills. There's no clock to beat and no score. The goal is smooth, controlled reps with a light bell.\n\nUse it on a rest day, or as a warm-up before a harder workout. It works your core, shoulders and hips through a full range of motion.",
    "movements": [
      {"name": "KB Halo", "reps": "10", "tip": "5 each direction. Hold the bell upside down by the horns and circle it close around your head.", "rx_men": "12 kg (26 lb)", "rx_women": "8 kg (18 lb)"},
      {"name": "KB Around-the-Body Pass", "reps": "10", "tip": "5 each direction. Squeeze your glutes and keep your hips still as you pass the bell hand to hand.", "rx_men": "12 kg (26 lb)", "rx_women": "8 kg (18 lb)"},
      {"name": "KB Figure 8", "reps": "8", "tip": "Pass the bell between your legs in a figure 8, with a flat back and soft knees.", "rx_men": "12 kg (26 lb)", "rx_women": "8 kg (18 lb)"},
      {"name": "KB Windmill", "reps": "3 each side", "tip": "Eyes on the bell overhead. Push your hips back and slide your free hand down your leg.", "rx_men": "12 kg (26 lb)", "rx_women": "8 kg (18 lb)"}
    ],
    "scoring_notes": "No score. Move slowly and keep control of the bell.",
    "scaling_notes": "Beginner: use a light bell for 6 halos, 6 passes and 6 figure 8s, and do the windmills with no bell, reaching your hand toward the floor. Harder: do 4 rounds with 5 windmills each side, and finish each round with a 20-second KB overhead carry hold on each arm. Go lighter than you think: 6 to 8 kg (13 to 18 lb) for women and 8 to 12 kg (18 to 26 lb) for men.",
    "coaching_tips": [
      "Move slowly. The point is control, not speed.",
      "Keep your ribs down and your hips still on the halos and passes.",
      "Rest as long as you need between rounds."
    ],
    "tips": [],
    "faqs": [
      {"question": "What if my kettlebell is lighter or heavier?", "answer": "Lighter is fine here. If your only bell is heavy, do the halos, passes and figure 8s with fewer reps, and do the windmills with no bell."},
      {"question": "Can I use this as a warm-up?", "answer": "Yes. One or two rounds make a good warm-up before any of the other One Kettlebell workouts."}
    ],
    "youtube_url": null
  },
  {
    "name": "Press Ladder",
    "slug": "press-ladder",
    "category": "original",
    "subcategory": "one-kettlebell",
    "format": "AMRAP 15",
    "scheme": "AMRAP 15",
    "duration_estimate": "15 min",
    "difficulty": "intermediate",
    "body_focus": "upper-body",
    "equipment": ["kettlebell"],
    "scoring_type": "total_reps",
    "description": "A 15-minute AMRAP built on a ladder: 1 clean and press on each arm, then 2, then 3, up to 5, then back to 1. After every rung you do 5 rows on each arm.\n\nThe rows balance the pressing and give your shoulders a short break. Pick a bell you can press 5 times when fresh, and stop a rung early rather than grind out a bad rep.",
    "movements": [
      {"name": "KB Clean & Press", "reps": "1-2-3-4-5", "tip": "Each arm on every rung. Clean to the rack, then press with your glutes and abs tight. Start again at 1 after 5.", "rx_men": "20 kg (44 lb)", "rx_women": "12 kg (26 lb)"},
      {"name": "KB Rows", "reps": "5 each arm", "tip": "After every rung. Flat back, and pull the bell to your hip, not your chest.", "rx_men": "20 kg (44 lb)", "rx_women": "12 kg (26 lb)"}
    ],
    "scoring_notes": "Your score is total clean and press reps, counting one arm.",
    "scaling_notes": "Beginner: climb the ladder 1, 2, 3, then start again at 1. If pressing overhead is uncomfortable, do KB floor presses in place of the clean and press. Harder: climb the ladder from 1 to 6 with KB push presses, and do 6 rows on each arm. Most people use 8 to 12 kg (18 to 26 lb) for women and 16 to 20 kg (35 to 44 lb) for men.",
    "coaching_tips": [
      "The rows are your rest from pressing, so keep them strict.",
      "Stop a rung early rather than grind out a bad rep.",
      "Squeeze your glutes as you press so your lower back doesn't arch."
    ],
    "tips": [],
    "faqs": [
      {"question": "What if my kettlebell is lighter or heavier?", "answer": "Lighter: use the harder version and climb to 6. Heavier: climb only to 3 and start again, or use floor presses."},
      {"question": "What is a good score?", "answer": "A full ladder from 1 to 5 is 15 reps. Two full ladders, 30 reps, is a good target for most people."}
    ],
    "youtube_url": null
  },
  {
    "name": "One-Bell Leg Day",
    "slug": "one-bell-leg-day",
    "category": "original",
    "subcategory": "one-kettlebell",
    "format": "AMRAP 20",
    "scheme": "AMRAP 20",
    "duration_estimate": "20 min",
    "difficulty": "intermediate",
    "body_focus": "lower-body",
    "equipment": ["kettlebell"],
    "scoring_type": "rounds_reps",
    "description": "Reverse lunges, Cossack squats, single-leg deadlifts and Russian swings for 20 minutes. Three of the four moves work one leg at a time, so a single bell feels a lot heavier.\n\nIt builds leg strength and balance, and the swings keep your heart rate up. Take your time on the Cossack squats and only go as deep as you can control.",
    "movements": [
      {"name": "KB Front-Rack Reverse Lunge", "reps": "8 each leg", "tip": "Bell in the rack, step back softly, and drive up through your front heel.", "rx_men": "24 kg (53 lb)", "rx_women": "16 kg (35 lb)"},
      {"name": "KB Goblet Cossack Squat", "reps": "6 each side", "tip": "Shift side to side slowly. Keep the straight leg's toes up and your chest tall.", "rx_men": "24 kg (53 lb)", "rx_women": "16 kg (35 lb)"},
      {"name": "KB Single-Leg Deadlift", "reps": "6 each leg", "tip": "Hips square to the floor. Reach the bell down as your back leg lifts.", "rx_men": "24 kg (53 lb)", "rx_women": "16 kg (35 lb)"},
      {"name": "Russian KB Swings", "reps": "15", "tip": "Hinge and snap your hips. The bell floats to chest height.", "rx_men": "24 kg (53 lb)", "rx_women": "16 kg (35 lb)"}
    ],
    "scoring_notes": "Your score is total rounds plus reps. 6+ rounds is strong. 4+ rounds is solid.",
    "scaling_notes": "Beginner: do 6 lunges each leg with the bell at your chest, 4 Cossack squats each side only as deep as you can control, 6 KB Romanian deadlifts with both feet down, and 10 Russian swings. Use 8 to 12 kg (18 to 26 lb) for women and 12 to 16 kg (26 to 35 lb) for men. Harder: do 10 lunges, 8 Cossack squats, 8 single-leg deadlifts and 20 Russian swings. Use 16 kg (35 lb) for women and 20 to 24 kg (44 to 53 lb) for men.",
    "coaching_tips": [
      "Working one leg at a time is how one bell makes your legs work hard.",
      "Slow down on the Cossack squats.",
      "On the single-leg deadlift, touch a wall with your free hand if balance is the limit."
    ],
    "tips": [],
    "faqs": [
      {"question": "What if my kettlebell is lighter or heavier?", "answer": "Lighter: slow every rep down and use the harder rep counts. Heavier: hold the bell goblet style for the lunges and do the beginner reps."},
      {"question": "What is a good score?", "answer": "4 rounds is solid, and 6 or more is strong."}
    ],
    "youtube_url": null
  },
  {
    "name": "Pull & Carry",
    "slug": "pull-and-carry",
    "category": "original",
    "subcategory": "one-kettlebell",
    "format": "For Time",
    "scheme": "5 Rounds For Time, 22-min cap",
    "duration_estimate": "15–22 min",
    "difficulty": "beginner",
    "body_focus": "upper-body",
    "equipment": ["kettlebell"],
    "scoring_type": "time",
    "description": "Five rounds of rows, single-arm high pulls, suitcase carries and pullovers, with a 22-minute cap. Every move is a pull or a hold, the work most home workouts leave out.\n\nIt works your back, grip and posture. No room to walk? March in place for the carries.",
    "movements": [
      {"name": "KB Rows", "reps": "8 each arm", "tip": "Flat back, and pull the bell to your hip.", "rx_men": "24 kg (53 lb)", "rx_women": "16 kg (35 lb)"},
      {"name": "KB Single-Arm High Pull", "reps": "10", "tip": "5 each arm. Drive with your hips, then pull your elbow high and back.", "rx_men": "24 kg (53 lb)", "rx_women": "16 kg (35 lb)"},
      {"name": "KB Suitcase Carry", "reps": "30 sec each hand", "tip": "Stand tall and don't lean toward the bell. Walk laps or march in place.", "rx_men": "24 kg (53 lb)", "rx_women": "16 kg (35 lb)"},
      {"name": "KB Pullover", "reps": "10", "tip": "Lie on your back with ribs down, and lower the bell behind your head only as far as you control.", "rx_men": "24 kg (53 lb)", "rx_women": "16 kg (35 lb)"}
    ],
    "scoring_notes": "Your score is your finish time. If you don't finish inside the 22-minute cap, your score is the rounds and reps you completed.",
    "scaling_notes": "Beginner: do 6 rows each arm, 8 KB sumo deadlift high pulls with both hands, 20-second carries and 8 pullovers with a light bell. Use 8 to 12 kg (18 to 26 lb) for women and 12 to 16 kg (26 to 35 lb) for men. Harder: do 10 rows each arm, 12 high pulls and 45-second carries, then add a 30-second KB front-rack carry on each side. Use 16 kg (35 lb) for women and 20 to 24 kg (44 to 53 lb) for men. Pullovers can use a lighter bell.",
    "coaching_tips": [
      "Stand tall on the carries. Don't lean toward the bell.",
      "Most home workouts are all push. This one is all pull and posture.",
      "Keep your ribs down on the pullovers so your back stays flat on the floor."
    ],
    "tips": [],
    "faqs": [
      {"question": "What if my kettlebell is lighter or heavier?", "answer": "Lighter: use the harder reps and longer carries. Heavier: do the beginner reps, and do the pullovers with fewer reps or a lighter object, like a water jug."},
      {"question": "What is a good score?", "answer": "Finishing all 5 rounds inside the 22-minute cap with clean reps is a good result."}
    ],
    "youtube_url": null
  },
  {
    "name": "Swing to Snatch",
    "slug": "swing-to-snatch",
    "category": "original",
    "subcategory": "one-kettlebell",
    "format": "EMOM",
    "scheme": "16-min EMOM · 4 Rounds",
    "duration_estimate": "16 min",
    "difficulty": "advanced",
    "body_focus": "full-body",
    "equipment": ["kettlebell"],
    "scoring_type": "reps",
    "description": "A 16-minute EMOM that builds from the swing to the snatch: single-arm swings in minute 1, snatches in minute 2, sumo deadlift high pulls in minute 3, and rest in minute 4.\n\nIt's a power workout for people who already swing well. Newer lifters use the beginner version, with two-hand swings and high pulls in place of snatches.",
    "movements": [
      {"name": "KB Single-Arm Swing", "reps": "10", "tip": "5 each arm. Square shoulders, and don't let the bell twist you.", "rx_men": "16 kg (35 lb)", "rx_women": "12 kg (26 lb)"},
      {"name": "KB Snatch", "reps": "6", "tip": "3 each arm. Punch through at the top so the bell lands softly on your forearm.", "rx_men": "16 kg (35 lb)", "rx_women": "12 kg (26 lb)"},
      {"name": "KB Sumo Deadlift High Pull", "reps": "10", "tip": "Wide stance, hips first, then elbows high.", "rx_men": "16 kg (35 lb)", "rx_women": "12 kg (26 lb)"},
      {"name": "Rest", "reps": "1 min"}
    ],
    "scoring_notes": "No score. Aim for crisp reps every minute.",
    "scaling_notes": "Beginner: do 10 two-hand Russian KB swings in minute 1, 8 KB single-arm high pulls (4 each arm) in place of snatches in minute 2, 8 sumo deadlift high pulls in minute 3, and rest in minute 4. Harder: do 14 single-arm swings, 10 snatches and 12 high pulls, and use minute 4 for a 20-second KB overhead carry on each arm. Go lighter for snatches: 8 to 12 kg (18 to 26 lb) for women and 12 to 16 kg (26 to 35 lb) for men.",
    "coaching_tips": [
      "The snatch should land softly on your forearm, not crash.",
      "If the snatch bangs your wrist, go back to high pulls.",
      "Use the rest minute to breathe and shake out your grip."
    ],
    "tips": [],
    "faqs": [
      {"question": "What if my kettlebell is lighter or heavier?", "answer": "Lighter: use the harder reps. Heavier: do the beginner version, and keep high pulls in place of snatches until the bell feels light overhead."},
      {"question": "I've never done a snatch. Can I still do this?", "answer": "Yes. Do the beginner version, with high pulls in place of snatches. They teach the same pull, without catching the bell overhead."}
    ],
    "youtube_url": null
  },
  {
    "name": "One-Bell Complex",
    "slug": "one-bell-complex",
    "category": "original",
    "subcategory": "one-kettlebell",
    "format": "AMRAP 20",
    "scheme": "AMRAP 20",
    "duration_estimate": "20 min",
    "difficulty": "intermediate",
    "body_focus": "full-body",
    "equipment": ["kettlebell"],
    "scoring_type": "rounds_reps",
    "description": "A clean, a press and a reverse lunge, 3 of each, done on one side without putting the bell down. Switch hands each round and keep going for 20 minutes.\n\nIt's the one-bell version of the Double KB Complex, and it builds strength and conditioning at the same time. Choose a bell you can press 6 times when fresh.",
    "movements": [
      {"name": "KB Clean", "reps": "3", "tip": "Hike, snap your hips and let the bell roll onto your forearm. Elbow in.", "rx_men": "20 kg (44 lb)", "rx_women": "12 kg (26 lb)"},
      {"name": "KB Overhead Press", "reps": "3", "tip": "Strict. Glutes tight, ribs down, and press straight up.", "rx_men": "20 kg (44 lb)", "rx_women": "12 kg (26 lb)"},
      {"name": "KB Front-Rack Reverse Lunge", "reps": "3", "tip": "Step back with the leg on the same side as the bell, then switch hands for the next round.", "rx_men": "20 kg (44 lb)", "rx_women": "12 kg (26 lb)"}
    ],
    "scoring_notes": "Your score is total rounds plus reps. 14+ rounds is strong. 10+ rounds is solid.",
    "scaling_notes": "Beginner: do 2 of each with a lighter bell, and rest as needed between rounds. Harder: do 5 KB cleans, 5 KB push presses and 5 lunges each round. Most people use 8 to 12 kg (18 to 26 lb) for women and 16 to 20 kg (35 to 44 lb) for men.",
    "coaching_tips": [
      "Elbow in and wrist straight in the rack.",
      "Don't put the bell down mid-round. Rest between rounds.",
      "Switch hands every round so both sides do the same work."
    ],
    "tips": [],
    "faqs": [
      {"question": "What if my kettlebell is lighter or heavier?", "answer": "Lighter: do the harder version with 5 of each. Heavier: do 2 of each and push-press it if the strict press stalls."},
      {"question": "What is a good score?", "answer": "10 rounds, 5 on each side, is solid. 14 or more is strong."},
      {"question": "I have two kettlebells. What should I do?", "answer": "Try the Double KB Complex, the two-bell version of this workout."}
    ],
    "youtube_url": null
  },
  {
    "name": "Get Up and Go",
    "slug": "get-up-and-go",
    "category": "original",
    "subcategory": "one-kettlebell",
    "format": "EMOM",
    "scheme": "20-min EMOM · 5 Rounds",
    "duration_estimate": "20 min",
    "difficulty": "intermediate",
    "body_focus": "full-body",
    "equipment": ["kettlebell"],
    "scoring_type": "reps",
    "description": "Five 4-minute rounds: Turkish get-ups in the first minute, Russian swings in the second, goblet squats in the third, then a full minute of rest.\n\nThe get-up builds shoulder and core stability, and the long rest means you never have to rush one. Beginners practice it with no bell, or with a shoe balanced on their fist.",
    "movements": [
      {"name": "KB Turkish Get-Up", "reps": "2", "tip": "1 each side. Eyes on the bell the whole way up and down.", "rx_men": "16 kg (35 lb)", "rx_women": "8 kg (18 lb)"},
      {"name": "Russian KB Swings", "reps": "15", "tip": "Hinge and snap your hips. The bell floats to chest height.", "rx_men": "16 kg (35 lb)", "rx_women": "8 kg (18 lb)"},
      {"name": "KB Goblet Squats", "reps": "10", "tip": "Elbows in, chest up, and sit straight down between your heels.", "rx_men": "16 kg (35 lb)", "rx_women": "8 kg (18 lb)"},
      {"name": "Rest", "reps": "1 min"}
    ],
    "scoring_notes": "No score. Aim for slow, controlled get-ups, with each round's work done inside about 3 minutes.",
    "scaling_notes": "Beginner: do 2 Turkish get-ups with no bell, or with a shoe balanced on your fist, then 10 Russian swings (or 10 KB deadlifts while you learn the swing) and 8 goblet squats. Harder: keep 2 get-ups but use a heavier bell, then 20 KB single-arm swings (10 each arm) and 12 goblet squats. A lighter bell for get-ups is fine: 8 kg (18 lb) for women and 12 to 16 kg (26 to 35 lb) for men.",
    "coaching_tips": [
      "Eyes on the bell the whole get-up.",
      "Never rush a get-up to save time. Finish it in the next minute if you need to.",
      "Lock your arm straight overhead before each step of the get-up."
    ],
    "tips": [],
    "faqs": [
      {"question": "What if my kettlebell is lighter or heavier?", "answer": "Lighter: use the harder version. Heavier: do the get-ups with no bell or a shoe on your fist, and use the bell only for the swings and squats."},
      {"question": "Is the Turkish get-up safe for beginners?", "answer": "Yes, when you learn it slowly with no weight first. The beginner version does exactly that, and the full minute of rest means there's no reason to rush."}
    ],
    "youtube_url": null
  },
  {
    "name": "Bell Pyramid",
    "slug": "bell-pyramid",
    "category": "original",
    "subcategory": "one-kettlebell",
    "format": "For Time",
    "scheme": "2-4-6-8-6-4-2 For Time, 30-min cap",
    "duration_estimate": "20–30 min",
    "difficulty": "intermediate",
    "body_focus": "full-body",
    "equipment": ["kettlebell"],
    "scoring_type": "time",
    "description": "Thrusters, rows and burpees in a pyramid: 2 reps of each, then 4, 6, 8, and back down to 2. That's 32 of each in total, with a 30-minute cap.\n\nIt's the sweatiest workout in this set. The round of 8 at the top is the hard part, and the way back down goes quickly.",
    "movements": [
      {"name": "KB Thruster", "reps": "2-4-6-8-6-4-2", "tip": "Hold the bell at your chest, squat, then drive it overhead in one move.", "rx_men": "24 kg (53 lb)", "rx_women": "16 kg (35 lb)"},
      {"name": "KB Rows", "reps": "2-4-6-8-6-4-2", "tip": "That many on each arm. Flat back, and pull the bell to your hip.", "rx_men": "24 kg (53 lb)", "rx_women": "16 kg (35 lb)"},
      {"name": "Burpees", "reps": "2-4-6-8-6-4-2", "tip": "Chest to the floor, then jump and clap overhead."}
    ],
    "scoring_notes": "Your score is your finish time. If you don't finish inside the 30-minute cap, your score is the reps you completed. Under 20 minutes is strong.",
    "scaling_notes": "Beginner: do the pyramid 2-4-6-4-2 (18 of each), with step-back burpees and a 20-minute cap. Use 8 to 12 kg (18 to 26 lb) for women and 12 to 16 kg (26 to 35 lb) for men. Harder: go 2-4-6-8-10-8-6-4-2 (50 of each). Use 16 kg (35 lb) for women and 20 to 24 kg (44 to 53 lb) for men.",
    "coaching_tips": [
      "The 8s at the top are the hard part. Coming down goes fast.",
      "Break the thrusters before your form slips, not after.",
      "Step back into the burpees if your breathing gets ragged."
    ],
    "tips": [],
    "faqs": [
      {"question": "What if my kettlebell is lighter or heavier?", "answer": "Lighter: go for the harder pyramid up to 10. Heavier: do the beginner pyramid, and push the bell overhead from the squat rather than pressing it."},
      {"question": "What is a good score?", "answer": "Under 20 minutes is strong for the standard version. Finishing inside the 30-minute cap is a good first goal."}
    ],
    "youtube_url": null
  },
  {
    "name": "Steady Thirty",
    "slug": "steady-thirty",
    "category": "original",
    "subcategory": "one-kettlebell",
    "format": "AMRAP 30",
    "scheme": "AMRAP 30",
    "duration_estimate": "30 min",
    "difficulty": "beginner",
    "body_focus": "full-body",
    "equipment": ["kettlebell"],
    "scoring_type": "rounds_reps",
    "description": "Thirty minutes of swings, floor presses, deadlifts and a front-rack carry, at a pace you could talk at. It's a steady effort, not a race.\n\nThe floor press is easy on the shoulders, and the long, even pace builds your engine. If you can't speak in short sentences, slow down.",
    "movements": [
      {"name": "Russian KB Swings", "reps": "10", "tip": "Hinge and snap your hips. The bell floats to chest height.", "rx_men": "24 kg (53 lb)", "rx_women": "16 kg (35 lb)"},
      {"name": "KB Floor Press", "reps": "10", "tip": "5 each arm. Lie on your back and press until your elbow locks. Upper arm touches the floor between reps.", "rx_men": "24 kg (53 lb)", "rx_women": "16 kg (35 lb)"},
      {"name": "KB Deadlift", "reps": "10", "tip": "Bell between your feet, flat back, and stand up tall.", "rx_men": "24 kg (53 lb)", "rx_women": "16 kg (35 lb)"},
      {"name": "KB Front-Rack Carry", "reps": "30 sec", "tip": "Switch hands halfway. Walk laps or march in place.", "rx_men": "24 kg (53 lb)", "rx_women": "16 kg (35 lb)"}
    ],
    "scoring_notes": "Your score is total rounds plus reps. 15+ rounds is strong, about 2 minutes a round.",
    "scaling_notes": "Beginner: do 8 swings (or 8 KB deadlifts), 8 floor presses, 8 deadlifts and a 20-second carry. Use 8 to 12 kg (18 to 26 lb) for women and 12 to 16 kg (26 to 35 lb) for men. Harder: do 15 swings, 12 floor presses, 12 KB single-leg deadlifts (6 each leg) and a 45-second carry. Use 16 kg (35 lb) for women and 20 to 24 kg (44 to 53 lb) for men.",
    "coaching_tips": [
      "A steady effort, not a race.",
      "If you can't talk in short sentences, slow down.",
      "Aim for the same time every round."
    ],
    "tips": [],
    "faqs": [
      {"question": "What if my kettlebell is lighter or heavier?", "answer": "Lighter: use the harder reps and the longer carry. Heavier: do the beginner reps and keep the pace easy."},
      {"question": "What is a good score?", "answer": "About 2 minutes a round, 15 rounds, is a strong steady pace."}
    ],
    "youtube_url": null
  }
]
$json$::json) as r
where not exists (select 1 from benchmark_workouts w where w.slug = r.slug);

select name, slug, subcategory, format, scheme from benchmark_workouts where subcategory = 'one-kettlebell' order by name;
