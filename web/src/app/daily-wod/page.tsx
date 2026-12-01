import type { Metadata } from "next";
import { permanentRedirect } from "next/navigation";
import { DailyView } from "@/components/daily/DailyView";
import { isDateString, todayEastern } from "@/lib/daily";

export const metadata: Metadata = {
  title: "The Daily 20 and The Daily 10",
  description: "A new, free 20-minute workout and 10-minute stretch routine every day.",
  alternates: { canonical: "https://homewodrx.com/daily-wod" },
};

export default async function DailyPage({ searchParams }: PageProps<"/daily-wod">) {
  const { date: asked } = await searchParams;
  const today = todayEastern();
  // Old links (?date=) go to the day's own page. The future stays a surprise.
  if (isDateString(asked) && asked < today) permanentRedirect(`/daily-wod/${asked}`);
  return <DailyView date={today} />;
}
