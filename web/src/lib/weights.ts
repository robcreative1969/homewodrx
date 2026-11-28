// Rx loads in kilograms, for people who choose kg on Your account.
//
// A straight conversion gives numbers no gym loads (95 lb is 43.09 kg), so each kind of
// gear uses the kg figure people actually train with:
// - Barbells: CrossFit's own lb→kg table (2025 Service Cup scorecard, 2026 Open 26.3),
//   e.g. 95→43, 135→61, 185→83, 225→102, 315→143. Other weights: nearest 1 kg.
// - Dumbbells: nearest 2.5 kg, which gives CrossFit's 10→5, 20→10, 35→15 and 50→22.5
//   (2026 Open 26.2).
// - Kettlebells: the standard bell sizes (53 lb = 24 kg, 70 lb = 32 kg), else nearest 0.5 kg.
// - Medicine and wall balls: CrossFit's 10→4, 14→6, 20→9 (2026 Open 26.1), 30→14,
//   else nearest 1 kg.
// - Plates: the nearest real plate (45 lb plate = 20 kg plate, 25 lb = 10 kg).
// - Vests, rucks, sandbags and anything else: nearest 1 kg (20 lb vest = 9 kg).
//
// Only clear weights change: "<number> lb", or a list or range of numbers ending in lb
// ("95 / 115 / 135 lb", "135/95 lb", "25-30 lb"). Pood, bodyweight multiples, heights,
// distances and anything unclear stay as written. Pure, so it runs on the server, in the
// browser and under `node --test`.

export type WeightUnit = "lb" | "kg";
// "lift" is a barbell lift named without the word barbell ("thrusters at 95 lb").
type Gear = "barbell" | "lift" | "dumbbell" | "kettlebell" | "ball" | "plate" | "other";

const BARBELL: Record<number, number> = {
  35: 15, 45: 20, 55: 25, 60: 27, 65: 29, 75: 34, 80: 36, 85: 38, 95: 43, 100: 45, 105: 47,
  115: 52, 125: 56, 135: 61, 145: 66, 155: 70, 165: 75, 175: 79, 185: 83, 195: 88, 205: 93,
  215: 98, 225: 102, 235: 106, 245: 111, 255: 115, 265: 120, 275: 125, 285: 129, 295: 134,
  305: 138, 315: 143, 325: 147, 335: 152, 345: 156, 355: 161, 365: 165, 375: 170, 385: 175,
  395: 179, 405: 184,
};
const KETTLEBELL: Record<number, number> = {
  9: 4, 13: 6, 18: 8, 26: 12, 35: 16, 44: 20, 53: 24, 62: 28, 70: 32, 72: 32, 79: 36, 88: 40,
  97: 44, 106: 48,
};
const BALL: Record<number, number> = { 10: 4, 14: 6, 20: 9, 30: 14 };
const PLATES = [1.25, 2.5, 5, 10, 15, 20, 25];

const LB_PER_KG = 2.20462;
const nearest = (kg: number, step: number) => Math.round(kg / step) * step;

/** The kg figure for a load in lb on a given piece of gear. */
export function kgFor(lb: number, gear: Gear): number | null {
  if (!(lb > 0)) return null;
  const kg = lb / LB_PER_KG;
  switch (gear) {
    case "dumbbell":
      return Math.max(1, nearest(kg, 2.5));
    case "kettlebell":
      return KETTLEBELL[lb] ?? nearest(kg, 0.5);
    case "ball":
      return BALL[lb] ?? Math.max(1, nearest(kg, 1));
    case "plate":
      return PLATES.reduce((best, p) => (Math.abs(p - kg) < Math.abs(best - kg) ? p : best));
    case "other":
      return Math.max(1, nearest(kg, 1));
    default:
      return BARBELL[lb] ?? Math.max(1, nearest(kg, 1));
  }
}

// Words that say what the load is on. Barbell lifts count too, so "wall balls and 95 lb
// thrusters" is a barbell, unless a gear word comes just before ("dumbbell hang snatches").
const GEAR_WORDS: [Gear, RegExp][] = [
  ["kettlebell", /^(?:kettle-?bells?|kbs?|bells?|pood|swings?)$/],
  ["dumbbell", /^(?:dumb-?bells?|dbs?)$/],
  ["ball", /^(?:wall-?balls?|balls?|medball)$/],
  ["plate", /^plates?$/],
  ["other", /^(?:vests?|ruck|backpack|sandbags?|sled|armor|bodyweight)$/],
  ["barbell", /^(?:barbells?|bar)$/],
  ["lift", /^(?:thrusters?|cleans?|snatch(?:es)?|deadlifts?|squats?|press(?:es)?|jerks?|lunges?)$/],
];

function wordGear(word: string): Gear | null {
  for (const [gear, re] of GEAR_WORDS) if (re.test(word)) return gear;
  return null;
}

/** The gear a piece of text names: the first gear word, or the last when reading back. */
function gearIn(text: string, last: boolean): Gear | null {
  const words = text.toLowerCase().replace(/kettle bell/g, "kettlebell").replace(/dumb bell/g, "dumbbell")
    .replace(/med(?:icine)?[- ]ball/g, "medball").replace(/wall ball/g, "wallball").replace(/slam ?ball/g, "ball")
    .split(/[^a-z-]+/).filter(Boolean);
  const order = last ? [...words.keys()].reverse() : [...words.keys()];
  for (const i of order) {
    const gear = wordGear(words[i]);
    if (!gear) continue;
    if (gear !== "lift") return gear;
    // "Dumbbell hang split snatches", "KB clean & jerks": the lift is done with that gear.
    for (let j = i - 1; j >= Math.max(0, i - 3); j--) {
      const before = wordGear(words[j]);
      if (before && before !== "lift" && before !== "other") return before;
    }
    return "lift";
  }
  return null;
}

const NUM = String.raw`\d+(?:\.\d+)?`;
const SEP = String.raw`\s*(?:\/|–|—|-|\bto\b)\s*`;
// A number or list/range of numbers, then the unit: "95 lb", "45-lb", "135/95 lb", "25–30 lbs".
const LOAD = new RegExp(String.raw`(?<![\d.,/])(${NUM}(?:${SEP}${NUM})*)(\s*-?\s*)(lbs?|pounds?)\b`, "gi");
// A kg figure the text already gives: "95 lb (43 kg)".
const GIVEN_KG = new RegExp(String.raw`^\s*\(\s*(${NUM}(?:\s*(?:\/|,|–|-)\s*${NUM})*)\s*-?\s*kgs?\s*\)`, "i");

function format(kg: number) {
  return Number.isInteger(kg) ? String(kg) : String(Math.round(kg * 100) / 100);
}

type Load = {
  start: number;
  end: number;
  nums: string;
  gap: string;
  unit: string;
  /** Leave this load, and any it's paired with, as written. */
  keep: boolean;
  /** The kg the text already gives right after it: "95 lb (43 kg)". */
  given?: { kg: string; end: number };
  /** Gear named just after it ("45 lb plate") or earlier in its sentence. */
  next: Gear | null;
  clause: Gear | null;
  /** Only small words since the load before, so it shares that load's gear. */
  follows: boolean;
};

// What may sit between the men's and women's loads of one pair: " / ", " (men) / ",
// " for men, ", " men / ", " in each hand for men and ".
const PAIR_GAP =
  /^(?:[\s()/,♀♂]|\bto\s+\d+(?:\.\d+)?\s*(?:ft|feet|foot|in|inch(?:es)?)\b|\b(?:for|men|women|man|woman|male|female|each|hand|in|and|or|bells?|balls?|dumbbells?|kettlebells?|plates?|vests?)\b)*$/i;

// Small words between two loads ("53/35 lb if 35/26 lb", "(50/35 lb) to 35/20 lb"): the
// second is on the same gear as the first.
const SAME_GEAR_GAP = /^(?:[\s()/,]|\b(?:if|or|and|to|from|then|rx|men|women|is|at|down|up)\b)*$/i;

function readLoads(text: string): Load[] {
  let lastEnd = 0;
  return [...text.matchAll(LOAD)].map((m) => {
    const start = m.index;
    const end = start + m[0].length;
    const before = text.slice(Math.max(0, start - 30), start);
    const after = text.slice(end);
    const given = after.match(GIVEN_KG);
    const prevEnd = lastEnd;
    lastEnd = given ? end + given[0].length : end;
    // The word or two right after: "45 lb plate", "20 lb medicine ball", "35 lb each dumbbell".
    const ahead = (after.match(/^\s*(?:\(|each\s+)?([a-z-]+)(?:\s+([a-z-]+))?/i) ?? [])
      .slice(1)
      .filter(Boolean)
      .join(" ")
      .replace(/^(?:and|or|the|for|to|of|if|with|in|at|on)\b.*/i, "");
    return {
      start,
      end,
      nums: m[1],
      gap: m[2],
      unit: m[3],
      // "65, 75, 85 lb" or "135 and 95 lb": the earlier numbers have no unit of their own,
      // so converting only the last would mix lb and kg.
      keep: /\d\s*(?:,|\band\b|\bor\b|&)\s*$/i.test(before),
      given: given ? { kg: given[1], end: end + given[0].length } : undefined,
      next: gearIn(ahead, false),
      // Reads back to the start of the sentence or the load before, whichever is nearer.
      clause: gearIn(text.slice(Math.max(prevEnd, start - 60), start).split(/[.;:\n!?](?:\s|$)/).pop() ?? "", true),
      follows: prevEnd > 0 && start - prevEnd <= 30 && SAME_GEAR_GAP.test(text.slice(prevEnd, start)),
    };
  });
}

/** Loads written as a pair or list ("95 lb / 65 lb", "50 lb for men, 35 lb for women"). */
function pairUp(text: string, loads: Load[]): Load[][] {
  const groups: Load[][] = [];
  for (const load of loads) {
    const prev = groups.at(-1)?.at(-1);
    const between = prev ? text.slice(prev.given?.end ?? prev.end, load.start) : "";
    if (prev && between.length <= 30 && PAIR_GAP.test(between)) groups.at(-1)!.push(load);
    else groups.push([load]);
  }
  return groups;
}

/** The kg for each number of a load, or null when any of them isn't clear. */
function convert(load: Load, gear: Gear | null, heavy: boolean): number[] | null {
  const values = load.nums.match(/\d+(?:\.\d+)?/g)!.map(Number);
  const kgs = values.map((lb) => {
    // An empty bar is 35 or 45 lb, so a lighter "split clean at 30 lb" is a dumbbell or kettlebell.
    if (gear === "lift" && lb >= 35) return kgFor(lb, "barbell");
    if (gear && gear !== "lift") return kgFor(lb, gear);
    // Unnamed gear: a pair with a load of 75 lb or more is a barbell. A light load could be
    // a dumbbell, kettlebell or barbell, so it converts only when all three agree.
    if (heavy) return kgFor(lb, "barbell");
    const options = new Set((["barbell", "dumbbell", "kettlebell"] as const).map((g) => kgFor(lb, g)));
    return options.size === 1 ? [...options][0] : null;
  });
  if (kgs.some((k) => k == null)) return null;
  // A range that lands on one kg figure ("25-30 lb" dumbbells → 12.5) says nothing useful.
  const isRange = !load.nums.includes("/") && /–|—|-|\bto\b/.test(load.nums.replace(/^\d+(?:\.\d+)?/, ""));
  if (isRange && new Set(kgs).size < kgs.length) return null;
  return kgs as number[];
}

/** Which sentence of the text a position is in. */
function sentenceAt(text: string, at: number): number {
  return (text.slice(0, at).match(/[.!?;\n](?=\s|$)/g) ?? []).length;
}

/**
 * Rewrites the clear lb loads in a piece of text as kg. `hint` is the movement name the
 * text belongs to ("Kettlebell Swings"), used when the text doesn't name the gear itself.
 * Loads written as a pair convert together or not at all, so a line never mixes lb and kg.
 * Anything it can't convert with confidence is left exactly as written.
 */
export function toKg(text: string, hint?: string): string {
  if (!text || !/\d\s*-?\s*(?:lbs?|pounds?)\b/i.test(text)) return text;
  let before: Gear | null = null;
  const groups = pairUp(text, readLoads(text)).map((group) => {
    const gear: Gear | null =
      group.map((l) => l.next).find(Boolean) ??
      group[0].clause ??
      (group[0].follows ? before : null) ??
      (hint ? gearIn(hint, false) : null) ??
      null;
    before = gear;
    const heavy = group.some((l) => l.nums.match(/\d+(?:\.\d+)?/g)!.some((n) => Number(n) >= 75));
    const parts = group.map((l) => (l.keep ? null : l.given ? l.given : convert(l, gear, heavy)));
    return { group, parts, sentence: sentenceAt(text, group[0].start) };
  });
  // One sentence never mixes lb and kg: if any of its loads stays in lb, they all do.
  const unclear = new Set(groups.filter((g) => g.parts.some((p) => p == null)).map((g) => g.sentence));

  let out = "";
  let cursor = 0;
  for (const { group, parts, sentence } of groups) {
    if (unclear.has(sentence)) continue;
    group.forEach((l, i) => {
      const part = parts[i]!;
      out += text.slice(cursor, l.start);
      if (Array.isArray(part)) {
        let n = 0;
        out += `${l.nums.replace(/\d+(?:\.\d+)?/g, () => format(part[n++]))}${l.gap}${l.unit[0] === "L" ? "KG" : "kg"}`;
        cursor = l.end;
      } else {
        out += `${part.kg} kg`;
        cursor = part.end;
      }
    });
  }
  return out + text.slice(cursor);
}

/** `toKg` when the unit is kg; the text unchanged otherwise. */
export function showWeight(text: string, unit: WeightUnit, hint?: string): string {
  return unit === "kg" ? toKg(text, hint) : text;
}
