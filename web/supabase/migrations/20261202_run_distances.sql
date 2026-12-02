-- Run distances as text, like the 400m and 800m runs (Rob, Dec 2 2026). The 200m and 5K runs
-- stored a rep count of 1, so built workouts showed "200m Run 1", "1 reps" in an EMOM, and
-- "200m Run 30-20-10" in a For Time (60 runs). Rob pastes this into the Supabase SQL editor.
-- json_populate_record gives each value the column's own type. Safe to run twice.

update movements m
set beginner_reps = r.beginner_reps, intermediate_reps = r.intermediate_reps, advanced_reps = r.advanced_reps
from json_populate_record(null::movements, '{"beginner_reps": ["200m"], "intermediate_reps": ["200m"], "advanced_reps": ["200m"]}'::json) as r
where m.slug = '200m-run';

update movements m
set beginner_reps = r.beginner_reps, intermediate_reps = r.intermediate_reps, advanced_reps = r.advanced_reps
from json_populate_record(null::movements, '{"beginner_reps": ["5k"], "intermediate_reps": ["5k"], "advanced_reps": ["5k"]}'::json) as r
where m.slug = '5k-run';
