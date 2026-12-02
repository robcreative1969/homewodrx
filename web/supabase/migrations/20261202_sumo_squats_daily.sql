-- Optional (Rob, Dec 2026): let The Daily 20 use Sumo Squats, so a leg day's squat pair
-- can be two stances (for example air squats + sumo squats), not only weighted +
-- bodyweight. Tags, reps and Tabata setting are copied from Air Squats.
--
-- Note: adding a movement to the Daily 20 list changes the generated workouts from
-- Dec 8 on (days before Dec 8 and hand-made days are not affected).
-- Rob pastes this into the Supabase SQL editor himself.

update movements as sumo
set daily_wod_eligible = true,
    tags = air.tags,
    beginner_reps = air.beginner_reps,
    intermediate_reps = air.intermediate_reps,
    advanced_reps = air.advanced_reps,
    tabata_suitable = air.tabata_suitable,
    wod_tip = 'Wide stance, toes out, knees push out over the toes'
from movements as air
where sumo.slug = 'sumo-squats'
  and air.slug = 'air-squats'
  and sumo.daily_wod_eligible = false;

-- Check: Sumo Squats should now match Air Squats apart from the tip.
select slug, daily_wod_eligible, tags, wod_tip, beginner_reps, intermediate_reps, advanced_reps, tabata_suitable
from movements
where slug in ('sumo-squats', 'air-squats');
