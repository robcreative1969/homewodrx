import Link from "next/link";
import { BODY_AREAS } from "@/lib/movements";

type Item = { name: string; slug: string; description: string | null; body_area: string | null; works: string | null };

/** Past this many, the list is grouped by body area and each group opens for the rest. */
const LONG = 12;
const SHOWN = 6;
const GRID = "grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-3";

/** The movements done on a machine, first on its page. */
export function MachineMovements({ movements, jumps }: { movements: Item[]; jumps: { id: string; label: string }[] }) {
  const long = movements.length > LONG;
  const groups = Object.entries(BODY_AREAS)
    .map(([key, label]) => ({ key, label, items: movements.filter((m) => m.body_area === key) }))
    .concat({ key: "other", label: "Other", items: movements.filter((m) => !m.body_area || !BODY_AREAS[m.body_area]) })
    .filter((g) => g.items.length);

  return (
    <section aria-labelledby="movements" className="flex flex-col gap-3">
      <h2 id="movements" className="m-0 px-1 text-lg font-bold">
        {movements.length > 1 ? <><span className="font-mono">{movements.length}</span> movements on this machine</> : "Movement on this machine"}
      </h2>
      {long ? (
        <>
          <nav aria-label="On this page">
            <ul className="m-0 flex list-none flex-wrap gap-2 p-0">
              {[...groups.map((g) => ({ id: `area-${g.key}`, label: g.label })), ...jumps].map((j) => (
                <li key={j.id}>
                  <a href={`#${j.id}`} className="flex min-h-11 items-center rounded-full border-[1.5px] border-chip-line bg-surface px-3.5 text-sm font-semibold whitespace-nowrap text-ink no-underline">{j.label}</a>
                </li>
              ))}
            </ul>
          </nav>
          {groups.map((g) => (
            <div key={g.key} className="flex flex-col gap-2">
              <h3 id={`area-${g.key}`} className="m-0 scroll-mt-20 px-1 text-[15px] font-bold text-ink-2">
                {g.label} <span className="font-mono">{g.items.length}</span>
              </h3>
              <div className={GRID}>{g.items.slice(0, SHOWN).map((m) => <MovementCard key={m.slug} m={m} />)}</div>
              {g.items.length > SHOWN ? (
                <details className="group">
                  <summary className="flex min-h-11 cursor-pointer items-center px-1 text-[15px] font-semibold text-ink underline">
                    <span className="group-open:hidden">Show <span className="font-mono">{g.items.length - SHOWN}</span> more</span>
                    <span className="hidden group-open:inline">Show fewer</span>
                  </summary>
                  <div className={`${GRID} pt-2`}>{g.items.slice(SHOWN).map((m) => <MovementCard key={m.slug} m={m} />)}</div>
                </details>
              ) : null}
            </div>
          ))}
        </>
      ) : (
        <div className={`${GRID}`}>
          {movements.map((m) => <MovementCard key={m.slug} m={m} about />)}
        </div>
      )}
    </section>
  );
}

function MovementCard({ m, about = false }: { m: Item; about?: boolean }) {
  return (
    <Link href={`/movements/${m.slug}`} className="flex h-full flex-col rounded-[14px] border border-line bg-surface px-3.5 py-3 text-ink no-underline">
      <span className="text-[17px] font-bold">{m.name}</span>
      {m.works ? <span className="text-[13px] text-ink-2">{m.works}</span> : null}
      {/* On a short list, a line on each says how they differ. */}
      {about && m.description ? <span className="mt-1.5 line-clamp-3 text-[14px] text-ink-2">{m.description.split(/\n\s*\n/)[0]}</span> : null}
    </Link>
  );
}
