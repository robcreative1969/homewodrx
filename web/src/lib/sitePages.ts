import { matchesSearch, normalize } from "@/lib/siteSearch";

/** Pages people search for by name that aren't a workout, movement or stretch ("daily 20"). */
const PAGES: { href: string; name: string; detail: string; words: string }[] = [
  { href: "/daily-wod", name: "Daily 20", detail: "A new 20-minute workout every day", words: "the daily wod workout of the day today" },
  { href: "/workouts?category=hero", name: "Hero WODs", detail: "Every Hero WOD in the library", words: "workouts heroes memorial tribute" },
  { href: "/wods/no-equipment", name: "No-Equipment WODs", detail: "Workouts that need no gear", words: "workouts bodyweight no equipment hotel travel" },
  { href: "/stretch-routines", name: "Stretch routines", detail: "Ready-made routines to warm up, cool down and recover", words: "stretching" },
  { href: "/wodbuilder", name: "WOD Builder", detail: "Build a workout from your gear and time", words: "workout generator" },
  { href: "/stretchbuilder", name: "Stretch Builder", detail: "Build your own stretch routine", words: "routine" },
  { href: "/timer", name: "Workout timer", detail: "AMRAP, EMOM, Tabata and For Time", words: "clock stopwatch" },
];

/** The pages a normalized search names. */
export const findPages = (typed: string) => PAGES.filter((p) => matchesSearch(normalize(`${p.name} ${p.words}`), typed));
