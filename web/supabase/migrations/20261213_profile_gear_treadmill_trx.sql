-- Let accounts save Treadmill and TRX in "Your gear" (Rob, Dec 13 2026: saving Treadmill failed).
-- The check listed only the gear the WOD Builder had when accounts launched; treadmill and trx
-- were added to the builder later. Keep this list the same as EQUIPMENT in src/lib/builderOptions.ts.
-- Rob pastes this into the Supabase SQL editor himself. Safe to run twice.
alter table profiles drop constraint if exists profile_equipment_valid;
alter table profiles add constraint profile_equipment_valid check (
  equipment is null or (
    cardinality(equipment) <= 20 and equipment <@ array[
      'pullupbar', 'kettlebell', 'dumbbells', 'barbell', 'resistancebands', 'jumprope', 'box',
      'medicineball', 'rings', 'trx', 'slamball', 'running', 'treadmill', 'rower', 'airbike'
    ]::text[]
  )
);
