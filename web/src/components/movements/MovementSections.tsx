import Link from "next/link";
import type { ReactNode } from "react";
import { Card } from "@/components/Card";
import { Weight } from "@/components/weights/Weight";
import { categoryLabel } from "@/lib/labels";
import { scalingLevelLabel, workoutsWithMovement, type Movement } from "@/lib/movements";

// Shared by the movement page and by machine pages that are also a movement's page.

export function HowTo({ m, children }: { m: Movement; children?: ReactNode }) {
  if (!m.tips?.length) return null;
  return (
    <Card title="How to do it" labelledBy="how-to">
      <ol className="m-0 flex flex-col gap-2 pl-5 text-[15px]">
        {m.tips.map((t) => (
          <li key={t}><Weight text={t} hint={m.name} /></li>
        ))}
      </ol>
      {children}
    </Card>
  );
}

export function Versions({ m }: { m: Movement }) {
  if (!m.scaling_options.length) return null;
  return (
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
  );
}

/** Benchmark workouts with this movement. */
export async function InWorkouts({ m }: { m: Movement }) {
  const workouts = await workoutsWithMovement(m.slug);
  if (!workouts.length) return null;
  return (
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
  );
}
