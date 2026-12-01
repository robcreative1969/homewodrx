-- Body maps for stretches, part 2 (Rob's yes, 2026-12-01): the few stretches that also
-- strengthen muscles show them as "Also strengthens" on the map.

begin;

alter table public.stretches add column if not exists muscle_strengthens text[] not null default '{}';

update public.stretches s set muscle_strengthens = v.str
from (values
  ('bridge-pose', array['glutes','hamstrings','lower-back']::text[]),
  ('warrior-i', array['glutes','quads']::text[]),
  ('warrior-ii', array['quads','glutes','shoulders']::text[]),
  ('inchworm-walk-out', array['shoulders','core']::text[]),
  ('spiderman-lunges', array['core','shoulders']::text[]),
  ('world-s-greatest-stretch', array['core']::text[]),
  ('shoulder-pass-throughs', array['upper-back']::text[])
) as v(slug, str)
where s.slug = v.slug;

commit;
