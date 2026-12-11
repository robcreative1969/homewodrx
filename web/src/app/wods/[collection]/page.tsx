import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Card } from "@/components/Card";
import { PageBanner } from "@/components/PageBanner";
import { VideoPlayer } from "@/components/VideoPlayer";
import { WorkoutCard } from "@/components/WorkoutCard";
import { COLLECTIONS, collection, collectionWorkouts, fill } from "@/lib/collections";
import { listWorkouts } from "@/lib/workouts";

// A collection page: the library's workouts for one kind of search ("kettlebell WODs").

export const dynamicParams = false;
// Refresh hourly so workouts added by SQL show up without a redeploy (like the workout pages).
export const revalidate = 3600;

export function generateStaticParams() {
  return COLLECTIONS.map((c) => ({ collection: c.slug }));
}

async function load(slug: string) {
  const c = collection(slug);
  if (!c) return null;
  const workouts = collectionWorkouts(c, await listWorkouts());
  return { c, workouts };
}

export async function generateMetadata({ params }: PageProps<"/wods/[collection]">): Promise<Metadata> {
  const found = await load((await params).collection);
  if (!found) return {};
  const { c, workouts } = found;
  const url = `https://homewodrx.com/wods/${c.slug}`;
  const title = fill(c.title, workouts.length);
  const description = fill(c.description, workouts.length);
  return { title, description, alternates: { canonical: url }, openGraph: { url, title, description } };
}

const chip = "flex min-h-11 items-center rounded-full border-[1.5px] border-chip-line bg-surface px-3.5 text-sm font-semibold text-ink no-underline";

export default async function CollectionPage({ params }: PageProps<"/wods/[collection]">) {
  const found = await load((await params).collection);
  if (!found) notFound();
  const { c, workouts } = found;
  const others = COLLECTIONS.filter((o) => o.slug !== c.slug);
  const faqData = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: c.faqs.map((f) => ({ "@type": "Question", name: f.question, acceptedAnswer: { "@type": "Answer", text: f.answer } })),
  };

  return (
    <div className="mx-auto flex max-w-5xl flex-col gap-4 px-4 pt-5 pb-8">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqData).replace(/</g, "\\u003c") }} />
      <div className="flex max-w-2xl flex-col gap-1">
        <p className="m-0 text-sm font-semibold"><Link href="/workouts" className="text-ink-2 no-underline hover:underline">Workouts</Link></p>
        <h1 className="m-0 text-[32px] font-extrabold tracking-tight">{c.name}</h1>
        <p className="m-0 text-ink-2">
          {/* No count until there are workouts (a new collection can go live before its SQL runs). */}
          {workouts.length ? <><span className="font-mono font-bold text-ink">{workouts.length}</span> workouts. </> : null}
          {c.intro}
        </p>
        {c.seeAlso ? (
          <p className="m-0 text-[15px] text-ink-2">
            {c.seeAlso.before}
            <Link href={c.seeAlso.href} className="font-semibold text-ink">{c.seeAlso.link}</Link>
            {c.seeAlso.after}
          </p>
        ) : null}
      </div>

      <PageBanner {...c.banner} />

      {workouts.length ? (
        <ul className="m-0 grid list-none grid-cols-1 gap-2 p-0 sm:grid-cols-2 lg:grid-cols-3">
          {workouts.map((w) => (
            <li key={w.slug}>
              <WorkoutCard w={w} showCategory />
            </li>
          ))}
        </ul>
      ) : null}

      {c.videos?.length ? (
        <section aria-labelledby="follow-along" className="flex flex-col gap-2.5">
          <div className="flex flex-col gap-1 px-1">
            <h2 id="follow-along" className="m-0 text-lg font-bold">Follow along with a coach</h2>
            <p className="m-0 text-[15px] text-ink-2">These videos are made by other coaches and play from YouTube.</p>
          </div>
          <ul className="m-0 grid list-none grid-cols-1 gap-3 p-0 sm:grid-cols-2 lg:grid-cols-4">
            {c.videos.map((v) => (
              <li key={v.youtubeId} className="flex flex-col gap-2 rounded-2xl border border-line bg-surface p-2.5">
                <VideoPlayer videoId={v.youtubeId} title={`${v.title} by ${v.creator}`} />
                <div className="flex flex-col gap-0.5 px-1 pb-1">
                  <span className="font-bold leading-snug">{v.title}</span>
                  <span className="text-[13px] text-ink-2">
                    {v.creator} · {v.level} · <span className="font-mono">{v.minutes} min</span>
                  </span>
                </div>
              </li>
            ))}
          </ul>
        </section>
      ) : null}

      <div className="grid gap-4 lg:grid-cols-2 lg:items-start">
        <Card title="Want something new?" labelledBy="own">
          <p className="m-0 text-[15px] text-ink-2">One tap and the WOD Builder makes you a fresh 20-minute {c.builder.what}. Change the time or focus there and build again.</p>
          <div className="flex flex-wrap gap-2">
            <Link href={c.builder.href} className="flex h-12 items-center rounded-xl bg-accent px-4 font-bold text-accent-ink no-underline">{c.builder.label}</Link>
            <Link href={c.timerHref ?? "/timer"} className="flex h-12 items-center rounded-xl border-[1.5px] border-chip-line px-4 font-bold text-ink no-underline">WOD Timer</Link>
          </div>
        </Card>
        <Card title="Questions" labelledBy="faq">
          <div className="flex flex-col">
            {c.faqs.map((f) => (
              <details key={f.question} className="border-t border-divider py-3">
                <summary className="cursor-pointer font-semibold">{f.question}</summary>
                <p className="m-0 mt-2 text-[15px] text-ink-2">{f.answer}</p>
              </details>
            ))}
          </div>
        </Card>
      </div>

      {others.length ? (
        <section aria-labelledby="more-collections" className="flex flex-col gap-2.5">
          <h2 id="more-collections" className="m-0 px-1 text-lg font-bold">More collections</h2>
          <ul className="m-0 flex list-none flex-wrap gap-2 p-0">
            {others.map((o) => (
              <li key={o.slug}><Link href={`/wods/${o.slug}`} className={chip}>{o.short}</Link></li>
            ))}
          </ul>
        </section>
      ) : null}
    </div>
  );
}
