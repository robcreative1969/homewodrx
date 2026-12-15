import { COLLECTIONS, collectionVideoPaths } from "@/lib/collections";
import type { MetadataRoute } from "next";
import { listPosts } from "@/lib/blog";
import { listMachines } from "@/lib/machines";
import { listMovements, movementPages } from "@/lib/movements";
import { listRoutines, listStretches } from "@/lib/stretches";
import { listWorkouts } from "@/lib/workouts";
import { pastDays, todayEastern } from "@/lib/daily";

const BASE = "https://homewodrx.com";

export const revalidate = 3600;

// Lists only pages the new site serves. Before the switch, the URL check in
// REBUILD-PLAN.md §3 compares this against the old sitemap so nothing is lost.
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [workouts, movements, stretches, routines, machines, pages] = await Promise.all([
    listWorkouts(),
    listMovements(),
    listStretches(),
    listRoutines(),
    listMachines(),
    movementPages(),
  ]);
  const shared = new Set(movements.map((m) => pages.machineFor(m.slug)));
  const page = (path: string, priority = 0.6): MetadataRoute.Sitemap[number] => ({
    url: `${BASE}${path}`,
    priority,
  });

  return [
    page("/", 1),
    page("/workouts", 0.9),
    page("/movements", 0.8),
    page("/stretches", 0.7),
    page("/stretch-routines", 0.7),
    page("/machines", 0.7),
    page("/blog", 0.7),
    page("/daily-wod", 0.8),
    page("/daily-wod/past", 0.6),
    page("/challenge", 0.7),
    page("/free-account", 0.6),
    page("/wodbuilder", 0.8),
    page("/stretchbuilder", 0.7),
    page("/timer", 0.6),
    ...["amrap", "for-time", "emom", "tabata", "interval"].map((f) => page(`/timer/${f}`, 0.6)),
    ...COLLECTIONS.map((c) => page(`/wods/${c.slug}`, 0.7)),
    ...collectionVideoPaths().map((p) => page(`/wods/${p.collection}/videos/${p.video}`, 0.6)),
    page("/shop", 0.5),
    page("/help", 0.4),
    page("/contact", 0.3),
    page("/privacy", 0.2),
    page("/terms", 0.2),
    page("/cookies", 0.2),
    page("/disclaimer", 0.2),
    ...workouts.map((w) => page(`/workouts/${w.slug}`, 0.8)),
    // Movements that share their machine's page are listed once, under /machines.
    ...movements.filter((m) => !pages.machineFor(m.slug)).map((m) => page(`/movements/${m.slug}`, 0.7)),
    ...stretches.map((s) => page(`/stretches/${s.slug}`)),
    ...routines.map((r) => page(`/stretch-routines/${r.slug}`)),
    ...machines.map((m) => page(`/machines/${m.slug}`, shared.has(m.slug) ? 0.7 : 0.6)),
    ...pastDays(todayEastern()).map((d) => ({ ...page(`/daily-wod/${d}`, 0.5), lastModified: d })),
    ...(await listPosts()).map((p) => ({ ...page(`/blog/${p.slug}`), lastModified: p.date })),
  ];
}
