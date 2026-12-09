import "server-only";
import type { Daily20 } from "@/lib/daily";
import type { GeneratedWorkout } from "@/lib/generator";
import { firstNumber, modeFromFormat, repLadder, stationsOf, type Session } from "@/lib/session";
import type { BenchmarkWorkout } from "@/lib/workouts";
import { scoreKindFor } from "@/lib/log";
import type { GearSwap } from "@/lib/gearSwaps";

export function sessionFromBenchmark(w: BenchmarkWorkout): Session {
  const stations = stationsOf(w.scheme, (w.movements ?? []).map((m) => ({ name: m.name, reps: m.reps })));
  if (stations) {
    const stated = (w.scheme ?? "").match(/(\d+)\s*rounds?/i);
    const work = (w.movements ?? []).filter((m) => !/^rest$/i.test(m.name.trim()));
    return {
      name: w.name,
      subtitle: w.scheme ?? "",
      mode: "stations",
      minutes: null,
      rounds: stated ? Number(stated[1]) : 1,
      stationSeconds: stations.seconds,
      restSeconds: stations.restSeconds,
      rows: work.map((m) => ({
        name: m.name,
        reps: [/cal/i.test(m.name) ? "Max cal" : "Max reps"],
        load: [m.rx_men, m.rx_women].filter(Boolean).join(" / ") || undefined,
      })),
      backHref: `/workouts/${w.slug}`,
      scoring: w.scoring_notes,
      log: { source: "library", slug: w.slug, title: w.name, score: "reps" },
    };
  }
  const mode = modeFromFormat(w.format);
  const minutes =
    mode === "amrap" || mode === "emom"
      ? firstNumber(w.format) ?? firstNumber(w.duration_estimate) ?? 20
      : null;
  const stated = (w.scheme ?? "").match(/(\d+)\s*rounds?/i);
  return {
    name: w.name,
    subtitle: w.scheme ?? w.format ?? "",
    mode,
    minutes,
    rounds: stated ? Number(stated[1]) : null,
    rows: (w.movements ?? []).map((m) => ({
      name: m.name,
      reps: repLadder(m.reps),
      load: [m.rx_men, m.rx_women].filter(Boolean).join(" / ") || undefined,
    })),
    backHref: `/workouts/${w.slug}`,
    scoring: w.scoring_notes,
    log: { source: "library", slug: w.slug, title: w.name, score: scoreKindFor(mode) },
  };
}

/** "2026-12-01" as "Tue, Dec 1". */
function shortDate(date: string) {
  return new Date(`${date}T12:00:00Z`).toLocaleDateString("en-US", { weekday: "short", month: "short", day: "numeric", timeZone: "UTC" });
}

/** The Daily 20 in workout mode; `swaps` lines up with its rows (see gearSwapsFor). */
export function sessionFromDaily20(d: Daily20, today: boolean, swaps: (GearSwap | null)[] = []): Session {
  return {
    // The workout's own date, so a past day shows its day (Rob, Dec 1 2026).
    name: `The Daily 20 · ${shortDate(d.date)}`,
    subtitle: `${d.formatLabel} · 20 min`,
    mode: d.format,
    minutes: d.format === "circuit" ? null : 20,
    rounds: d.rounds ?? null,
    rows: d.rows.map((r, i) => ({
      name: r.movement,
      reps: repLadder(r.reps.replace(/^Minute \d+:\s*/, "").replace(/\s*reps$/, "")),
      swap: swaps[i] ? `No ${swaps[i].gear}? ${swaps[i].swap}` : undefined,
      scale: r.scale,
      ...(r.minute ? { minute: r.minute } : {}),
    })),
    backHref: today ? "/daily-wod" : `/daily-wod/${d.date}`,
    scoring: d.scoring,
    stationSeconds: d.stationSeconds,
    restSeconds: d.restSeconds,
    log: { source: "daily20", date: d.date, title: "The Daily 20", score: scoreKindFor(d.format) },
  };
}

/** A WOD Builder workout in workout mode. */
export function sessionFromGenerated(w: GeneratedWorkout, backHref: string, query: string): Session {
  return {
    name: w.title,
    subtitle: `${w.formatLabel} · ${w.minutes} min`,
    mode: w.format,
    minutes: w.format === "circuit" || w.format === "fortime" ? null : w.minutes,
    rounds: w.rounds ?? null,
    rows: w.rows.map((r) => ({ name: r.movement, reps: repLadder(r.reps.replace(/\s*reps$/, "")) })),
    backHref,
    scoring: w.scoring,
    stationSeconds: w.stationSeconds,
    restSeconds: w.restSeconds,
    log: { source: "builder", title: w.title, score: scoreKindFor(w.format), query },
  };
}
