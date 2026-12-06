-- Equipment tags that didn't match the workout (found building the /wods collection pages).
-- Hortman: run, air squats, muscle-ups. Tagged "none"; muscle-ups need rings (or a bar).
update benchmark_workouts set equipment = array['running','bodyweight','rings']
where slug = 'hortman';

-- Murph: two 1-mile runs, but not tagged for running space.
update benchmark_workouts set equipment = array_append(equipment, 'running')
where slug = 'murph' and not ('running' = any(equipment));

select slug, equipment from benchmark_workouts where slug in ('hortman','murph');
