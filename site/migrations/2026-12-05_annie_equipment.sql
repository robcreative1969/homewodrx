-- Annie is double-unders and sit-ups only: take the pull-up bar off its equipment list
-- (Dec 5 2026). It was making Annie show up under the Pull-Up Bar filter.
update benchmark_workouts
   set equipment = array_remove(equipment, 'pullUpBar'),
       updated_at = now()
 where slug = 'annie';
-- Check: one row, equipment without pullUpBar.
select slug, equipment from benchmark_workouts where slug = 'annie';
