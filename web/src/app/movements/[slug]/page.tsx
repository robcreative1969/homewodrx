import { ShareButton } from "@/components/ShareButton";
import type { Metadata } from "next";
import { OG_IMAGE } from "@/lib/site";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Card } from "@/components/Card";
import { splitLede } from "@/lib/lede";
import { VideoPlayer } from "@/components/VideoPlayer";
import { Weight } from "@/components/weights/Weight";
import { categoryLabel } from "@/lib/labels";
import {
  getMovement,
  bodyAreaLabel,
  equipmentGroup,
  scalingLevelLabel,
  workoutsWithMovement,
} from "@/lib/movements";
import { youtubeId } from "@/lib/youtube";
import { BodyMap } from "@/components/BodyMap";
import { mainMuscles, muscleIndex } from "@/lib/muscles";

export const revalidate = 3600;

// Built on first visit, then cached (revalidate below), so a deploy doesn't load every
// page from the database at once (Supabase Disk IO budget, Nov 25).
export async function generateStaticParams() {
  return [];
}

export async function generateMetadata({ params }: PageProps<"/movements/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const m = await getMovement(slug);
  if (!m) return {};
  const title = m.youtube_url ? `${m.name}: how to do them, with video` : `${m.name}: how to do them`;
  const description = (m.description ?? "").slice(0, 155);
  return {
    title,
    description,
    alternates: { canonical: `https://homewodrx.com/movements/${m.slug}` },
    openGraph: { url: `https://homewodrx.com/movements/${m.slug}`, siteName: "HomeWODRx", title, description, type: "article", images: [OG_IMAGE] },
  };
}

export default async function MovementPage({ params }: PageProps<"/movements/[slug]">) {
  const { slug } = await params;
  const m = await getMovement(slug);
  if (!m) notFound();

  const video = youtubeId(m.youtube_url);
  const intro = splitLede(m.description);
  const workouts = await workoutsWithMovement(m.slug);
  const area = bodyAreaLabel(m.body_area);
  const gear = equipmentGroup(m.equipment_category);
  // The body map replaces the old muscle sentence; that sentence shows only if a movement has no groups yet.
  const muscleMap = (await muscleIndex()).get(m.slug);
  const worksLine = mainMuscles(muscleMap) ?? m.muscles;

  return (
    <div className="flex flex-col">
      <div className="mx-auto w-full max-w-5xl lg:grid lg:grid-cols-[2fr_1fr] lg:items-center lg:gap-8 lg:px-4 lg:pt-6">
        {video ? (
          <div className="sm:px-4 sm:pt-4 lg:p-0">
            <VideoPlayer videoId={video} title={`${m.name} demo video`} rounded={false} priority />
          </div>
        ) : null}
        <section className={`flex flex-col gap-2.5 px-4 pt-4 lg:p-0 ${video ? "" : "lg:col-span-2"}`}>
          <div className="flex items-center justify-between gap-3">
            <nav aria-label="Breadcrumb" className="text-[13px] text-ink-3">
              <Link href="/movements" className="text-ink-2">Movements</Link>
              {" › "}
              {m.body_area ? <Link href={`/movements?area=${m.body_area}`} className="text-ink-2">{area}</Link> : area}
              {" · "}
              <Link href={`/movements?equipment=${gear.key}`} className="text-ink-2">{gear.label}</Link>
            </nav>
            <ShareButton title={m.name} />
          </div>
          <h1 className="m-0 text-[40px] leading-none font-extrabold tracking-tight">{m.name}</h1>
          {intro.lede ? <p className="m-0 text-ink-2"><Weight text={intro.lede} hint={m.name} /></p> : null}
          {worksLine || m.machine ? (
            <dl className="m-0 grid grid-cols-1 gap-2.5 rounded-2xl border border-line bg-surface px-4 py-3.5 text-sm">
              {worksLine ? (
                <div className="flex flex-col"><dt className="text-ink-3">Works</dt><dd className="m-0 font-semibold">{worksLine}</dd></div>
              ) : null}
              {m.machine ? (
                <div className="flex flex-col">
                  <dt className="text-ink-3">Done on</dt>
                  <dd className="m-0 font-semibold"><Link href={`/machines/${m.machine.slug}`} className="text-ink">{m.machine.name}</Link></dd>
                </div>
              ) : null}
            </dl>
          ) : null}
        </section>
      </div>

      <div className="mx-auto flex w-full max-w-5xl flex-col gap-4 px-4 pt-4 pb-8">
        {muscleMap?.main.length ? <BodyMap map={muscleMap} /> : null}
        {intro.rest ? (
          <Card title="About the movement" labelledBy="about">
            <p className="m-0 text-[15px]"><Weight text={intro.rest} hint={m.name} /></p>
          </Card>
        ) : null}

        {m.tips?.length ? (
          <Card title="How to do it" labelledBy="how-to">
            <ol className="m-0 flex flex-col gap-2 pl-5 text-[15px]">
              {m.tips.map((t) => (
                <li key={t}><Weight text={t} hint={m.name} /></li>
              ))}
            </ol>
          </Card>
        ) : null}

        {m.common_faults.length ? (
          <Card title="Common faults" labelledBy="faults">
            <ul className="m-0 flex list-none flex-col p-0 text-[15px]">
              {m.common_faults.map((f) => (
                <li key={f.mistake} className="flex flex-col border-t border-divider py-2.5">
                  <span className="font-bold">{f.mistake}</span>
                  <span className="text-ink-2"><Weight text={f.fix} hint={m.name} /></span>
                </li>
              ))}
            </ul>
          </Card>
        ) : null}

        {m.scaling_options.length ? (
          <Card title="Easier and harder versions" labelledBy="versions">
            <ul className="m-0 flex list-none flex-col p-0 text-[15px]">
              {m.scaling_options.map((s) => (
                <li key={`${s.level}-${s.movement}`} className="flex gap-3 border-t border-divider py-2.5">
                  <span className="w-[84px] shrink-0 font-bold">{scalingLevelLabel(s.level)}</span>
                  <span className="flex flex-col">
                    <span className="font-semibold">{s.movement}</span>
                    {s.notes ? <span className="text-ink-2"><Weight text={s.notes} hint={`${s.movement} ${m.name}`} /></span> : null}
                  </span>
                </li>
              ))}
            </ul>
          </Card>
        ) : null}

        {workouts.length ? (
          <section aria-labelledby="in-workouts" className="flex flex-col gap-2.5">
            <h2 id="in-workouts" className="m-0 px-1 text-lg font-bold">
              Workouts with {m.name.toLowerCase()}
            </h2>
            <div className="grid grid-cols-2 gap-2">
              {workouts.slice(0, 8).map((w) => (
                <Link
                  key={w.slug}
                  href={`/workouts/${w.slug}`}
                  className="flex flex-col rounded-[14px] border border-line bg-surface px-3.5 py-3 text-ink no-underline"
                >
                  <span className="text-[17px] font-extrabold">{w.name}</span>
                  <span className="text-[13px] text-ink-2">{categoryLabel(w.category)}</span>
                </Link>
              ))}
            </div>
            {workouts.length > 8 ? (
              <p className="m-0 px-1 text-sm text-ink-2">
                And <span className="font-mono">{workouts.length - 8}</span> more.
              </p>
            ) : null}
          </section>
        ) : null}
      </div>
    </div>
  );
}
