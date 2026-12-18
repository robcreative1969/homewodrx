import type { Session } from "@/lib/session";

// The First Workout (Rob, Dec 18 2026): a short, no-gear starter for brand-new members.
// Six basic full-body movements, 40 seconds each with 20 seconds of rest, two rounds.
// Lives in code, not the workouts table, so it never shows up in the library lists.

export const FIRST_WORKOUT = {
  slug: "first-workout",
  name: "First Workout",
  scheme: "2 rounds · 40 sec on, 20 sec off",
  work: 40,
  rest: 20,
  rounds: 2,
  rows: [
    { name: "Air Squats", easier: "Sit down to a chair and stand back up." },
    { name: "Push-Ups", easier: "Hands on a counter, a bench or a wall. The higher your hands, the easier it gets." },
    { name: "Glute Bridges", easier: "Smaller lifts, or pause for a breath at the top." },
    { name: "Reverse Lunges", easier: "Hold a wall or a chair for balance, and step back only as far as feels steady." },
    { name: "Plank Hold", easier: "Knees down, or rest and start again when you need to." },
    { name: "Jumping Jacks", easier: "Step one foot out at a time instead of jumping." },
  ],
};

/** About 12 minutes: two rounds of six moves, with rests between moves and between rounds. */
export const firstWorkoutSeconds = () => {
  const f = FIRST_WORKOUT;
  const round = f.rows.length * (f.work + f.rest) - f.rest;
  return f.rounds * round + (f.rounds - 1) * f.rest;
};

export function firstWorkoutSession(): Session {
  const f = FIRST_WORKOUT;
  return {
    name: f.name,
    subtitle: f.scheme,
    mode: "stations",
    minutes: null,
    rounds: f.rounds,
    stationSeconds: f.work,
    stationGap: f.rest,
    restSeconds: f.rest,
    rows: f.rows.map((r) => ({ name: r.name, reps: [`${f.work} sec`], scale: r.easier })),
    backHref: `/workouts/${f.slug}`,
    scoreless: true,
    log: { source: "library", slug: f.slug, title: f.name, score: "reps" },
  };
}
