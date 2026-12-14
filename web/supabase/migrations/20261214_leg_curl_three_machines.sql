-- Leg curl: the machine page covers all three leg curl machines (seated, lying, standing),
-- and a Standing Leg Curl movement joins Seated and Lying under it (Rob, Dec 14).

update machines set
  overview = 'The leg curl machine works the hamstrings, the muscles on the back of your thighs. A padded roller sits behind your lower legs, just above your heels, and you bend your knees to curl it, then straighten your legs back out under control. There are three types, and many gyms have more than one. On the seated leg curl you sit upright with a thigh pad holding your legs down and curl the roller down and under you. Because your hips are bent, it works your hamstrings in a longer stretch. On the lying leg curl you lie face down and curl the roller up toward your glutes. On the standing leg curl you work one leg at a time, standing or with one knee on a pad, which makes it easy to even out a weaker side. All three train the same muscles and suit beginners, since the machine guides the path. Check the placard on your machine for its adjustments.',
  setup_notes = 'Start with a light weight. On all three, line your knee up with the machine''s pivot point, usually marked with a colored dot, and set the roller just above your heel. Seated: adjust the back pad until your knees meet the pivot, then lower the thigh pad until it sits snug just above your knees. Lying: lie face down with your knees just off the end of the bench. Standing: face the machine, rest your working thigh against the thigh pad (or kneel on the knee pad, depending on the model) and hold the handles for balance. Do one slow test rep to check that the pad stays put and your knee moves freely, then set your working weight.',
  common_mistakes = '[
    {"mistake": "Knees out of line with the pivot", "fix": "Line your knees up with the machine''s pivot point before you start. If they''re off, the pad rolls up or down your legs and the movement feels awkward on your knees."},
    {"mistake": "Lifting your hips (lying version)", "fix": "Keep your hips pressed into the bench. If your hips rise as you curl, your lower back takes over. Lighten the weight."},
    {"mistake": "Twisting or leaning (standing version)", "fix": "Keep your hips square and your standing leg steady. If you have to twist or lean to finish the rep, lighten the weight."},
    {"mistake": "Letting the weight drop back", "fix": "Straighten your legs slowly on the way back. Letting the stack fall loses half the work and lets the plates crash."},
    {"mistake": "Using a short range", "fix": "Curl as far as you comfortably can and return to nearly straight legs. If you can only move the pad a few inches, the weight is too heavy."}
  ]'::jsonb,
  updated_at = now()
where slug = 'leg-curl-machine';

insert into movements (
  name, slug, category, equipment_category, tags, muscles, description, tips,
  scaling_options, common_faults, youtube_url, equipment, daily_wod_eligible, timed,
  wod_tip, muscle_groups, warmup_eligible, movement_pattern, tabata_suitable,
  machine_id, body_area, muscle_main, muscle_secondary, conditioning
)
select
  'Standing Leg Curl', 'standing-leg-curl', 'machine', 'machine', array['machine','lower'],
  'Hamstrings, calves (secondary)',
  E'The standing leg curl works one leg at a time on a standing leg curl machine. With your knee lined up with the pivot, your thigh against the pad and the roller just above your heel, you curl your heel up toward your glutes, then lower it under control.\n\nOptions: start with your weaker leg and match the reps on the other side.',
  '["Line up your knee with the machine''s pivot.", "Set the roller just above your heel.", "Keep your hips square and hold the handles.", "Curl up, then lower slowly."]'::jsonb,
  '[{"level":"beginner","label":"Beginner","movement":"Standing leg curl with the lightest weight","notes":"Learn the range first."},{"level":"rx","label":"Standard","movement":"Standing Leg Curl","notes":"Hips square, full range, slow lowering."},{"level":"advanced","label":"Advanced","movement":"Standing leg curl with a pause at the top","notes":"Hold one second at the top of every rep."}]',
  '[{"mistake":"Twisting or leaning","fix":"Keep your hips square. Lighten the weight if you have to lean."},{"mistake":"Letting the weight drop","fix":"Lower slowly on every rep."}]',
  'https://www.youtube.com/watch?v=CZVTv9T_Ml8', array['leg curl machine'], false, false,
  'Hips square, curl and lower slowly.', array['hamstrings'], false, 'hinge', false,
  m.id, 'lower', array['hamstrings'], array['calves'], false
from machines m
where m.slug = 'leg-curl-machine'
  and not exists (select 1 from movements where slug = 'standing-leg-curl');
