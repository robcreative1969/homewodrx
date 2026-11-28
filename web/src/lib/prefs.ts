import { EQUIPMENT } from "@/lib/builderOptions";

// Gear and units saved on someone's profile (free accounts, step 4).

export type WeightUnit = "lb" | "kg";
export type DistanceUnit = "mi" | "km";
export type Prefs = { equipment: string[] | null; weightUnit: WeightUnit; distanceUnit: DistanceUnit };

export const PREF_COLUMNS = "equipment,weight_unit,distance_unit";
export const DEFAULT_PREFS: Prefs = { equipment: null, weightUnit: "lb", distanceUnit: "mi" };

const KNOWN = new Set<string>(EQUIPMENT.map((e) => e.code));

/** Only the builder's own codes, in the builder's order. */
export function cleanEquipment(codes: readonly string[]): string[] {
  const picked = new Set(codes);
  return EQUIPMENT.map((e) => e.code).filter((c) => picked.has(c) && KNOWN.has(c));
}

type Row = { equipment?: string[] | null; weight_unit?: string | null; distance_unit?: string | null } | null | undefined;

export function prefsFromRow(row: Row): Prefs {
  return {
    equipment: Array.isArray(row?.equipment) ? cleanEquipment(row.equipment) : null,
    weightUnit: row?.weight_unit === "kg" ? "kg" : "lb",
    distanceUnit: row?.distance_unit === "km" ? "km" : "mi",
  };
}
