// How the site search compares words, and how it recovers from a misspelling.
// Plain functions with no imports, so scripts/search.test.mjs can check them.

/** A word and its simple forms, so "swings" meets "swing" and "running" meets "run". */
export function stems(t: string) {
  const out = [t];
  for (const end of ["es", "s"]) if (t.length > end.length + 2 && t.endsWith(end)) out.push(t.slice(0, -end.length));
  if (t.length > 5 && t.endsWith("ing")) {
    const base = t.slice(0, -3);
    // running → run, lunging → lunge.
    out.push(base, `${base}e`);
    if (base.at(-1) === base.at(-2)) out.push(base.slice(0, -1));
  }
  return out;
}

/** Lower case, no punctuation, and "pullups" written like the site's "Pull-Ups". */
export function normalize(s: string) {
  return s.toLowerCase().normalize("NFKD").replace(/[^a-z0-9]+/g, " ").replace(/\b(pull|push|sit|chin|step|muscle|v|get|warm)(ups?)\b/g, "$1 $2").replace(/\bcooldown(s?)\b/g, "cool down$1").trim();
}

/**
 * Short names the site uses, both ways: a search for "kettlebell" finds "KB Halo" and a
 * search for "KB" finds "Kettlebell Swings" (Rob, Dec 8 2026).
 */
const SYNONYMS: Record<string, string[]> = {
  kb: ["kettlebell"],
  kettlebell: ["kb"],
  db: ["dumbbell"],
  dumbbell: ["db"],
  bb: ["barbell"],
  barbell: ["bb"],
  hspu: ["handstand push"],
  t2b: ["toes to bar"],
  du: ["double under"],
  calf: ["calves"],
  calves: ["calf"],
  foot: ["feet"],
  feet: ["foot"],
};

/** The rowing machine and using it. */
const ROWER = /^row(ing|er|ers|erg|ergs)$/;

/**
 * Whether a word on the site answers a typed word. It matches from the start of the word, never
 * from the middle (Rob, Dec 17 2026: "rowing" found "growing", and "row" missed "rowing").
 */
export function wordMatches(word: string, term: string) {
  if (word === term) return true;
  // "rower" is the machine. "rowing" is any row, barbell and kettlebell included, with the
  // machine first (Rob, Dec 17 2026); see searchScore.
  if (ROWER.test(term)) return ROWER.test(word) || (term === "rowing" && /^rows?$/.test(word));
  // "500" finds "500m" but not "5000m"; "kb" finds "kbs" but not longer words.
  if (/^\d+$/.test(term)) return word.startsWith(term) && !/\d/.test(word[term.length]);
  if (term.length < 3) return word === `${term}s`;
  if (word.startsWith(term)) return true;
  const forms = stems(word);
  return stems(term).some((t) => forms.includes(t));
}

/** Whether normalized text answers one typed word, under any of its short names. */
function answers(words: string[], term: string) {
  const other = SYNONYMS[term] ?? SYNONYMS[stems(term).at(-1)!] ?? [];
  return [term, ...other].some((phrase) => phrase.split(" ").every((t) => words.some((w) => wordMatches(w, t))));
}

/** Other names for things the site has, as whole phrases (Dec 22 2026: "rdl" found only lifting straps). */
const ALIASES: [RegExp, string][] = [
  [/\brdls?\b/g, "romanian deadlift"],
  [/\btgus?\b/g, "turkish get up"],
  [/\b(assault|fan) bikes?\b|\bassault\b|\bairdyne\b/g, "air bike"],
  // One word each, so stretchText and workoutText can answer them without "pain" or "10" matching alone.
  [/\b(low(er)? )?back (pain|ache)\b|\b(sore|tight) (low(er)? )?back\b|\bbackache\b/g, "backpain"],
  [/\b(\d+) ?min(ute)?s?\b/g, "len$1min"],
];

/** A normalized search with its short names written out, or null when it has none. */
export function alsoTyped(typed: string) {
  const out = ALIASES.reduce((s, [from, to]) => s.replace(from, to), typed);
  return out === typed ? null : out;
}

/** Whether normalized text answers every word of a normalized search, as typed or under another name. */
export function matchesSearch(text: string, typed: string) {
  const words = text.split(" ");
  const all = (q: string) => q.split(" ").filter(Boolean).every((t) => answers(words, t));
  const also = alsoTyped(typed);
  return all(typed) || (also !== null && all(also));
}

/** 3: the name is what was typed; 2: the name has every word; 1: the match is elsewhere. */
export function nameScore(name: string, typed: string) {
  const n = normalize(name);
  if (n === typed || n === alsoTyped(typed) || stems(typed).includes(n) || stems(n).includes(typed) || (ROWER.test(n) && ROWER.test(typed))) return 3;
  return matchesSearch(n, typed) ? 2 : 1;
}

/** nameScore, with matches elsewhere that use the very words typed ahead of looser ones. */
export function searchScore(name: string, text: string, typed: string) {
  const score = nameScore(name, typed);
  if (score > 1) return score;
  const words = new Set(text.split(" "));
  return [typed, alsoTyped(typed) ?? typed].some((q) => q.split(" ").every((t) => words.has(t))) ? 1.5 : 1;
}

/**
 * Gear worth finding by name, from an equipment code. A pull-up bar or a box is left out: its
 * name is also a movement, so "pull ups" would find everything done on a bar.
 */
const GEAR_WORDS: Record<string, string> = {
  barbell: "barbell", kettlebell: "kettlebell", dumbbell: "dumbbell", dumbbells: "dumbbell", rower: "rower", rowerg: "rower",
  sandbag: "sandbag", mace: "mace macebell steel club clubbell", trx: "trx", ghd: "ghd", rings: "rings", rope: "rope", jumprope: "jump rope", weightedvest: "weighted vest", vest: "weighted vest",
  cable: "cable", latpulldown: "cable", machine: "machine", airbike: "air bike", skierg: "ski erg", sled: "sled", battleropes: "battle ropes",
  resistancebands: "resistance band", medicineball: "medicine ball", slamball: "slam ball", treadmill: "treadmill", bodyweight: "bodyweight",
};
export const gearWords = (code: string | null | undefined) => GEAR_WORDS[(code ?? "").toLowerCase()] ?? "";

/** A movement as a workout writes it. "Row" and "500m Row" are rowing; "KB Rows" isn't. */
const moveText = (name: string) => normalize(/^([\d,]+ ?m )?row( \(| for |$)/i.test(name) ? `${name} rowing` : name);

/** Whether a workout's movement answers any word of a normalized search. */
export function moveMatches(name: string, typed: string) {
  const words = moveText(name).split(" ");
  const also = alsoTyped(typed);
  if (also) return also.split(" ").every((t) => answers(words, t));
  return typed.split(" ").filter(Boolean).some((t) => answers(words, t));
}

/** Everyday words for the muscles a stretch works. */
const BODY_WORDS: Record<string, string> = {
  glutes: "glutes butt", quads: "quads thighs legs", hamstrings: "hamstrings thighs legs", calves: "calves legs", "hip-flexors": "hip flexors",
  "lower-back": "lower back spine", "upper-back": "upper back spine", lats: "lats back", core: "core abs", biceps: "biceps arms", triceps: "triceps arms",
  forearms: "forearms arms wrists",
};

/** What a stretch can be found by: name, type, focus areas and the main muscles it works. */
export function stretchText(s: { name: string; kind?: string | null; focus: string[]; muscles: string[] }) {
  const groin = /adductor|butterfly|frog|straddle/i.test(s.name) ? "adductors groin inner thighs" : "";
  const foot = /\b(toes?|foot|feet|ankles?|shin)\b/i.test(s.name) || s.focus.includes("Feet") ? "feet" : "";
  const sole = /\b(toes?|foot|feet)\b/i.test(s.name) ? "sole arch plantar fascia fasciitis" : "";
  const back = s.muscles.includes("lower-back") ? "backpain" : "";
  return normalize([s.name, s.kind, ...s.focus, ...s.muscles.map((m) => BODY_WORDS[m] ?? m), groin, foot, sole, back].filter(Boolean).join(" "));
}

/** What a stretch routine can be found by: name, type and focus areas. */
export function routineText(r: { name: string; kind?: string | null; focus: string[] }) {
  return normalize([r.name, r.kind, ...r.focus, "stretch routine", /lower back/i.test(r.name) ? "backpain" : ""].filter(Boolean).join(" "));
}

/**
 * The lengths a workout answers, from its estimate: "20 min" is 20 minutes, "15–25 min" is 15,
 * 20 and 25. An exact length is written "len20min" and a range "len20mins", which puts exact
 * ones first (searchScore) while both match, and "over 50" doesn't find 50-minute workouts.
 */
function lengths(estimate: string | null | undefined) {
  const m = (estimate ?? "").match(/^(\d+)(?:\s*[–-]\s*(\d+))? min/);
  if (!m) return [];
  const lo = Number(m[1]);
  const hi = Number(m[2] ?? m[1]);
  if (lo === hi) return [`len${lo}min`];
  const out = new Set([lo, hi]);
  for (let n = Math.ceil(lo / 5) * 5; n < hi; n += 5) out.add(n);
  return [...out].map((n) => `len${n}mins`);
}

/** The kinds of workout people name: "hero wods", "classic benchmark". */
const CATEGORY_WORDS: Record<string, string> = { hero: "hero", classic_benchmark: "classic benchmark", competition: "competition", community: "community", original: "original" };

/** What a workout can be found by: name, kind, scheme, length, movements and gear. */
export function workoutText(w: {
  name: string;
  scheme?: string | null;
  movements?: { name: string }[] | null;
  equipment?: string[] | null;
  category?: string | null;
  format?: string | null;
  duration_estimate?: string | null;
}) {
  const moves = (w.movements ?? []).map((m) => moveText(m.name));
  // Most workouts list bodyweight among their gear; only those with nothing else need no equipment.
  const needs = (w.equipment ?? []).filter((e) => e !== "bodyweight" && e !== "running");
  const gear = needs.length ? [...new Set(needs.map(gearWords))] : ["bodyweight no equipment"];
  const hiit = /^(emom|amrap|tabata)/i.test(w.format ?? "") ? "hiit" : "";
  return normalize([w.name, CATEGORY_WORDS[w.category ?? ""], "workout wod", w.scheme, hiit, ...lengths(w.duration_estimate), ...moves, ...gear].filter(Boolean).join(" "));
}

/** Letters to add, drop, change or swap to turn a into b; stops counting above max. */
export function editDistance(a: string, b: string, max: number) {
  if (Math.abs(a.length - b.length) > max) return max + 1;
  let before: number[] = [];
  let prev = Array.from({ length: b.length + 1 }, (_, j) => j);
  for (let i = 1; i <= a.length; i++) {
    const row = [i];
    for (let j = 1; j <= b.length; j++) {
      const same = a[i - 1] === b[j - 1];
      row[j] = Math.min(prev[j] + 1, row[j - 1] + 1, prev[j - 1] + (same ? 0 : 1));
      if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) row[j] = Math.min(row[j], before[j - 2] + 1);
    }
    if (Math.min(...row) > max) return max + 1;
    before = prev;
    prev = row;
  }
  return prev[b.length];
}

/** Spelled right, just not on the site: "pilates" isn't "plates" and "ruck" isn't "rack". */
const REAL_WORDS = new Set(["pilates", "ruck", "rucks", "rucking", "hyrox"]);

/** Roughly how a word sounds, so "murf" meets "murph" and "cyndi" meets "cindy". */
const sound = (w: string) => w.replace(/ph/g, "f").replace(/y/g, "i").replace(/ck/g, "k").replace(/(.)\1+/g, "$1");

/**
 * The closest spelling the site knows for a search that found nothing: "bariak" → "buriak",
 * "doubleunders" → "double unders", "dead lift" → "deadlift" (Dec 16 2026: a visitor searched "bariak",
 * a workout they had just read, and got nothing). Null when there is no close word.
 * Only for searches with no results, so a search that works is never second-guessed.
 *
 * titles: every name on the site. Short words and numbers are left as typed.
 */
export function suggestSpelling(query: string, titles: string[]): string | null {
  const typed = normalize(query);
  const terms = typed.split(" ").filter(Boolean);
  if (!terms.length || terms.some((t) => REAL_WORDS.has(t))) return null;

  /** Each known word (and each pair written as one word), what it stands for, how often it's used. */
  const known = new Map<string, { means: string; uses: number }>();
  const add = (key: string, means: string) => {
    const k = known.get(key);
    if (k) k.uses++;
    else known.set(key, { means, uses: 1 });
  };
  const texts = titles.map(normalize);
  for (const text of texts) {
    const words = text.split(" ").filter(Boolean);
    words.forEach((w, i) => {
      add(w, w);
      if (w.length > 4 && w.endsWith("s") && !w.endsWith("ss")) add(w.slice(0, -1), w.slice(0, -1));
      const next = words[i + 1];
      if (!next) return;
      add(w + next, `${w} ${next}`);
      if (next.endsWith("s")) add(w + next.slice(0, -1), `${w} ${next.slice(0, -1)}`);
    });
  }

  const closest = (term: string): string | null => {
    if (term.length < 4 || /\d/.test(term)) return null;
    const exact = known.get(term);
    if (exact) return exact.means;
    const max = term.length >= 6 ? 2 : 1;
    let best: { means: string; d: number; uses: number } | null = null;
    for (const [key, { means, uses }] of known) {
      if (key.length < 4) continue;
      const d = sound(term) === sound(key) ? 1 : editDistance(term, key, max);
      // Two letters off is only a near miss when the word at least starts the same.
      if (d > max || (d === 2 && key[0] !== term[0])) continue;
      if (!best || d < best.d || (d === best.d && uses > best.uses)) best = { means, d, uses };
    }
    return best?.means ?? null;
  };

  const out: string[] = [];
  for (let i = 0; i < terms.length; i++) {
    // Two words the site writes as one: "dead lift".
    const joined = terms[i + 1] ? known.get(terms[i] + terms[i + 1]) : undefined;
    if (joined && !joined.means.includes(" ")) {
      out.push(joined.means);
      i++;
      continue;
    }
    const found = texts.some((t) => answers(t.split(" "), terms[i]));
    out.push(found ? terms[i] : (closest(terms[i]) ?? terms[i]));
  }
  const result = out.join(" ");
  return result === typed ? null : result;
}
