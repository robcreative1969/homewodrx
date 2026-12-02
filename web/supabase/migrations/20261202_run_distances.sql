-- Run distances as text, like the 400m and 800m runs (Rob, Dec 2 2026). The 200m and 5K runs
-- stored a rep count of 1, so built workouts showed "200m Run 1", "1 reps" in an EMOM, and
-- "200m Run 30-20-10" in a For Time (60 runs). Rob pastes this into the Supabase SQL editor.
-- Safe to run twice.

update movements
set beginner_reps = '["200m"]'::jsonb, intermediate_reps = '["200m"]'::jsonb, advanced_reps = '["200m"]'::jsonb
where slug = '200m-run';

update movements
set beginner_reps = '["5k"]'::jsonb, intermediate_reps = '["5k"]'::jsonb, advanced_reps = '["5k"]'::jsonb
where slug = '5k-run';
