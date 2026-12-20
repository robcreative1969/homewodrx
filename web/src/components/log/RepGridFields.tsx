"use client";

import { label } from "@/components/account/ui";
import { gridLength, maskCells, type MinuteGrid } from "@/lib/log";

/** A movement's score: its boxes added up, or its lowest round for classic Tabata. */
export function gridTotals(grid: MinuteGrid, cells: string[][]) {
  return cells.map((row, i) =>
    grid[i]?.scoreBy === "lowest"
      ? row.some((c) => c.trim()) ? Math.min(...row.filter((c) => c.trim()).map(Number)) : 0
      : row.reduce((sum, c) => sum + (Number(c) || 0), 0),
  );
}

/**
 * "Stopped early?": pick the last minute (or round) you did; everything after it is cleared
 * and counts as nothing (Rob, Dec 21: "not have to interact with the reps for the minutes I
 * didn't complete").
 */
export function StoppedEarly({ grid, stoppedAt, onChange }: { grid: MinuteGrid; stoppedAt: number | null; onChange: (v: number | null) => void }) {
  const last = gridLength(grid);
  const unit = grid[0]?.unit === "round" ? "round" : "minute";
  if (last < 2) return null;
  return (
    <label className="flex flex-col gap-1.5">
      <span className={label}>Stopped early?</span>
      <select
        value={stoppedAt ?? ""}
        onChange={(e) => onChange(e.target.value ? Number(e.target.value) : null)}
        className="h-12 w-full rounded-xl border-[1.5px] border-chip-line bg-surface px-3 text-base text-ink"
      >
        <option value="">No, I did all {last} {unit}s</option>
        {Array.from({ length: last - 1 }, (_, i) => i + 1).map((n) => (
          <option key={n} value={n}>Stopped after {unit} {n}</option>
        ))}
      </select>
    </label>
  );
}

/**
 * The minute-by-minute (EMOM), per-round (Tabata) or per-station boxes, for editing a logged
 * workout. Same layout as the log form's boxes.
 */
export function RepGridFields({ grid, cells: raw, onCell, stoppedAt = null, onStoppedAt }: { grid: MinuteGrid; cells: string[][]; onCell: (i: number, j: number, v: string) => void; stoppedAt?: number | null; onStoppedAt?: (v: number | null) => void }) {
  const cells = maskCells(grid, raw, stoppedAt);
  const stationSecs = grid[0]?.stationSeconds ?? null;
  const tabata = grid[0]?.unit === "round" && !stationSecs;
  const lowestScoring = grid.some((m) => m.scoreBy === "lowest");
  const totals = gridTotals(grid, cells);
  const total = totals.reduce((a, b) => a + b, 0);
  return (
    <fieldset className="m-0 flex flex-col gap-4 border-0 p-0">
      <legend className={`${label} mb-1`}>{stationSecs ? "Reps at each station" : tabata ? "Reps each round" : "Reps each minute"}</legend>
      <p className="m-0 text-sm text-ink-2">
        {stationSecs || tabata
          ? "Type the reps you got in each box. The total adds itself up."
          : "Each box is one minute. Type the reps you got; leave a minute empty or 0 if you didn't do it. The total adds itself up."}
      </p>
      {onStoppedAt ? <StoppedEarly grid={grid} stoppedAt={stoppedAt} onChange={onStoppedAt} /> : null}
      {grid.map((m, i) => (
        <div key={`${m.name}-${i}`} className="flex flex-col gap-2">
          <div className="flex items-baseline justify-between gap-3">
            <span className="font-bold">{m.name}</span>
            <span className="shrink-0 font-mono text-sm text-ink-2">
              {m.scoreBy === "lowest" ? `Lowest ${totals[i]}` : totals[i]}
              {m.range ? ` · ${m.range[0]} to ${m.range[1]} a minute` : m.target != null ? ` of ${m.target * m.minutes.length}` : ""}
            </span>
          </div>
          <div
            className={`grid gap-2 ${stationSecs ? "" : tabata ? "grid-cols-4" : "grid-cols-5"}`}
            style={stationSecs ? { gridTemplateColumns: `repeat(${Math.min(5, m.minutes.length)}, minmax(0, 1fr))` } : undefined}
          >
            {m.minutes.map((min, j) => {
              const skipped = stoppedAt != null && min > stoppedAt;
              return (
              <label key={min} className={`flex flex-col items-center gap-1 ${skipped ? "opacity-40" : ""}`}>
                <span className="text-[11px] text-ink-3">{m.unit === "round" ? "Round" : "Min"} {min}</span>
                <input
                  inputMode="numeric"
                  aria-label={`${m.name}, ${m.unit === "round" ? "round" : "minute"} ${min}`}
                  value={cells[i]?.[j] ?? ""}
                  disabled={skipped}
                  placeholder={skipped ? "–" : m.target != null ? String(m.target) : ""}
                  onFocus={(e) => e.currentTarget.select()}
                  onChange={(e) => onCell(i, j, e.target.value.replace(/\D/g, "").slice(0, 3))}
                  className="h-12 w-full rounded-xl border-[1.5px] border-chip-line bg-surface px-1 text-center font-mono text-lg text-ink placeholder:text-ink-3/60"
                />
              </label>
              );
            })}
          </div>
        </div>
      ))}
      <div className="flex items-baseline justify-between rounded-xl bg-surface-muted px-3.5 py-2.5">
        <span className="font-semibold">{lowestScoring ? "Total (lowest rounds)" : "Total reps"}</span>
        <span className="font-mono text-xl font-bold">{total}</span>
      </div>
    </fieldset>
  );
}
