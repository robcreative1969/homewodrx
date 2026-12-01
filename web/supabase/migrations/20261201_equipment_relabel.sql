-- Four movements were labelled "bodyweight" but need gear (Rob, 2026-12-01: "those are
-- not bodyweight so yes relabel as equipment moves"). equipment_category drives the WOD
-- Builder, The Daily 20 and the Movements page's equipment filter.
--   farmers-carry  -> dumbbells   (matches db-farmer-carry; shows under Dumbbell)
--   sandbag-carry  -> sandbag     (new code; shows under "Sled, Sandbag & Ropes")
--   sled-push      -> sled        (new code; same group)
--   battle-ropes   -> battleropes (new code; same group)
-- The three new codes are not WOD Builder choices, so the Builder and The Daily 20 stop
-- picking those movements; their pages stay as they are.

update movements set equipment_category = 'dumbbells'   where slug = 'farmers-carry'  and equipment_category = 'bodyweight';
update movements set equipment_category = 'sandbag'     where slug = 'sandbag-carry'  and equipment_category = 'bodyweight';
update movements set equipment_category = 'sled'        where slug = 'sled-push'      and equipment_category = 'bodyweight';
update movements set equipment_category = 'battleropes' where slug = 'battle-ropes'   and equipment_category = 'bodyweight';

-- Check: should list the four with their new codes.
select slug, equipment_category from movements
where slug in ('farmers-carry', 'sandbag-carry', 'sled-push', 'battle-ropes') order by slug;
