import Link from "next/link";
import { categoryLabel } from "@/lib/labels";
import { moveMatches } from "@/lib/siteSearch";
import type { BenchmarkWorkout } from "@/lib/workouts";

// One workout in a list: name, scheme and length, first few movements. On a search, any movement
// that was searched for is named too, so it is clear why the workout is there.

type Item = Pick<BenchmarkWorkout, "slug" | "name" | "category" | "format" | "scheme" | "duration_estimate" | "movements">;

export function WorkoutCard({ w, showCategory = false, typed = "" }: { w: Item; showCategory?: boolean; typed?: string }) {
  const moves = w.movements ?? [];
  const shown = moves.filter((m, i) => i < 3 || (typed && moveMatches(m.name, typed)));
  return (
    <Link
      href={`/workouts/${w.slug}`}
      className="flex h-full flex-col gap-1 rounded-2xl border border-line bg-surface px-4 py-3.5 text-ink no-underline"
    >
      <span className="flex items-baseline justify-between gap-3">
        <span className="text-lg font-extrabold">{w.name}</span>
        {showCategory ? <span className="shrink-0 text-xs font-semibold text-ink-3">{categoryLabel(w.category)}</span> : null}
      </span>
      <span className="font-mono text-[13px] text-ink-2">{[w.scheme ?? w.format, w.duration_estimate].filter(Boolean).join(" · ")}</span>
      <span className="text-sm text-ink-2">
        {shown.map((m) => m.name).join(", ")}
        {moves.length > shown.length ? ` +${moves.length - shown.length} more` : ""}
      </span>
    </Link>
  );
}
