// Monthly Daily 20 challenges and the badges they award. Safe to use in the browser.
//
// Rules (Rob, Nov 29 2026):
//   - Any Daily 20 from the challenge month counts, as long as it's logged by the
//     month's last day. Missed days can be caught up; each date counts once.
//   - Three badges: 10, 20 and 30.
//   - Progress is read from the Daily 20s a member has logged, so nothing extra is
//     stored and days logged before the challenge page went live still count.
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
      { count: 10, name: "10 Daily 20s", note: "A strong start" },
      { count: 20, name: "20 Daily 20s", note: "The challenge goal" },
      // 30, not every day (Rob, Nov 29): a top goal without requiring a perfect month.
      { count: Math.min(30, days), name: `${Math.min(30, days)} Daily 20s`, note: "Nearly every day" },
    ],
  };
}

/** Every challenge, oldest first. Add a month here to run another. */
export const CHALLENGES: Challenge[] = [monthChallenge("2026-12", "The December Challenge", "December 2026")];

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
  /** The Daily 20 dates that count, as YYYY-MM-DD. */
  done: Set<string>;
  count: number;
  earned: ChallengeTier[];
  /** The next badge to aim for, or null once all are earned. */
  next: ChallengeTier | null;
};

export function challengeProgress(c: Challenge, entries: ChallengeEntry[]): ChallengeProgress {
  const done = new Set<string>();
  for (const e of entries) {
    if (e.source !== "daily20" || !e.daily20_date) continue;
    if (e.daily20_date < c.first || e.daily20_date > c.last) continue;
    if (e.date > c.last) continue; // logged after the month ended
    done.add(e.daily20_date);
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
