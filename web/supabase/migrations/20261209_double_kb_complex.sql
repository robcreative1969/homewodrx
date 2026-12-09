-- Double KB Complex, the first HomeWODRx Original (Rob, Dec 9 2026). Rob pastes this into
-- the Supabase SQL editor himself. Safe to run twice. The dumbbell swap is in workoutExtras.ts.
insert into benchmark_workouts (name, slug, category, format, scheme, duration_estimate, difficulty, body_focus, equipment, scoring_type, description, movements, scoring_notes, scaling_notes, coaching_tips, tips, faqs, youtube_url)
select r.name, r.slug, r.category, r.format, r.scheme, r.duration_estimate, r.difficulty, r.body_focus, r.equipment, r.scoring_type, r.description, r.movements, r.scoring_notes, r.scaling_notes, r.coaching_tips, r.tips, r.faqs, r.youtube_url
from json_populate_recordset(null::benchmark_workouts, $json$
[
  {
    "name": "Double KB Complex",
    "slug": "double-kb-complex",
    "category": "original",
    "format": "AMRAP",
    "scheme": "AMRAP 20",
    "duration_estimate": "20 min",
    "difficulty": "intermediate",
    "body_focus": "full-body",
    "equipment": ["kettlebell"],
    "scoring_type": "rounds_reps",
    "description": "A clean, a press and a front squat with two kettlebells, repeated for 20 minutes. Each round is 2 cleans, 1 press and 3 front squats, and the bells stay in your hands until the round is done.\n\nIt builds strength and conditioning in the same session, and all it needs is the bells and a small patch of floor. Complexes like this were popularized by coach Dan John.\n\nNo matching pair of kettlebells? Use two dumbbells. See Gear swaps.",
    "movements": [
      {"name": "KB Clean", "reps": "2", "tip": "Both bells at once. Hike, snap the hips, let the bells roll onto your forearms. Elbows in.", "rx_men": "2 × 24 kg (53 lb)", "rx_women": "2 × 16 kg (35 lb)"},
      {"name": "KB Overhead Press", "reps": "1", "tip": "Strict. Squeeze your glutes, ribs down, press both bells straight up.", "rx_men": "2 × 24 kg (53 lb)", "rx_women": "2 × 16 kg (35 lb)"},
      {"name": "KB Double Front Squat", "reps": "3", "tip": "Bells in the rack, elbows tucked, sit straight down between your heels.", "rx_men": "2 × 24 kg (53 lb)", "rx_women": "2 × 16 kg (35 lb)"}
    ],
    "scoring_notes": "Your score is total rounds plus reps. One round a minute, about 20 rounds, is a solid steady pace.",
    "scaling_notes": "Two dumbbells: DB Clean, DB Shoulder Press and DB Front Squat, same reps. One kettlebell: do the round with one bell and switch hands each round. Lighter bells: pick a weight you can press 5 times when fresh.",
    "coaching_tips": [
      "Don't put the bells down mid-round. Rest only between rounds.",
      "Breathe in the rack position between reps, not overhead.",
      "Keep every rep crisp. Slow down before your form does.",
      "If the press stalls, push-press it rather than grinding."
    ],
    "tips": [],
    "faqs": [
      {"question": "Can I do this with dumbbells?", "answer": "Yes. Use two dumbbells for the clean, press and front squat, with the same reps. See Gear swaps."},
      {"question": "What if I only have one kettlebell?", "answer": "Do each round with one bell and switch hands every round."},
      {"question": "What is a good score?", "answer": "About 20 rounds, one a minute, is a strong steady pace. 12 to 16 rounds is a good start."}
    ],
    "youtube_url": null
  }
]
$json$::json) as r
where not exists (select 1 from benchmark_workouts w where w.slug = r.slug);

select name, slug, category, scheme from benchmark_workouts where slug = 'double-kb-complex';
