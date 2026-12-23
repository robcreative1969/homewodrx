-- Let accounts save Bench and Squat Rack in "Your gear" (Rob, Dec 22 2026).
-- Keep this list the same as EQUIPMENT in src/lib/builderOptions.ts.
-- Rob pastes this into the Supabase SQL editor himself. Safe to run twice.
alter table profiles drop constraint if exists profile_equipment_valid;
alter table profiles add constraint profile_equipment_valid check (
  equipment is null or (
    cardinality(equipment) <= 20 and equipment <@ array[
      'pullupbar', 'kettlebell', 'dumbbells', 'barbell', 'bench', 'rack', 'resistancebands', 'jumprope',
      'box', 'medicineball', 'rings', 'trx', 'slamball', 'running', 'treadmill', 'rower', 'airbike'
    ]::text[]
  )
);
