import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Card } from "@/components/Card";
import { TIMER_FORMATS, timerFormat } from "@/lib/timerOptions";
import { TimerForm } from "../TimerForm";

// One page per timer format (/timer/amrap, /timer/emom...), so each can be found on its own.

export const dynamicParams = false;

export function generateStaticParams() {
  return TIMER_FORMATS.map((t) => ({ format: t.slug }));
}

export async function generateMetadata({ params }: PageProps<"/timer/[format]">): Promise<Metadata> {
  const t = timerFormat((await params).format);
  if (!t) return {};
  const url = `https://homewodrx.com/timer/${t.slug}`;
  return {
    title: t.title,
    description: t.description,
    alternates: { canonical: url },
    openGraph: { url, title: t.title, description: t.description },
  };
}

const chip = "flex min-h-11 items-center rounded-full border-[1.5px] border-chip-line bg-surface px-3.5 text-sm font-semibold text-ink no-underline";

export default async function TimerFormatPage({ params }: PageProps<"/timer/[format]">) {
  const t = timerFormat((await params).format);
  if (!t) notFound();
  const others = TIMER_FORMATS.filter((o) => o.slug !== t.slug);
  const faqData = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: t.faqs.map((f) => ({ "@type": "Question", name: f.question, acceptedAnswer: { "@type": "Answer", text: f.answer } })),
  };

  return (
    <div className="mx-auto flex max-w-5xl flex-col gap-4 px-4 pt-5 pb-8">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqData).replace(/</g, "\\u003c") }} />
      <div className="flex max-w-2xl flex-col gap-1">
        <p className="m-0 text-sm font-semibold"><Link href="/timer" className="text-ink-2 no-underline hover:underline">WOD Timer</Link></p>
        <h1 className="m-0 text-[32px] font-extrabold tracking-tight">{t.label} Timer</h1>
        <p className="m-0 text-ink-2">{t.intro}</p>
      </div>

      {/* Laptops: start and how it works on the left, examples and questions on the right. */}
      <div className="grid gap-4 lg:grid-cols-2 lg:items-start">
        <div className="flex flex-col gap-4">
          <section aria-label={`Start the ${t.label} timer`} className="flex flex-col gap-3 rounded-2xl border border-line bg-surface p-[18px]">
            <TimerForm t={t} />
            <div className="flex flex-col gap-2">
              <h2 className="m-0 text-sm font-bold text-ink-2">Quick start</h2>
              <ul className="m-0 flex list-none flex-wrap gap-2 p-0">
                {t.presets.map((p) => (
                  <li key={p.query}><Link href={`/timer/go?${p.query}`} className={chip}>{p.label}</Link></li>
                ))}
              </ul>
            </div>
          </section>

          <Card title="How it works" labelledBy="how">
            <ul className="m-0 flex flex-col gap-1.5 pl-5 text-[15px] text-ink-2">
              {t.how.map((h) => <li key={h}>{h}</li>)}
            </ul>
          </Card>

        </div>
        <div className="flex flex-col gap-4">
          <Card title={`${t.label} workouts to try`} labelledBy="try">
            <ul className="m-0 flex list-none flex-wrap gap-2 p-0">
              {t.examples.map((e) => (
                <li key={e.slug}><Link href={`/workouts/${e.slug}`} className={chip}>{e.name}</Link></li>
              ))}
            </ul>
          </Card>

          <Card title="Questions" labelledBy="faq">
            <div className="flex flex-col">
              {t.faqs.map((f) => (
                <details key={f.question} className="border-t border-divider py-3">
                  <summary className="cursor-pointer font-semibold">{f.question}</summary>
                  <p className="m-0 mt-2 text-[15px] text-ink-2">{f.answer}</p>
                </details>
              ))}
            </div>
          </Card>

          <section aria-labelledby="other-timers" className="flex flex-col gap-2.5">
            <h2 id="other-timers" className="m-0 px-1 text-lg font-bold">Other timers</h2>
            <ul className="m-0 flex list-none flex-wrap gap-2 p-0">
              {others.map((o) => (
                <li key={o.slug}><Link href={`/timer/${o.slug}`} className={chip}>{o.label} timer</Link></li>
              ))}
            </ul>
          </section>
        </div>
      </div>
    </div>
  );
}
