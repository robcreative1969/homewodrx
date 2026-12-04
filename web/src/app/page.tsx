import type { Metadata } from "next";
import Link from "next/link";
import { OG_IMAGE } from "@/lib/site";
import { EmailSignup } from "@/components/EmailSignup";
import { HeroTiles } from "@/components/HeroTiles";
import { HomeAccountPromo } from "@/components/account/HomeAccountPromo";
import { PostThumb } from "@/components/PostThumb";
import { formatDate, listPosts } from "@/lib/blog";
import { getDaily10, getDaily20, todayEastern } from "@/lib/daily";
import { CATEGORIES } from "@/lib/labels";
import { listMovements } from "@/lib/movements";
import { listStretches } from "@/lib/stretches";
import { listWorkouts } from "@/lib/workouts";
import { BadgeMark } from "@/components/challenge/BadgeMark";
import { currentChallenge } from "@/lib/challenges";

// Rebuilt every ten minutes, so "Today" turns over shortly after midnight Eastern.
export const revalidate = 600;

// The home page's own og:url (other pages without one fall back to their canonical link).
export const metadata: Metadata = {
  alternates: { canonical: "https://homewodrx.com/" },
  openGraph: { url: "https://homewodrx.com/", type: "website", siteName: "HomeWODRx", images: [OG_IMAGE] },
};

export default async function Home() {
  const today = todayEastern();
  const [workouts, movements, stretches, wod, stretch] = await Promise.all([
    listWorkouts(),
    listMovements(),
    listStretches(),
    getDaily20(today),
    getDaily10(today),
  ]);
  const counts = new Map<string, number>();
  for (const w of workouts) counts.set(w.category, (counts.get(w.category) ?? 0) + 1);
  const categories = CATEGORIES.filter((c) => counts.get(c.code));
  const posts = (await listPosts()).slice(0, 4);
  // The monthly challenge, from a week before it starts until its last day.
  const challenge = currentChallenge(today);
  const weekAhead = new Date(`${today}T12:00:00Z`);
  weekAhead.setUTCDate(weekAhead.getUTCDate() + 7);
  const showChallenge = today <= challenge.last && weekAhead.toISOString().slice(0, 10) >= challenge.first;
  const challengeMonth = challenge.label.split(" ")[0];

  return (
    <div className="mx-auto flex max-w-5xl flex-col gap-6 px-4 pt-6 pb-8">
      <section className="flex flex-col gap-3.5">
        <h1 className="m-0 text-[40px] leading-[1.05] font-extrabold tracking-tight sm:text-5xl">
          Program your training. Then go do it.
        </h1>
        <p className="m-0 text-[17px] text-ink-2">
          Benchmark workouts, a WOD Builder and a new Daily 20 every day, for training at the box, the health club, at home or on the go.
        </p>
        <div className="flex flex-col gap-2 sm:flex-row">
          <Link href="/wodbuilder" className="flex h-14 items-center justify-center rounded-[14px] bg-accent px-6 text-[17px] font-bold text-accent-ink no-underline">
            Build a workout
          </Link>
          <Link href="/daily-wod" className="flex h-[50px] items-center justify-center rounded-[14px] border-[1.5px] border-ink bg-surface px-6 font-bold text-ink no-underline">
            See today&apos;s Daily 20
          </Link>
        </div>
      </section>

      <HeroTiles />

      {showChallenge ? (
        <section aria-labelledby="challenge" className="flex flex-col gap-3 rounded-2xl border border-line bg-surface p-[18px] sm:flex-row sm:items-center sm:justify-between">
          <div className="flex flex-col gap-1.5">
            <h2 id="challenge" className="m-0 text-[22px] font-extrabold tracking-tight">{challenge.title}</h2>
            <p className="m-0 text-[15px] text-ink-2">
              Do 20 Daily 20s in {challengeMonth}. Missed a day? You can still catch up. Earn badges at {challenge.tiers.map((t) => t.count).join(", ").replace(/, (\d+)$/, " and $1")}. Free to join with a free account.
            </p>
            <Link href="/challenge" className="mt-1 flex h-12 items-center justify-center self-start rounded-xl bg-accent px-5 font-bold text-accent-ink no-underline">
              See the challenge
            </Link>
          </div>
          <div className="flex gap-2" aria-hidden="true">
            {challenge.tiers.map((t) => (
              <BadgeMark key={t.count} count={t.count} tag={challenge.badgeTag} earned size={64} />
            ))}
          </div>
        </section>
      ) : null}

      <section aria-labelledby="today" className="flex flex-col gap-3 rounded-2xl border border-line bg-surface p-[18px]">
        <div className="flex items-baseline justify-between">
          <h2 id="today" className="m-0 text-lg font-bold">Today</h2>
          <span className="font-mono text-[13px] text-ink-2">
            {new Date(`${today}T12:00:00Z`).toLocaleDateString("en-US", { weekday: "short", month: "short", day: "numeric", timeZone: "UTC" })}
          </span>
        </div>
        <div className="grid grid-cols-2 gap-2">
          <Link href="/daily-wod" className="flex min-h-[124px] flex-col gap-1 rounded-[14px] bg-ink p-3.5 text-ground no-underline">
            <span className="text-[13px] opacity-80">Workout</span>
            <span className="text-xl leading-tight font-extrabold">The Daily 20</span>
            {wod ? (
              <span className="mt-auto font-mono text-[13px] opacity-90">
                {wod.formatLabel} · {wod.rows.length} movements
              </span>
            ) : null}
          </Link>
          <Link href="/daily-wod#daily-10-title" className="flex min-h-[124px] flex-col gap-1 rounded-[14px] bg-surface-muted p-3.5 text-ink no-underline">
            <span className="text-[13px] text-ink-2">Stretch</span>
            <span className="text-xl leading-tight font-extrabold">The Daily 10</span>
            {stretch ? (
              <span className="mt-auto font-mono text-[13px] text-ink-2">
                {stretch.label} · {stretch.totalMin} min
              </span>
            ) : null}
          </Link>
        </div>
        <p className="m-0 text-sm text-ink-2">New every day. Free.</p>
      </section>

      <HomeAccountPromo />

      <section aria-labelledby="library" className="flex flex-col gap-2.5">
        <h2 id="library" className="m-0 text-lg font-bold">The library</h2>
        <div className="grid grid-cols-3 gap-2">
          {[
            ["/workouts", workouts.length, "Workouts"],
            ["/movements", movements.length, "Movements"],
            ["/stretches", stretches.length, "Stretches"],
          ].map(([href, count, label]) => (
            <Link key={label} href={href as string} className="flex flex-col rounded-[14px] border border-line bg-surface p-3 text-ink no-underline">
              <span className="font-mono text-2xl font-bold">{count}</span>
              <span className="text-sm text-ink-2">{label}</span>
            </Link>
          ))}
        </div>
        <ul className="m-0 flex list-none flex-col rounded-2xl border border-line bg-surface px-4 py-1">
          {categories.map((c, i) => (
            <li key={c.code} className={i ? "border-t border-divider" : ""}>
              <Link href={`/workouts?category=${c.param}`} className="flex min-h-12 items-center justify-between font-semibold text-ink no-underline">
                <span>{c.label}</span>
                <span className="font-mono text-sm text-ink-2">{counts.get(c.code)}</span>
              </Link>
            </li>
          ))}
        </ul>
      </section>

      <EmailSignup source="homepage_digest" title="Get the Daily 20 by email" text="Today's workout and stretch in your inbox every morning. Free; unsubscribe anytime." />

      <section aria-labelledby="build" className="flex flex-col gap-2.5 rounded-2xl bg-footer p-5 text-footer-ink">
        <h2 id="build" className="m-0 text-[22px] font-extrabold tracking-tight text-white">Build your own workout</h2>
        <p className="m-0">
          Tell the WOD Builder what equipment you have and how long you&apos;ve got. It builds the workout and times it for you.
        </p>
        <Link href="/wodbuilder" className="flex min-h-11 items-center self-start rounded-xl bg-white px-4 font-bold text-[#16181d] no-underline">
          Open the WOD Builder
        </Link>
      </section>

      <section aria-labelledby="from-blog" className="flex flex-col gap-2.5">
        <div className="flex items-baseline justify-between">
          <h2 id="from-blog" className="m-0 text-lg font-bold">From the blog</h2>
          <Link href="/blog" className="text-sm font-semibold text-ink">All posts</Link>
        </div>
        <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
          {posts.map((p) => (
            <Link key={p.slug} href={`/blog/${p.slug}`} className="flex flex-col overflow-hidden rounded-2xl border border-line bg-surface text-ink no-underline">
              <PostThumb slug={p.slug} />
              <span className="flex flex-1 flex-col gap-1 p-4">
                <span className="text-xs font-bold tracking-wider text-accent-text uppercase">{p.categoryLabel}</span>
                <span className="text-[17px] leading-snug font-bold">{p.title}</span>
                <span className="mt-auto font-mono text-xs text-ink-2">{formatDate(p.date)} · {p.readTime}</span>
              </span>
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}
