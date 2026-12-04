import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import { DailyView } from "@/components/daily/DailyView";
import { ARCHIVE_START, bodyFocusLabel, formatLongDate, getDaily20, isDateString, todayEastern } from "@/lib/daily";
import { levelLabel } from "@/lib/labels";

/** A past day's Daily 20 on its own page, so each one can be found and shared. */
export async function generateMetadata({ params }: PageProps<"/daily-wod/[date]">): Promise<Metadata> {
  const { date } = await params;
  if (!isDateString(date) || date >= todayEastern()) return {};
  const wod = await getDaily20(date);
  const day = `${formatLongDate(date)}, ${date.slice(0, 4)}`;
  const moves = wod?.rows.map((r) => r.movement).slice(0, 5).join(", ");
  return {
    title: `The Daily 20 for ${day}`,
    description: wod
      ? `${wod.formatLabel}, ${bodyFocusLabel(wod.bodyFocus).toLowerCase()}, ${(levelLabel(wod.difficulty) ?? "").toLowerCase()}: ${moves}. A free 20-minute workout from HomeWODRx.`
      : `The free 20-minute HomeWODRx workout for ${day}.`,
    alternates: { canonical: `https://homewodrx.com/daily-wod/${date}` },
    // Days before the archive starts still open, but aren't offered to search engines.
    robots: date < ARCHIVE_START ? { index: false } : undefined,
  };
}

export default async function PastDayPage({ params, searchParams }: PageProps<"/daily-wod/[date]">) {
  const { date } = await params;
  if (!isDateString(date)) notFound();
  const today = todayEastern();
  if (date > today) notFound();
  if (date === today) {
    // Keep tracking tags (utm_*) when a dated link is opened on its own day.
    const q = new URLSearchParams();
    for (const [k, v] of Object.entries(await searchParams)) if (k.startsWith("utm_") && typeof v === "string") q.set(k, v);
    redirect(q.size ? `/daily-wod?${q}` : "/daily-wod");
  }
  return <DailyView date={date} />;
}
