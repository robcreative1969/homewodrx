import type { BenchmarkWorkout } from "@/lib/workouts";

// Collection pages (/wods/<slug>): the library's workouts grouped the way people search,
// e.g. "kettlebell WODs". Each picks its workouts from data already on the workout.

type Item = Pick<BenchmarkWorkout, "equipment" | "format" | "category" | "duration_estimate">;

export type Collection = {
  slug: string;
  /** H1 and the start of the page title. */
  name: string;
  /** Page title (the site name is added after it). {n} is the workout count. */
  title: string;
  /** Search description. {n} is the workout count. */
  description: string;
  intro: string;
  /** public/images/banners/<name>.jpg, 1600×900, gear only. */
  banner: { name: string; alt: string; focus: string };
  matches: (w: Item) => boolean;
  /** WOD Builder link: one tap builds a new workout with this gear. `what` finishes "a fresh 20-minute ___". */
  builder: { label: string; href: string; what: string };
  faqs: { question: string; answer: string }[];
};

const has = (w: Item, ...codes: string[]) => (w.equipment ?? []).some((e) => codes.includes(e));

export const COLLECTIONS: Collection[] = [
  {
    slug: "kettlebell",
    name: "Kettlebell WODs",
    title: "Kettlebell WODs: {n} Free Kettlebell Workouts",
    description: "{n} free kettlebell WODs, from Helen and Eva to dozens of Hero WODs. Each has scaling, coaching cues and a timer, at home or at the box.",
    intro: "Every workout in the library that uses a kettlebell. Most are built around the swing, with goblet squats, thrusters, snatches and carries in the mix. Each one has scaling, coaching cues and a timer.",
    banner: { name: "kettlebell-wods", alt: "A row of five kettlebells on rubber flooring in a garage gym", focus: "50% 72%" },
    matches: (w) => has(w, "kettlebell"),
    builder: { label: "Get a new kettlebell workout", href: "/wodbuilder?eq=kettlebell&t=20&v=2", what: "kettlebell workout" },
    faqs: [
      { question: "What weight kettlebell should I use?", answer: "The usual Rx weights are 24 kg (53 lb) for men and 16 kg (35 lb) for women. Pick a bell you can swing for every rep with a flat back, and go lighter if your form slips." },
      { question: "Can I use a dumbbell instead?", answer: "Yes. Hold a dumbbell by one end for swings and goblet squats. Cleans and snatches work with a dumbbell too." },
    ],
  },
];

export function collection(slug: string) {
  return COLLECTIONS.find((c) => c.slug === slug);
}

export function fill(text: string, n: number) {
  return text.replaceAll("{n}", String(n));
}
