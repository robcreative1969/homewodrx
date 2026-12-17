-- Three foot stretches, and a Feet focus area (Rob, Dec 17 2026).
-- Also files the Kneeling Toe Stretch, Kneeling Shin Stretch and Ankle Circles under Feet.
-- Safe to run twice.
begin;

insert into stretches (name, slug, modality, focus, level, sides, hold_beginner, hold_intermediate, hold_advanced, tip, youtube_url, description, cues, muscle_main, muscle_secondary)
select v.* from (values
  ('Seated Toe Pull', 'seated-toe-pull', 'static', array['feet'], array['b','i','a'], true, 20, 30, 45,
   'Foot across the opposite knee — pull the toes back toward the shin until the arch feels firm',
   'https://www.youtube.com/watch?v=l5zCe0AdQks',
   'The Seated Toe Pull stretches the sole of the foot by drawing the toes back by hand. You do it sitting down, so it is easy to control and gentler than the Kneeling Toe Stretch. It is a good one for after a run, a jump rope session or a long day on your feet.',
   '["Sit on a chair, box or bench with your shoes off.", "Cross one ankle over the opposite knee so you can reach your foot.", "Hold the heel with one hand and take hold of all your toes with the other.", "Slowly pull the toes back toward your shin until you feel a stretch along the arch.", "Feel along the arch with your thumb. It should be firm, like a tight cord, while the toes are back.", "Hold and breathe, ease the toes forward again, then switch feet."]'::jsonb,
   array[]::text[], array['calves']),
  ('Foot Roll with a Ball', 'foot-roll-with-a-ball', 'dynamic', array['feet'], array['b','i','a'], true, 30, 45, 60,
   'Ball under the arch — roll slowly from heel to toes and use your weight to set the pressure',
   'https://www.youtube.com/watch?v=fDUVayuYYtA',
   'The Foot Roll uses a small ball under the sole to loosen a tight foot. A lacrosse ball is firm; a tennis ball is softer and a good place to start. You can do it standing, or sitting down for less pressure.',
   '["Take your shoes off and stand next to a wall or chair you can hold. Sit down if you want less pressure.", "Put the ball on the floor and rest the arch of one foot on it, with most of your weight on the other foot.", "Roll slowly from the front of your heel to the ball of your foot and back.", "When you find a tight spot, stay on it for a few slow breaths, then move on.", "Shift a little more weight onto the ball if you want more pressure. It should feel firm, never sharp.", "Roll for the set time, then switch feet."]'::jsonb,
   array[]::text[], array[]::text[]),
  ('Toe Spreads', 'toe-spreads', 'dynamic', array['feet'], array['b','i','a'], true, null::int, null::int, null::int,
   'Lift and spread all the toes, then set down the little toe first and the big toe last',
   'https://www.youtube.com/watch?v=w4YfyOBjBGo',
   'Toe Spreads train your toes to move apart and work the small muscles that support the arch. Start sitting down, then try them standing. They are harder than they look, so expect the toes to wander at first.',
   '["Sit with your bare feet flat on the floor and your knees over your ankles.", "Keep the ball of your foot and your heel down, and lift all your toes.", "Spread the toes as wide as you can.", "Keep them spread and reach the little toe out and down to the floor.", "Then reach the big toe out and down, without letting your arch drop.", "Relax and repeat for the set reps, then switch feet. When it gets easy, do them standing."]'::jsonb,
   array[]::text[], array[]::text[])
) as v(name, slug, modality, focus, level, sides, hold_beginner, hold_intermediate, hold_advanced, tip, youtube_url, description, cues, muscle_main, muscle_secondary)
where not exists (select 1 from stretches s where s.slug = v.slug);

-- Already on the site: also find these under Feet.
update stretches set focus = array_append(focus, 'feet'), updated_at = now()
where slug in ('kneeling-toe-stretch', 'kneeling-shin-stretch', 'ankle-circles') and not focus @> array['feet'];

-- The Kneeling Toe Stretch works the soles; its page said "Calves".
update stretches set focus = array['feet', 'calves'], muscle_main = array[]::text[], muscle_secondary = array['calves'], updated_at = now()
where slug = 'kneeling-toe-stretch' and muscle_main = array['calves'];

commit;

-- Check: expect 6 rows.
select name, modality, focus from stretches where focus @> array['feet'] order by name;
