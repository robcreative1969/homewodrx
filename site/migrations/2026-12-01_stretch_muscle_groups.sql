-- Body maps for stretches (Rob's yes, 2026-12-01): what each stretch stretches, as the same
-- muscle groups as movements plus neck. Main shaded dark, secondary light.

begin;

alter table public.stretches add column if not exists muscle_main text[] not null default '{}';
alter table public.stretches add column if not exists muscle_secondary text[] not null default '{}';

update public.stretches s set muscle_main = v.main, muscle_secondary = v.sec
from (values
  ('ankle-circles', array['calves']::text[], '{}'::text[]),
  ('arm-circles', array['shoulders']::text[], array['chest','upper-back']::text[]),
  ('bridge-pose', array['hip-flexors','quads']::text[], array['chest','core']::text[]),
  ('butterfly-stretch', array['glutes']::text[], array['lower-back']::text[]),
  ('cat-cow-stretch', array['lower-back','upper-back']::text[], array['core','neck']::text[]),
  ('child-s-pose', array['lower-back','lats']::text[], array['glutes','shoulders','upper-back']::text[]),
  ('chin-tucks', array['neck']::text[], array['upper-back']::text[]),
  ('cross-body-shoulder-stretch', array['shoulders']::text[], array['upper-back']::text[]),
  ('deep-squat-hold', array['glutes','calves']::text[], array['hamstrings','lower-back','quads']::text[]),
  ('doorway-chest-stretch', array['chest']::text[], array['shoulders','biceps']::text[]),
  ('downward-dog', array['hamstrings','calves']::text[], array['lats','shoulders','lower-back']::text[]),
  ('figure-4-stretch', array['glutes']::text[], array['lower-back']::text[]),
  ('happy-baby', array['glutes']::text[], array['lower-back','hamstrings']::text[]),
  ('hip-90-90-transitions', array['glutes']::text[], array['hip-flexors']::text[]),
  ('hip-circles', array['glutes','hip-flexors']::text[], array['lower-back']::text[]),
  ('hip-flexor-stretch', array['hip-flexors']::text[], array['quads']::text[]),
  ('inchworm-walk-out', array['hamstrings']::text[], array['calves','shoulders','core','lower-back']::text[]),
  ('kang-squat', array['hamstrings','glutes']::text[], array['lower-back','calves']::text[]),
  ('lat-stretch-at-wall', array['lats']::text[], array['shoulders','triceps']::text[]),
  ('leg-swings-front-to-back', array['hamstrings','hip-flexors']::text[], array['glutes']::text[]),
  ('leg-swings-side-to-side', array['glutes']::text[], array['hip-flexors']::text[]),
  ('levator-scapulae-stretch', array['neck']::text[], array['upper-back']::text[]),
  ('lizard-pose', array['hip-flexors','glutes']::text[], array['hamstrings','quads']::text[]),
  ('low-lunge-crescent-pose', array['hip-flexors','quads']::text[], array['core','shoulders']::text[]),
  ('neck-rolls', array['neck']::text[], array['upper-back']::text[]),
  ('neck-rotation-stretch', array['neck']::text[], '{}'::text[]),
  ('overhead-tricep-stretch', array['triceps']::text[], array['lats','shoulders']::text[]),
  ('pigeon-pose', array['glutes']::text[], array['hip-flexors','lower-back']::text[]),
  ('pnf-calf-stretch', array['calves']::text[], '{}'::text[]),
  ('pnf-chest-stretch', array['chest']::text[], array['shoulders']::text[]),
  ('pnf-glute-stretch', array['glutes']::text[], array['lower-back']::text[]),
  ('pnf-hamstring-stretch', array['hamstrings']::text[], array['calves']::text[]),
  ('pnf-hip-flexor-stretch', array['hip-flexors']::text[], array['quads']::text[]),
  ('pnf-quad-stretch', array['quads']::text[], array['hip-flexors']::text[]),
  ('pnf-shoulder-stretch', array['shoulders']::text[], array['upper-back','chest']::text[]),
  ('puppy-pose', array['shoulders','lats']::text[], array['chest','upper-back','lower-back']::text[]),
  ('reclined-butterfly', array['glutes']::text[], array['hip-flexors']::text[]),
  ('scalene-stretch', array['neck']::text[], array['chest']::text[]),
  ('seated-forward-fold', array['hamstrings']::text[], array['lower-back','calves']::text[]),
  ('seated-hamstring-stretch', array['hamstrings']::text[], array['calves','lower-back']::text[]),
  ('seated-spinal-twist', array['lower-back','core']::text[], array['glutes','upper-back']::text[]),
  ('shoulder-pass-throughs', array['shoulders','chest']::text[], array['upper-back','lats']::text[]),
  ('sleeper-stretch', array['shoulders']::text[], array['upper-back']::text[]),
  ('soleus-stretch', array['calves']::text[], '{}'::text[]),
  ('spiderman-lunges', array['hip-flexors','glutes']::text[], array['hamstrings','upper-back']::text[]),
  ('standing-calf-stretch', array['calves']::text[], array['hamstrings']::text[]),
  ('standing-quad-stretch', array['quads']::text[], array['hip-flexors']::text[]),
  ('standing-side-stretch', array['core','lats']::text[], array['lower-back','shoulders']::text[]),
  ('supine-hamstring-stretch', array['hamstrings']::text[], array['calves']::text[]),
  ('supine-spinal-twist', array['lower-back','core']::text[], array['glutes','chest']::text[]),
  ('thoracic-rotations', array['upper-back']::text[], array['core','shoulders','chest']::text[]),
  ('thread-the-needle', array['upper-back','shoulders']::text[], array['neck','lats']::text[]),
  ('upper-trap-stretch', array['neck','upper-back']::text[], array['shoulders']::text[]),
  ('warrior-i', array['hip-flexors','quads']::text[], array['chest','shoulders','calves']::text[]),
  ('warrior-ii', array['glutes']::text[], array['quads','hip-flexors','shoulders']::text[]),
  ('world-s-greatest-stretch', array['hip-flexors','hamstrings','upper-back']::text[], array['glutes','shoulders','core']::text[]),
  ('wrist-circles', array['forearms']::text[], '{}'::text[]),
  ('wrist-extensor-stretch', array['forearms']::text[], '{}'::text[]),
  ('wrist-flexor-stretch', array['forearms']::text[], '{}'::text[])
) as v(slug, main, sec)
where s.slug = v.slug;

commit;
