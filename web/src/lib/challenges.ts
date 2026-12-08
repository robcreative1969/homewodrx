// Monthly challenges and the badges they award. Safe to use in the browser.
//
// Rules (Rob, Nov 29 2026; widened Dec 8 2026 from Daily 20s only to any workout):
//   - A day counts when anything is logged for it in the challenge month: the Daily 20,
//     a library workout, a WOD Builder workout, or a run, ride or other activity.
//     Each day counts once, however many things are logged on it.
//   - A month's Daily 20 done later (catching up) still fills in its own day, as before
//     Dec 8, as long as it's logged by the month's last day. So nobody lost progress
//     when the rule widened.
//   - Three badges: 10, 20 and 30 days.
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
      { count: 10, name: "10 days", note: "A strong start" },
      { count: 20, name: "20 days", note: "The challenge goal" },
      // 30, not every day (Rob, Nov 29): a top goal without requiring a perfect month.
      { count: Math.min(30, days), name: `${Math.min(30, days)} days`, note: "Nearly every day" },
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
  /** The days that count, as YYYY-MM-DD. */
  done: Set<string>;
  count: number;
  earned: ChallengeTier[];
  /** The next badge to aim for, or null once all are earned. */
  next: ChallengeTier | null;
};

export function challengeProgress(c: Challenge, entries: ChallengeEntry[]): ChallengeProgress {
  const done = new Set<string>();
  for (const e of entries) {
    if (e.date < c.first || e.date > c.last) continue; // logged for a day outside the month
    // Anything logged for a day in the month counts for that day.
    done.add(e.date);
    // A catch-up Daily 20 also fills in the day it was the Daily 20 for.
    if (e.source === "daily20" && e.daily20_date && e.daily20_date >= c.first && e.daily20_date <= c.last) {
      done.add(e.daily20_date);
    }
  }
  const count = done.size;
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
