// How the site search compares words, and how it recovers from a misspelling.
// Plain functions with no imports, so scripts/search.test.mjs can check them.

/** A word and its simple stems, so "rower" finds "rowing" and "swings" finds "swing". */
export function stems(t: string) {
  const out = [t];
  for (const end of ["ers", "er", "ing", "es", "s"]) {
    if (t.length > end.length + 2 && t.endsWith(end)) out.push(t.slice(0, -end.length));
  }
  return out;
}

/** Lower case, no punctuation, and "pullups" written like the site's "Pull-Ups". */
export function normalize(s: string) {
  return s.toLowerCase().normalize("NFKD").replace(/[^a-z0-9]+/g, " ").replace(/\b(pull|push|sit|chin|step|muscle|v)(ups?)\b/g, "$1 $2").trim();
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
};

/** A term's spellings: its stems and its short-name twins (kb ↔ kettlebell). */
export function variantsOf(term: string) {
  return [...stems(term), ...(SYNONYMS[term] ?? SYNONYMS[stems(term).at(-1)!] ?? []).flatMap(stems)];
}

/** Whether normalized text contains one spelling of a word. */
export function hasWord(text: string, v: string) {
  // Short words ("kb", "db") only as whole words, so "kb" doesn't match inside "kickback".
  return v.length <= 3 ? ` ${text} `.includes(` ${v} `) || text.split(" ").some((w) => w.startsWith(v) && w.length <= v.length + 1) : text.includes(v);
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
  if (!terms.length) return null;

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
    const found = variantsOf(terms[i]).some((v) => texts.some((t) => hasWord(t, v)));
    out.push(found ? terms[i] : (closest(terms[i]) ?? terms[i]));
  }
  const result = out.join(" ");
  return result === typed ? null : result;
}
