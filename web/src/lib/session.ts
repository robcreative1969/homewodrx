// A workout prepared for workout mode (the timer screen). Built on the server from a
// benchmark workout or The Daily 20, then handed to the client component.

import type { LogTarget } from "./log";
export { emomGroups, emomGroupLabel } from "./log";

export type SessionMode = "fortime" | "amrap" | "emom" | "tabata" | "circuit" | "stations";

export type SessionRow = {
  name: string;
  /** Reps per round. One entry repeats every round; a ladder ("21-15-9") has one per round. */
  reps: string[];
  load?: string;
  /** A no-gear swap, as "No kettlebell? Glute Bridges" (The Daily 20 only). */
  swap?: string;
  /** What to do below the low end of a rep range ("Can't get 3? Jumping chin-ups for the rest."). */
  scale?: string;
  /** YouTube id of the movement's demo, played from the Ready screen. */
  videoId?: string;
  /** EMOM: rows with the same number are done together in one minute (see emomGroups). */
  minute?: number;
  /** Stations: this row's own length in seconds (warm-ups), when it isn't stationSeconds. */
  seconds?: number;
};

export type Session = {
  name: string;
  subtitle: string;
  mode: SessionMode;
  /** AMRAP and EMOM length, or a For Time cap, in minutes. */
  minutes: number | null;
  /** Rounds for For Time and Circuit workouts; null means count rounds without an end. */
  rounds: number | null;
  rows: SessionRow[];
  backHref: string;
  /** The workout's score line, if it has one (Tabata: lowest round or total reps). */
  scoring?: string | null;
  /** Stations: seconds at each station and rest between rounds. */
  stationSeconds?: number;
  restSeconds?: number;
  /** Stations: rest between one station and the next (the First Workout). */
  stationGap?: number;
  /** Logged as done with no score boxes (the First Workout). */
  scoreless?: boolean;
  /** What "Mark as done" on the Finished screen saves against. The plain timer has none. */
  log?: LogTarget;
  /** A warm-up: when it ends (or is skipped), workout mode opens the workout at this address. */
  warmupThen?: string;
  /** Where "Warm up first" on the Ready screen goes: a warm-up matched to this workout. */
  warmupHref?: string;
};

export function modeFromFormat(format: string | null | undefined): SessionMode {
  const f = (format ?? "").toLowerCase();
  if (f.includes("amrap")) return "amrap";
  if (f.includes("emom")) return "emom";
  if (f.includes("tabata")) return "tabata";
  if (f.includes("station")) return "stations";
  if (f.includes("circuit")) return "circuit";
  return "fortime";
}

/** "21 – 15 – 9" → ["21", "15", "9"]; "400m" → ["400m"]. */
export function repLadder(reps: string | null | undefined): string[] {
  if (!reps) return [""];
  const parts = reps.split(/\s*[–-]\s*/).map((p) => p.trim()).filter(Boolean);
  return parts.length > 1 && parts.every((p) => /^\d+$/.test(p)) ? parts : [reps.trim()];
}

/**
 * A library workout run as stations ("1 min max" at each, like Fight Gone Bad): the
 * seconds per station and the rest row's seconds, or null when it isn't one.
 */
export function stationsOf(scheme: string | null | undefined, rows: { name: string; reps: string | null | undefined }[]) {
  const secs = (t: string | null | undefined) => {
    const m = (t ?? "").match(/^(\d+)\s*(s|sec|secs|seconds?|min|mins|minutes?)\b/i);
    return m ? Number(m[1]) * (/^m/i.test(m[2]) ? 60 : 1) : null;
  };
  const isRest = (r: { name: string }) => /^rest$/i.test(r.name.trim());
  const work = rows.filter((r) => !isRest(r));
  const maxed = work.length >= 2 && work.every((r) => secs(r.reps) && /max/i.test(r.reps ?? ""));
  if (!maxed && !/station/i.test(scheme ?? "")) return null;
  const seconds = secs(work[0]?.reps);
  if (!seconds) return null;
  const rest = rows.find(isRest);
  return { seconds, restSeconds: rest ? secs(rest.reps) ?? secs(rest.name) ?? 60 : 0, work };
}

/** A library workout's timer mode: stations when it reads as one, else from its format. */
export function libraryMode(format: string | null | undefined, scheme: string | null | undefined, rows: { name: string; reps: string | null | undefined }[]): SessionMode {
  return stationsOf(scheme, rows) ? "stations" : modeFromFormat(format);
}

export function firstNumber(s: string | null | undefined): number | null {
  const m = (s ?? "").match(/\d+/);
  return m ? Number(m[0]) : null;
}

export function repsForRound(row: SessionRow, round: number) {
  return row.reps.length > 1 ? (row.reps[round - 1] ?? row.reps[row.reps.length - 1]) : row.reps[0];
}
