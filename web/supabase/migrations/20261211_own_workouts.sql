-- Log your own workout (free accounts): pick movements, log sets, reps and weight.
-- DRAFT for Rob to review. Run it once in Supabase > SQL Editor. Safe to re-run.
--
-- What it does
--   1. Adds one column to results: exercises, the movements and their sets, as a list:
--        [{"slug": "goblet-squats", "name": "Goblet Squats", "unit": "lb",
--          "timed": false, "sets": [{"reps": 10, "weight": 35}, {"reps": 8, "weight": 40}]}]
--      slug is empty for a movement typed by hand that isn't in the library.
--   2. Lets a result be source 'custom' (your own workout). It needs a title and at
--      least one movement. Up to 30 movements, 20 sets each, kept small.
--   3. An index so "your sets for this movement" can be looked up quickly later
--      (premium: last time, PRs, charts). Nothing reads it yet.
--
-- Who can see it: only the person who logged it, same as every result (step 2 rules).
-- Nothing else changes; existing rows are untouched.

begin;

-- 1. The movements and sets --------------------------------------------------------
alter table public.results add column if not exists exercises jsonb;

alter table public.results drop constraint if exists result_exercises_valid;
alter table public.results add constraint result_exercises_valid check (
  exercises is null or (
    jsonb_typeof(exercises) = 'array' and
    jsonb_array_length(exercises) between 1 and 30 and
    pg_column_size(exercises) <= 32000
  )
);

-- 2. What a result can point at, now with 'custom' ------------------------------------
alter table public.results drop constraint if exists result_source_valid;
alter table public.results add constraint result_source_valid check (
  (source = 'library'  and benchmark_slug is not null) or
  (source = 'daily20'  and daily20_date is not null) or
  (source = 'builder'  and (workout_id is not null or title is not null)) or
  (source = 'activity' and activity_type is not null) or
  (source = 'custom'   and title is not null and exercises is not null)
);

-- 3. Look up sets by movement later --------------------------------------------------
create index if not exists results_exercises_idx on public.results using gin (exercises jsonb_path_ops);

commit;

-- Check: should list the new column.
select column_name, data_type from information_schema.columns
where table_schema = 'public' and table_name = 'results' and column_name = 'exercises';
