import { ShareButton } from "@/components/ShareButton";
import { mainMuscles, muscleIndex, workoutMuscles } from "@/lib/muscles";
import { BodyMap } from "@/components/BodyMap";
import type { Metadata } from "next";
import { OG_IMAGE } from "@/lib/site";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Card } from "@/components/Card";
import { splitLede } from "@/lib/lede";
import { MachineMovements } from "@/components/movements/MachineMovements";
import { HowTo, InWorkouts, Parts, Versions } from "@/components/movements/MovementSections";
import { VideoPlayer } from "@/components/VideoPlayer";
import { getMachine, machineMovements, muscleGroupLabels } from "@/lib/machines";
import { bodyAreaLabel, getMovement, movementPages } from "@/lib/movements";
import { youtubeId } from "@/lib/youtube";

export const revalidate = 3600;

/**
 * A page shared with a movement shows one video, not the machine's and the movement's (Rob,
 * Dec 17 2026). It is the movement's demo, except here, where the machine's fits better: the
 * demo is a different grip, a long question-and-answer, or too short to show the setup.
 */
const MACHINE_VIDEO = new Set(["chest-supported-t-bar-row-machine", "bikeerg", "seated-leg-curl-machine", "standing-calf-raise-machine"]);

// Built on first visit, then cached (revalidate below), so a deploy doesn't load every
// page from the database at once (Supabase Disk IO budget, Nov 25).
export async function generateStaticParams() {
  return [];
}

export async function generateMetadata({ params }: PageProps<"/machines/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const m = await getMachine(slug);
  if (!m) return {};
  const [linked, pages] = await Promise.all([machineMovements(m.id), movementPages()]);
  const only = linked.find((mv) => pages.machineFor(mv.slug) === m.slug);
  // The one movement names the page; the machine's name stays in the title for searches.
  const title = !only ? `${m.name}: movements, setup and safety` : only.name === m.name ? `${m.name}: setup, technique and safety` : `${only.name}: how to do it on the ${m.name}`;
  const description = (m.overview ?? "").slice(0, 155);
  return {
    title,
    description,
    alternates: { canonical: `https://homewodrx.com/machines/${m.slug}` },
    openGraph: { url: `https://homewodrx.com/machines/${m.slug}`, siteName: "HomeWODRx", title, description, type: "article", images: [OG_IMAGE] },
  };
}

export default async function MachinePage({ params }: PageProps<"/machines/[slug]">) {
  const { slug } = await params;
  const m = await getMachine(slug);
  if (!m) notFound();
  const [linked, moveMuscles, pages] = await Promise.all([machineMovements(m.id), muscleIndex(), movementPages()]);
  const movements = linked.filter((mv) => !pages.isPart(mv.slug));
  // A machine that does one movement is that movement's page too (Rob, Dec 14 2026).
  const only = movements.length === 1 && pages.machineFor(movements[0].slug) ? await getMovement(movements[0].slug) : null;
  // Muscle map from the movements done on the machine (combined when there are several).
  const muscleMap = await workoutMuscles(movements.map((mv) => mv.slug));
  const machineVideo = youtubeId(m.youtube_url);
  const demo = youtubeId(only?.youtube_url);
  const video = MACHINE_VIDEO.has(m.slug) ? (machineVideo ?? demo) : (demo ?? machineVideo);
  const intro = splitLede(m.overview);
  const muscles = (only && mainMuscles(moveMuscles.get(only.slug))) ?? muscleGroupLabels(m.muscle_groups).join(", ");
  const mistakes = m.common_mistakes?.length ? m.common_mistakes : (only?.common_faults ?? []);
  const options = only?.description?.split(/\n\s*\n/).find((p) => p.startsWith("Options:"));

  return (
    <div className="flex flex-col">
      <div className="mx-auto w-full max-w-5xl lg:grid lg:grid-cols-[2fr_1fr] lg:items-center lg:gap-8 lg:px-4 lg:pt-6">
        {video ? (
          <div className="sm:px-4 sm:pt-4 lg:p-0">
            <VideoPlayer videoId={video} title={only && video === demo ? `${only.name} demo video` : `${m.name} video`} rounded={false} priority />
          </div>
        ) : null}
        <section className={`flex flex-col gap-2.5 px-4 pt-4 lg:p-0 ${video ? "" : "lg:col-span-2"}`}>
          <div className="flex items-center justify-between gap-3">
            <nav aria-label="Breadcrumb" className="text-[13px] text-ink-3">
              <Link href="/movements" className="text-ink-2">Movements</Link>
              {only?.body_area ? (
                <>
                  {" › "}
                  <Link href={`/movements?area=${only.body_area}`} className="text-ink-2">{bodyAreaLabel(only.body_area)}</Link>
                </>
              ) : null}
              {only ? " · " : " › "}
              <Link href="/movements?equipment=machines" className="text-ink-2">Machines</Link>
            </nav>
            <ShareButton title={only?.name ?? m.name} />
          </div>
          <h1 className="m-0 text-[40px] leading-none font-extrabold tracking-tight">{only?.name ?? m.name}</h1>
          {only && pages.machineNote({ name: only.name, machine_id: m.id }) ? <p className="m-0 text-[15px] text-ink-2">Done on: <span className="font-semibold text-ink">{m.name}</span></p> : null}
          {/* The muscle map below says what it works; this is for a machine without one. */}
          {muscles && !muscleMap?.main.length ? <p className="m-0 text-[15px] text-ink-2">Works: <span className="font-semibold text-ink">{muscles}</span></p> : null}
          {intro.lede ? <p className="m-0 text-ink-2">{intro.lede}</p> : null}
        </section>
      </div>
      <div className="mx-auto flex w-full max-w-5xl flex-col gap-4 px-4 pt-4 pb-8">
        {/* Several movements: they come first, since each has its own page (Rob, Dec 14 2026). */}
        {movements.length && !only ? (
          <MachineMovements
            movements={movements.map((mv) => ({ ...mv, works: mainMuscles(moveMuscles.get(mv.slug)) ?? mv.muscles }))}
            jumps={[
              ...(m.setup_notes ? [{ id: "setup", label: "Set it up" }] : []),
              ...(mistakes.length ? [{ id: "mistakes", label: "Common mistakes" }] : []),
              ...(m.safety_notes ? [{ id: "safety", label: "Safety" }] : []),
            ]}
          />
        ) : null}

        {muscleMap?.main.length ? <BodyMap map={muscleMap} /> : null}
        {only ? (
          // One card: the steps, with the full setup a tap away, since the steps already cover the main points of it.
          <HowTo m={only}>
            {options ? <p className="m-0 text-[15px] text-ink-2">{options}</p> : null}
            {m.setup_notes ? <More label="Setting up the machine, in detail">{m.setup_notes}</More> : null}
            {intro.rest ? <More label="About the machine">{intro.rest}</More> : null}
          </HowTo>
        ) : (
          <>
            {intro.rest ? (
              <Card title="About the machine" labelledBy="about">
                <p className="m-0 text-[15px]">{intro.rest}</p>
              </Card>
            ) : null}
            {m.setup_notes ? (
              <Card title="Set it up" labelledBy="setup">
                <p className="m-0 text-[15px]">{m.setup_notes}</p>
              </Card>
            ) : null}
          </>
        )}

        {only ? <Parts m={only} /> : null}

        {mistakes.length ? (
          <Card title="Common mistakes" labelledBy="mistakes">
            <ul className="m-0 flex list-none flex-col p-0 text-[15px]">
              {mistakes.map((f) => (
                <li key={f.mistake} className="flex flex-col border-t border-divider py-2.5">
                  <span className="font-bold">{f.mistake}</span>
                  <span className="text-ink-2">{f.fix}</span>
                </li>
              ))}
            </ul>
          </Card>
        ) : null}

        {only ? <Versions m={only} /> : null}

        {m.safety_notes ? (
          <Card title="Safety" labelledBy="safety">
            <p className="m-0 text-[15px]">{m.safety_notes}</p>
          </Card>
        ) : null}

        {only ? <InWorkouts m={only} /> : null}
      </div>
    </div>
  );
}

/** Longer text, opened in place. */
function More({ label, children }: { label: string; children: string }) {
  return (
    <details className="border-t border-divider pt-1">
      <summary className="flex min-h-11 cursor-pointer items-center text-[15px] font-semibold text-ink underline">{label}</summary>
      <p className="m-0 pb-2 text-[15px]">{children}</p>
    </details>
  );
}
