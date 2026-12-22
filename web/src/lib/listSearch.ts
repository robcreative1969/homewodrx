import { categoryLabel } from "@/lib/labels";
import { bodyAreaLabel, equipmentGroup, listMovements, movementPages } from "@/lib/movements";
import { mainMuscles, muscleIndex, stretchIndex, type MuscleMap } from "@/lib/muscles";
import { gearWords, matchesSearch, normalize, searchScore, stretchText, workoutText } from "@/lib/siteSearch";
import { focusLabels, listStretches, modalityLabel } from "@/lib/stretches";
import { listWorkouts } from "@/lib/workouts";

type Movement = Awaited<ReturnType<typeof listMovements>>[number];
type Pages = Awaited<ReturnType<typeof movementPages>>;

/** What a movement can be found by: name, muscles, gear, its machine and the parts listed on its page. */
export function movementText(m: Movement, every: Movement[], muscles: Map<string, MuscleMap>, pages: Pages) {
  const parts = every.filter((p) => pages.isPart(p.slug) && pages.hrefFor(p.slug) === pages.hrefFor(m.slug)).map((p) => p.name);
  return normalize([m.name, m.muscles, mainMuscles(muscles.get(m.slug)), gearWords(m.equipment_category), pages.machineName(m.machine_id), ...parts].filter(Boolean).join(" "));
}

export type OtherList = {
  path: "/workouts" | "/movements" | "/stretches";
  /** How many matched; hits has the best few. */
  total: number;
  hits: { href: string; name: string; detail: string }[];
};

const SHOWN = 6;

/**
 * What the other library lists have for a search one list couldn't answer (Dec 22 2026: a visitor
 * searched "romanian" on Workouts and saw nothing, while Movements had six Romanian deadlifts).
 */
export async function searchOtherLists(query: string, from: string): Promise<OtherList[]> {
  const typed = normalize(query);
  if (!typed) return [];
  const best = (path: OtherList["path"], items: { href: string; name: string; detail: string; text: string }[]): OtherList => {
    const hits = items
      .filter((i) => matchesSearch(i.text, typed))
      .map((i) => ({ i, score: searchScore(i.name, i.text, typed) }))
      .sort((a, b) => b.score - a.score);
    return { path, total: hits.length, hits: hits.slice(0, SHOWN).map(({ i }) => ({ href: i.href, name: i.name, detail: i.detail })) };
  };
  const lists: Record<OtherList["path"], () => Promise<OtherList>> = {
    "/movements": async () => {
      const [every, muscles, pages] = await Promise.all([listMovements(), muscleIndex(), movementPages()]);
      return best("/movements", every.filter((m) => !pages.isPart(m.slug)).map((m) => ({
        href: pages.hrefFor(m.slug),
        name: m.name,
        detail: [bodyAreaLabel(m.body_area), equipmentGroup(m.equipment_category).label].filter(Boolean).join(" · "),
        text: movementText(m, every, muscles, pages),
      })));
    },
    "/workouts": async () =>
      best("/workouts", (await listWorkouts()).map((w) => ({ href: `/workouts/${w.slug}`, name: w.name, detail: categoryLabel(w.category), text: workoutText(w) }))),
    "/stretches": async () => {
      const [stretches, muscles] = await Promise.all([listStretches(), stretchIndex()]);
      return best("/stretches", stretches.map((s) => ({
        href: `/stretches/${s.slug}`,
        name: s.name,
        detail: focusLabels(s.focus).join(", "),
        text: stretchText({ name: s.name, kind: modalityLabel(s.modality), focus: focusLabels(s.focus), muscles: muscles.get(s.slug)?.main ?? [] }),
      })));
    },
  };
  const paths = (Object.keys(lists) as OtherList["path"][]).filter((p) => p !== from);
  return (await Promise.all(paths.map((p) => lists[p]()))).filter((l) => l.total);
}
