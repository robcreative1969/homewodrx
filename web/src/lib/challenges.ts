// Monthly challenges and the badges they award. Safe to use in the browser.
//
// Rules (Rob, Nov 29 2026; widened Dec 8 2026 from Daily 20s only to any workout):
//   - Every workout logged for a day in the challenge month counts: the Daily 20, a
//     library workout, a WOD Builder workout, or a run, ride or other activity. Two
//     workouts on one day count as two (Rob: you get the benefit of both).
//   - Each Daily 20 counts once, so logging the same day's Daily 20 twice by mistake
//     doesn't double it. A month's Daily 20 done later (catching up) counts too.
//   - Nobody's count went down when the rule widened: every Daily 20 that counted
//     before still counts.
//   - Three badges: 10, 20 and 30 workouts.
//   - Progress is read from what a member has logged, so nothing extra is stored.
//   - Nobody sees anyone else's progress, and the page never shows how many joined.

export type ChallengeTier = { count: number; name: string; note: string };

export type Challenge = {
  slug: string;
  /** "2026-12" */
  month: string;
  title: string;
  /** The short name used in History and headings: "December 2026". */
  label: string;
  /** The tag printed on the badge itself: "DEC ’26". */
  badgeTag: string;
  first: string;
  last: string;
  days: number;
  tiers: ChallengeTier[];
};

function lastDayOf(month: string) {
  const [y, m] = month.split("-").map(Number);
  return new Date(Date.UTC(y, m, 0)).getUTCDate();
}

function badgeTagFor(month: string) {
  const [y, m] = month.split("-").map(Number);
  const abbr = new Date(Date.UTC(y, m - 1, 15)).toLocaleDateString("en-US", { month: "short", timeZone: "UTC" });
  return `${abbr.toUpperCase()} \u2019${String(y).slice(2)}`;
}

function monthChallenge(month: string, title: string, label: string): Challenge {
  const days = lastDayOf(month);
  return {
    slug: month,
    month,
    title,
    label,
    badgeTag: badgeTagFor(month),
    first: `${month}-01`,
    last: `${month}-${String(days).padStart(2, "0")}`,
    days,
    tiers: [
      { count: 10, name: "10 workouts", note: "A strong start" },
      { count: 20, name: "20 workouts", note: "The challenge goal" },
      { count: 30, name: "30 workouts", note: "The top badge" },
    ],
  };
}

/** Every challenge, oldest first. Add a month here to run another. */
export const CHALLENGES: Challenge[] = [monthChallenge("2026-12", "The December Challenge", "December 2026")];

/** The challenge a result logged for `day` counts toward, if any. */
export function challengeFor(day: string): Challenge | undefined {
  return CHALLENGES.find((c) => day >= c.first && day <= c.last);
}

/** The challenge the /challenge page shows: the one running now, else the next one, else the latest. */
export function currentChallenge(today: string): Challenge {
  return (
    CHALLENGES.find((c) => today >= c.first && today <= c.last) ??
    CHALLENGES.find((c) => today < c.first) ??
    CHALLENGES[CHALLENGES.length - 1]
  );
}

/** The fields progress needs from a logged result. */
export type ChallengeEntry = { source: string; daily20_date: string | null; date: string };

export type ChallengeProgress = {
  /** Days with a workout logged (and Daily 20s caught up), as YYYY-MM-DD, for the calendar. */
  done: Set<string>;
  /** Workouts that count. */
  count: number;
  earned: ChallengeTier[];
  /** The next badge to aim for, or null once all are earned. */
  next: ChallengeTier | null;
};

export function challengeProgress(c: Challenge, entries: ChallengeEntry[]): ChallengeProgress {
  const done = new Set<string>();
  const daily20s = new Set<string>();
  let count = 0;
  for (const e of entries) {
    if (e.date < c.first || e.date > c.last) continue; // logged for a day outside the month
    if (e.source === "daily20" && e.daily20_date) {
      if (daily20s.has(e.daily20_date)) continue; // the same Daily 20 logged twice counts once
      daily20s.add(e.daily20_date);
      // A caught-up Daily 20 also fills in its own day on the calendar.
      if (e.daily20_date >= c.first && e.daily20_date <= c.last) done.add(e.daily20_date);
    }
    done.add(e.date);
    count++;
  }
  const earned = c.tiers.filter((t) => count >= t.count);
  return { done, count, earned, next: c.tiers.find((t) => count < t.count) ?? null };
}

export type Badge = { challenge: Challenge; tier: ChallengeTier };

/** Every badge a member has earned across all challenges, newest challenge first. */
export function earnedBadges(entries: ChallengeEntry[]): Badge[] {
  return [...CHALLENGES]
    .reverse()
    .flatMap((c) => challengeProgress(c, entries).earned.map((tier) => ({ challenge: c, tier })).reverse());
}
