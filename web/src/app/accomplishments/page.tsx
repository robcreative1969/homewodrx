import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { Card } from "@/components/Card";
import { BadgeMark } from "@/components/challenge/BadgeMark";
import { secondaryButton } from "@/components/account/ui";
import { createClient } from "@/lib/supabase/server";
import { CHALLENGES, challengeProgress, currentChallenge, type ChallengeEntry } from "@/lib/challenges";
import { todayEastern } from "@/lib/daily";

export const metadata: Metadata = { title: "Accomplishments", robots: { index: false } };

export default async function AccomplishmentsPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login?next=/accomplishments");

  // Badges come from the days this member has logged a workout (results are private to them).
  const { data } = await supabase
    .from("results")
    .select("source,daily20_date,date")
    .eq("user_id", user.id)
    .gte("date", CHALLENGES[0].first)
    .limit(5000);
  const entries = (data as ChallengeEntry[] | null) ?? [];

  const today = todayEastern();
  const current = currentChallenge(today);
  const running = today >= current.first && today <= current.last;
  // Newest challenge first; a challenge shows once it has started.
  const shown = [...CHALLENGES].reverse().filter((c) => today >= c.first);
  const anyEarned = shown.some((c) => challengeProgress(c, entries).earned.length > 0);

  return (
    <div className="mx-auto flex w-full max-w-xl flex-col gap-4 px-4 pt-5 pb-8 md:max-w-3xl">
      <div>
        <h1 className="m-0 text-[32px] font-extrabold tracking-tight">Accomplishments</h1>
        <p className="m-0 text-ink-2">Badges you&apos;ve earned in HomeWODRx challenges.</p>
      </div>

      {!anyEarned ? (
        <Card>
          <p className="m-0 text-[15px] text-ink-2">
            {running
              ? `No badges yet. Log a workout on 10 days in ${current.label.split(" ")[0]} for your first one.`
              : `No badges yet. ${current.title} starts soon. Log a workout on 10 days that month for your first one.`}
          </p>
          <Link href="/challenge" className={secondaryButton}>See {current.title}</Link>
        </Card>
      ) : null}

      {shown.map((c) => {
        const p = challengeProgress(c, entries);
        const live = today <= c.last;
        return (
          <Card
            key={c.slug}
            title={c.title}
            labelledBy={`ch-${c.slug}`}
            aside={<span className="font-mono text-[13px] text-ink-2">{p.count} {p.count === 1 ? "day" : "days"}</span>}
          >
            <ul className="m-0 flex list-none flex-col p-0 md:grid md:grid-cols-3 md:gap-4">
              {c.tiers.map((t) => {
                const earned = p.count >= t.count;
                return (
                  <li key={t.count} className="flex items-center gap-4 border-t border-divider py-3 first:border-t-0 first:pt-0 md:border-t-0 md:py-0">
                    <BadgeMark count={t.count} tag={c.badgeTag} earned={earned} />
                    <span className="flex flex-col">
                      <span className="font-bold">{t.name}</span>
                      <span className="text-sm text-ink-2">
                        {earned ? "Earned" : live ? `${t.count - p.count} to go` : "Not earned"}
                      </span>
                    </span>
                  </li>
                );
              })}
            </ul>
            {live ? (
              <Link href="/challenge" className={secondaryButton}>See your progress</Link>
            ) : null}
          </Card>
        );
      })}
    </div>
  );
}
