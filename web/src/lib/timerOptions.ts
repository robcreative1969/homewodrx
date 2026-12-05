import type { Session } from "@/lib/session";

// The standalone timer: any workout, timed in workout mode. Each format has its own page
// (/timer/amrap etc.) and every start goes through one link format:
// /timer/go?mode=amrap&min=20   /timer/go?mode=tabata&blocks=2
// /timer/go?mode=interval&work=40&rest=20&rounds=10

export type TimerMode = "amrap" | "fortime" | "emom" | "tabata" | "interval";

export type TimerFormat = {
  mode: TimerMode;
  /** The page at /timer/<slug>. */
  slug: string;
  label: string;
  /** One line for the cards on /timer. */
  help: string;
  /** Page title (the site name is added after it) and search description. */
  title: string;
  description: string;
  intro: string;
  how: string[];
  /** Quick starts: a label and the /timer/go query. */
  presets: { label: string; query: string }[];
  examples: { slug: string; name: string }[];
  faqs: { question: string; answer: string }[];
};

export const TIMER_FORMATS: TimerFormat[] = [
  {
    mode: "amrap",
    slug: "amrap",
    label: "AMRAP",
    help: "Counts down. As many rounds as possible before time runs out.",
    title: "AMRAP Timer: Free Countdown Clock for AMRAP Workouts",
    description: "A free AMRAP timer with a 3-2-1 countdown, beeps for the last seconds and a round counter. Pick 7, 10, 12, 15 or 20 minutes, or set your own.",
    intro: "Set the minutes, start, and get through as many rounds as you can. Tap Next as you finish each movement and the timer counts your rounds.",
    how: [
      "A 3-2-1 countdown gets you started.",
      "The clock counts down and beeps for the last three seconds.",
      "Your rounds are on the screen when time runs out.",
    ],
    presets: [7, 10, 12, 15, 20].map((m) => ({ label: `${m} min`, query: `mode=amrap&min=${m}` })),
    examples: [
      { slug: "cindy", name: "Cindy" },
      { slug: "mary", name: "Mary" },
      { slug: "nicole", name: "Nicole" },
    ],
    faqs: [
      { question: "What does AMRAP mean?", answer: "As many rounds (or reps) as possible. You get a fixed time and your score is how much work you finish in it." },
      { question: "How do I count rounds?", answer: "Tap Next as you finish each movement. The timer moves to the next one and adds a round each time you get back to the first." },
    ],
  },
  {
    mode: "fortime",
    slug: "for-time",
    label: "For Time",
    help: "Counts up until you tap Finish, with an optional time cap.",
    title: "For Time Workout Timer: Free Stopwatch with a Time Cap",
    description: "A free For Time workout timer that counts up, with a 3-2-1 countdown and an optional time cap. Made for Fran, Grace, Murph and any WOD scored on time.",
    intro: "Start the clock, finish the work, tap Finish. Set a time cap and the timer stops you there.",
    how: [
      "A 3-2-1 countdown gets you started.",
      "The clock counts up until you tap Finish.",
      "With a time cap, it beeps and stops when the cap is up.",
    ],
    presets: [10, 15, 20, 30, 60].map((m) => ({ label: `${m} min cap`, query: `mode=fortime&min=${m}` })),
    examples: [
      { slug: "fran", name: "Fran" },
      { slug: "grace", name: "Grace" },
      { slug: "helen", name: "Helen" },
      { slug: "murph", name: "Murph" },
    ],
    faqs: [
      { question: "What is a time cap?", answer: "The most time you get for the workout. If you hit it before you finish, your score is the reps you completed." },
      { question: "Can I time a workout from the library?", answer: "Yes. Tap Start Timer on any workout page and the timer walks you through each movement." },
    ],
  },
  {
    mode: "emom",
    slug: "emom",
    label: "EMOM",
    help: "A new minute starts with a beep. Work, then rest until the next one.",
    title: "EMOM Timer: Free Every Minute on the Minute Clock",
    description: "A free EMOM timer that beeps at the top of every minute, with a warning in the last three seconds. Pick 10, 12, 16, 20 or 30 minutes, or set your own.",
    intro: "Do the work at the start of each minute and rest for whatever is left. The timer beeps you into every new minute.",
    how: [
      "A 3-2-1 countdown gets you started.",
      "Each minute counts down on screen, with short beeps before the next one starts.",
      "The minute you are on stays on the screen, so you never lose count.",
    ],
    presets: [10, 12, 16, 20, 30].map((m) => ({ label: `${m} min`, query: `mode=emom&min=${m}` })),
    examples: [
      { slug: "chelsea", name: "Chelsea" },
      { slug: "macho-man", name: "Macho Man" },
      { slug: "death-by-burpees", name: "Death by Burpees" },
    ],
    faqs: [
      { question: "What does EMOM mean?", answer: "Every minute on the minute. You start a set amount of work at the top of each minute and rest until the next one." },
      { question: "Can each minute be a different movement?", answer: "Yes. Build one in the WOD Builder or start a library EMOM, and each minute shows that minute's movement and the one coming next." },
    ],
  },
  {
    mode: "tabata",
    slug: "tabata",
    label: "Tabata",
    help: "20 seconds of work, 10 of rest, 8 rounds per exercise.",
    title: "Tabata Timer: Free 20/10 Interval Clock",
    description: "A free Tabata timer: 20 seconds of work, 10 seconds of rest, 8 rounds per exercise, with beeps at every change. Run 1 to 8 exercises back to back.",
    intro: "Eight rounds of 20 seconds on and 10 seconds off for each exercise. Pick how many exercises and the timer runs them back to back.",
    how: [
      "A 3-2-1 countdown gets you started.",
      "A beep marks every switch between work and rest.",
      "The screen shows the round you are on and whether you are working or resting.",
    ],
    presets: [1, 2, 4, 6, 8].map((n) => ({ label: `${n} ${n === 1 ? "exercise" : "exercises"}`, query: `mode=tabata&blocks=${n}` })),
    examples: [
      { slug: "tabata-this", name: "Tabata This!" },
      { slug: "tabata-something-else", name: "Tabata Something Else" },
    ],
    faqs: [
      { question: "How long is a Tabata?", answer: "Four minutes per exercise: 8 rounds of 20 seconds of work and 10 seconds of rest." },
      { question: "How do I score a Tabata?", answer: "Count your reps each round. Most people score the lowest round, some score the total." },
    ],
  },
  {
    mode: "interval",
    slug: "interval",
    label: "Interval",
    help: "Your own work and rest times, for as many rounds as you like.",
    title: "Interval Timer: Free Custom Work and Rest Timer",
    description: "A free interval timer for workouts: set your work time, rest time and rounds. Beeps at every change and a 3-2-1 countdown. For HIIT, runs and circuits.",
    intro: "Set how long to work, how long to rest and how many rounds. The timer beeps you through every change.",
    how: [
      "A 3-2-1 countdown gets you started.",
      "A beep marks the start of every work and rest period.",
      "The screen shows the round you are on and how long is left.",
    ],
    presets: [
      { label: "30 on / 30 off × 10", query: "mode=interval&work=30&rest=30&rounds=10" },
      { label: "40 on / 20 off × 10", query: "mode=interval&work=40&rest=20&rounds=10" },
      { label: "45 on / 15 off × 12", query: "mode=interval&work=45&rest=15&rounds=12" },
      { label: "1 min on / 1 min off × 8", query: "mode=interval&work=60&rest=60&rounds=8" },
    ],
    examples: [{ slug: "fight-gone-bad", name: "Fight Gone Bad" }],
    faqs: [
      { question: "What work and rest times should I use?", answer: "Short work with longer rest suits all-out efforts, like 20 on and 40 off. Longer work with short rest, like 45 on and 15 off, builds staying power." },
      { question: "Can I use it for running or rowing?", answer: "Yes. Set the work time to your sprint or piece and the rest to your recovery." },
    ],
  },
];

export function timerFormat(slug: string) {
  return TIMER_FORMATS.find((t) => t.slug === slug);
}

export type TimerParams = { mode: TimerMode; minutes: number; blocks: number; work: number; rest: number; rounds: number };

type Search = Record<string, string | string[] | undefined>;
const first = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v);
const clamp = (n: number, lo: number, hi: number, d: number) => (Number.isFinite(n) && n >= lo && n <= hi ? Math.round(n) : d);

export function parseTimer(sp: Search): TimerParams {
  const m = first(sp.mode);
  const mode = TIMER_FORMATS.some((t) => t.mode === m) ? (m as TimerMode) : "amrap";
  return {
    mode,
    minutes: clamp(Number(first(sp.min)), 1, 90, mode === "fortime" ? 20 : 12),
    blocks: clamp(Number(first(sp.blocks)), 1, 8, 1),
    work: clamp(Number(first(sp.work)), 5, 600, 40),
    rest: clamp(Number(first(sp.rest)), 0, 600, 20),
    rounds: clamp(Number(first(sp.rounds)), 1, 50, 10),
  };
}

/** 40 → "40s", 60 → "1 min", 90 → "1:30". */
export function secondsLabel(s: number) {
  return s % 60 === 0 ? `${s / 60} min` : s > 60 ? `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}` : `${s}s`;
}

export function timerSession(p: TimerParams): Session {
  const backHref = `/timer/${TIMER_FORMATS.find((t) => t.mode === p.mode)?.slug ?? ""}`;
  if (p.mode === "interval") {
    // One "station" a round with rest between rounds: the Stations clock runs plain intervals.
    return {
      name: "Interval",
      subtitle: `${secondsLabel(p.work)} work${p.rest ? ` · ${secondsLabel(p.rest)} rest` : ""} · ${p.rounds} ${p.rounds === 1 ? "round" : "rounds"}`,
      mode: "stations",
      minutes: null,
      rounds: p.rounds,
      stationSeconds: p.work,
      restSeconds: p.rest,
      rows: [{ name: "Work", reps: [""] }],
      backHref,
    };
  }
  if (p.mode === "tabata") {
    return {
      name: "Tabata",
      subtitle: `${p.blocks} ${p.blocks === 1 ? "exercise" : "exercises"} · ${p.blocks * 4} min`,
      mode: "tabata",
      minutes: null,
      rounds: null,
      rows: Array.from({ length: p.blocks }, (_, i) => ({ name: p.blocks === 1 ? "Your exercise" : `Exercise ${i + 1}`, reps: [""] })),
      backHref,
    };
  }
  const label = TIMER_FORMATS.find((t) => t.mode === p.mode)?.label ?? "Timer";
  return {
    name: label,
    subtitle: p.mode === "fortime" ? `Time cap ${p.minutes} min` : `${p.minutes} min`,
    mode: p.mode,
    minutes: p.minutes,
    rounds: null,
    rows: [{ name: "Your workout", reps: [""] }],
    backHref,
  };
}
