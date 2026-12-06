import Link from "next/link";
import { categoryLabel } from "@/lib/labels";
import type { BenchmarkWorkout } from "@/lib/workouts";

// One workout in a list: name, scheme and length, first few movements.

type Item = Pick<BenchmarkWorkout, "slug" | "name" | "category" | "format" | "scheme" | "duration_estimate" | "movements">;

export function WorkoutCard({ w, showCategory = false }: { w: Item; showCategory?: boolean }) {
  const moves = w.movements ?? [];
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
        {moves.slice(0, 3).map((m) => m.name).join(", ")}
        {moves.length > 3 ? ` +${moves.length - 3} more` : ""}
      </span>
    </Link>
  );
}
