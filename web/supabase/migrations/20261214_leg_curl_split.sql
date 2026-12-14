-- Split the one Leg Curl Machine page into three machines: seated, lying and standing (Rob, Dec 14).
-- The old row becomes the seated machine (its video is the Life Fitness seated leg curl);
-- /machines/leg-curl-machine forwards to /machines/seated-leg-curl-machine (next.config.ts).

update machines set
  name = 'Seated Leg Curl Machine',
  slug = 'seated-leg-curl-machine',
  muscle_groups = array['hamstrings'],
  overview = 'The seated leg curl machine works the hamstrings, the muscles on the back of your thighs. You sit upright with a thigh pad holding your legs down and a padded roller behind your lower legs, just above your heels, then bend your knees to curl the roller down and under the seat. Because your hips are bent, it works your hamstrings in a longer stretch than the lying version. It''s one of three leg curl machines, along with the lying and standing leg curl, and it suits beginners well, since the machine guides the path. Most are weight-stack machines. Check the placard on your machine for its adjustments.',
  setup_notes = 'Start with a light weight. Adjust the back pad so your knees line up with the machine''s pivot point, usually marked with a colored dot. Set the lower roller behind your legs, just above your heels, then lower the thigh pad until it sits snug on your thighs, just above your knees. Hold the handles. Do one slow test rep to check that the pads stay put and your knees move freely, then set your working weight.',
  common_mistakes = '[
    {"mistake": "Knees out of line with the pivot", "fix": "Move the back pad until your knees line up with the pivot point. If they''re off, the roller slides along your legs and the movement feels awkward on your knees."},
    {"mistake": "Thigh pad too loose", "fix": "Lower the thigh pad until it''s snug just above your knees. If it''s loose, your thighs lift as you curl and you lose part of the range."},
    {"mistake": "Letting the weight drop back", "fix": "Straighten your legs slowly on the way back. Letting the stack fall loses half the work and lets the plates crash."},
    {"mistake": "Using a short range", "fix": "Curl as far as you comfortably can and return to nearly straight legs. If you can only move the pad a few inches, the weight is too heavy."}
  ]'::jsonb,
  safety_notes = 'Set the pads and roller before you add weight, and make sure any adjustment pins are fully seated. Lower the weight under control and let the stack touch down gently before you get out. Start light while you learn the machine. Muscle fatigue and cramping in the hamstrings can happen; if a cramp hits, stop and let the weight down slowly. Sharp pain in your knees or the back of your thighs is not normal, so stop the set if you feel it. This guide is educational, not a substitute for in-person instruction; ask a staff member or trainer at your gym if you''re ever unsure how to set up a machine. If you have a knee, hamstring, back or other injury, check with a doctor or physical therapist before using this machine.',
  updated_at = now()
where slug = 'leg-curl-machine';

insert into machines (name, slug, muscle_groups, overview, setup_notes, common_mistakes, safety_notes, youtube_url)
select * from (values
  (
    'Lying Leg Curl Machine', 'lying-leg-curl-machine', array['hamstrings'],
    'The lying leg curl machine works the hamstrings, the muscles on the back of your thighs. You lie face down on the bench with a padded roller behind your lower legs, just above your heels, and curl it up toward your glutes, then lower it under control. Your hips stay straight, which makes it a simple way to load the hamstrings, and most lying machines have handles under the bench to hold. It''s one of three leg curl machines, along with the seated and standing leg curl. Most are weight-stack machines, though some are plate-loaded. Check the placard on your machine for its adjustments.',
    'Start with a light weight. Lie face down with your knees just off the end of the bench and in line with the machine''s pivot point, usually marked with a colored dot. Set the roller on the backs of your lower legs, just above your heels. Hold the handles under the bench. Do one slow test rep to check that the roller stays put and your knees move freely, then set your working weight.',
    '[
      {"mistake": "Knees out of line with the pivot", "fix": "Slide up or down the bench until your knees line up with the pivot point, just off the end of the pad."},
      {"mistake": "Lifting your hips", "fix": "Keep your hips pressed into the bench. If your hips rise as you curl, your lower back takes over. Lighten the weight."},
      {"mistake": "Kicking the weight up", "fix": "Curl with a smooth pull. If you have to kick or arch your back to get it up, it''s too heavy."},
      {"mistake": "Letting the weight drop back", "fix": "Lower slowly on every rep. Letting the stack fall loses half the work and lets the plates crash."}
    ]'::jsonb,
    'Set the roller before you add weight, and make sure any adjustment pins are fully seated. Keep your hips on the bench to protect your lower back. Lower the weight under control and let the stack touch down gently before you get up. Start light while you learn the machine. Muscle fatigue and cramping in the hamstrings can happen; if a cramp hits, stop and let the weight down slowly. Sharp pain in your knees, lower back or the back of your thighs is not normal, so stop the set if you feel it. This guide is educational, not a substitute for in-person instruction; ask a staff member or trainer at your gym if you''re ever unsure how to set up a machine. If you have a knee, hamstring, back or other injury, check with a doctor or physical therapist before using this machine.',
    'https://www.youtube.com/watch?v=vl5nUdE9mWM'
  ),
  (
    'Standing Leg Curl Machine', 'standing-leg-curl-machine', array['hamstrings'],
    'The standing leg curl machine works the hamstrings one leg at a time. Depending on the model, you stand facing the machine with your working thigh against a pad, or kneel with one knee on a pad, and curl a roller from just above your heel up toward your glutes, then lower it under control. Working one side at a time makes it easy to spot and even out a weaker leg. It''s one of three leg curl machines, along with the seated and lying leg curl. Check the placard on your machine for its adjustments.',
    'Start with a light weight. Face the machine and rest your working thigh against the thigh pad, or kneel on the knee pad, depending on the model. Line your knee up with the machine''s pivot point, usually marked with a colored dot, and set the roller just above your heel. Hold the handles for balance and keep your standing leg slightly bent. Do one slow test rep, then set your working weight.',
    '[
      {"mistake": "Knee out of line with the pivot", "fix": "Adjust the pad until your knee lines up with the pivot point. If it''s off, the roller slides along your leg."},
      {"mistake": "Twisting or leaning", "fix": "Keep your hips square and your standing leg steady. If you have to twist or lean to finish the rep, lighten the weight."},
      {"mistake": "Letting the weight drop back", "fix": "Lower slowly on every rep. Letting the stack fall loses half the work and lets the plates crash."},
      {"mistake": "Doing more on your strong leg", "fix": "Start with your weaker leg and match the reps on the other side."}
    ]'::jsonb,
    'Set the pads and roller before you add weight, and make sure any adjustment pins are fully seated. Hold the handles so you stay balanced on your standing leg. Lower the weight under control and let the stack touch down gently before you step away. Start light while you learn the machine. Muscle fatigue and cramping in the hamstrings can happen; if a cramp hits, stop and let the weight down slowly. Sharp pain in your knee or the back of your thigh is not normal, so stop the set if you feel it. This guide is educational, not a substitute for in-person instruction; ask a staff member or trainer at your gym if you''re ever unsure how to set up a machine. If you have a knee, hamstring, back or other injury, check with a doctor or physical therapist before using this machine.',
    'https://www.youtube.com/watch?v=CZVTv9T_Ml8'
  )
) v(name, slug, muscle_groups, overview, setup_notes, common_mistakes, safety_notes, youtube_url)
where not exists (select 1 from machines m where m.slug = v.slug);

update movements set machine_id = (select id from machines where slug = 'lying-leg-curl-machine'), updated_at = now() where slug = 'lying-leg-curl';
update movements set machine_id = (select id from machines where slug = 'standing-leg-curl-machine'), updated_at = now() where slug = 'standing-leg-curl';
