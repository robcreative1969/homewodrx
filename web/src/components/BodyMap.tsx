import { muscleLabel, type MuscleGroup, type MuscleMap } from "@/lib/muscles";

// An original front-and-back figure drawn in code. Each muscle group is one or more shapes;
// main groups are shaded in the accent colour, secondary ones lighter, "also strengthens" dark grey, the rest stay grey.

type Pt = [number, number];
type Shape = { g: MuscleGroup | null; pts: Pt[]; mirror?: boolean };

const W = 120;
const mirror = (pts: Pt[]): Pt[] => pts.map(([x, y]) => [W - x, y]);

// Smooth closed outline through the points (Catmull-Rom → cubic Bézier).
function path(pts: Pt[]) {
  const n = pts.length;
  const p = (i: number) => pts[(i + n) % n];
  let d = `M${p(0)[0]},${p(0)[1]}`;
  for (let i = 0; i < n; i++) {
    const [p0, p1, p2, p3] = [p(i - 1), p(i), p(i + 1), p(i + 2)];
    const c1: Pt = [p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6];
    const c2: Pt = [p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6];
    d += `C${c1[0].toFixed(1)},${c1[1].toFixed(1)} ${c2[0].toFixed(1)},${c2[1].toFixed(1)} ${p2[0]},${p2[1]}`;
  }
  return d + "Z";
}

// Shared outline pieces that are never shaded.
const HEAD: Shape[] = [
  { g: null, pts: [[60, 6], [70, 10], [73, 22], [69, 34], [60, 38], [51, 34], [47, 22], [50, 10]] },
  { g: "neck", pts: [[54, 36], [66, 36], [67, 46], [53, 46]] },
];
const LIMB_ENDS: Shape[] = [
  { g: null, pts: [[24, 132], [33, 131], [33, 142], [28, 147], [23, 141]], mirror: true }, // hand
  { g: null, pts: [[44, 200], [54, 200], [55, 208], [49, 211], [43, 207]], mirror: true }, // knee
  { g: null, pts: [[44, 246], [54, 246], [56, 254], [42, 254]], mirror: true }, // foot
];

const FRONT: Shape[] = [
  ...HEAD,
  ...LIMB_ENDS,
  { g: "shoulders", pts: [[31, 50], [42, 46], [47, 52], [43, 64], [35, 72], [28, 68], [27, 58]], mirror: true },
  { g: "chest", pts: [[48, 52], [59, 51], [59, 72], [52, 77], [44, 73], [43, 64]], mirror: true },
  { g: "biceps", pts: [[28, 72], [38, 72], [39, 86], [35, 99], [28, 100], [25, 88]], mirror: true },
  { g: "forearms", pts: [[25, 103], [36, 102], [35, 114], [33, 128], [26, 129], [22, 116]], mirror: true },
  { g: "core", pts: [[51, 80], [69, 80], [69, 104], [68, 124], [52, 124], [51, 104]] },
  { g: "core", pts: [[42, 77], [49, 80], [49, 104], [50, 122], [45, 127], [41, 112], [40, 92]], mirror: true },
  { g: "hip-flexors", pts: [[44, 129], [51, 127], [57, 137], [55, 145], [48, 142]], mirror: true },
  { g: "quads", pts: [[40, 135], [46, 143], [57, 148], [58, 170], [55, 192], [48, 198], [41, 192], [38, 165]], mirror: true },
  { g: null, pts: [[43, 212], [55, 212], [55, 228], [52, 243], [46, 243], [42, 228]], mirror: true }, // shins
];

const BACK: Shape[] = [
  ...HEAD,
  ...LIMB_ENDS,
  { g: "upper-back", pts: [[60, 42], [74, 50], [69, 66], [63, 82], [60, 86], [57, 82], [51, 66], [46, 50]] },
  { g: "shoulders", pts: [[31, 50], [43, 47], [46, 54], [42, 64], [34, 71], [28, 67], [27, 58]], mirror: true },
  { g: "lats", pts: [[43, 68], [50, 70], [56, 84], [58, 100], [54, 110], [46, 104], [40, 88]], mirror: true },
  { g: "lower-back", pts: [[52, 104], [60, 108], [68, 104], [69, 118], [66, 130], [54, 130], [51, 118]] },
  { g: "triceps", pts: [[28, 72], [38, 72], [39, 86], [35, 99], [28, 100], [25, 88]], mirror: true },
  { g: "forearms", pts: [[25, 103], [36, 102], [35, 114], [33, 128], [26, 129], [22, 116]], mirror: true },
  { g: "glutes", pts: [[42, 128], [52, 133], [59, 136], [59, 156], [52, 163], [42, 158], [39, 144]], mirror: true },
  { g: "hamstrings", pts: [[40, 162], [50, 166], [58, 166], [57, 184], [55, 197], [48, 200], [42, 193], [39, 176]], mirror: true },
  { g: "calves", pts: [[42, 212], [55, 212], [56, 224], [53, 238], [47, 243], [42, 232], [41, 222]], mirror: true },
];

const MAIN = "var(--accent)";
const ALSO = "color-mix(in srgb, var(--accent) 40%, var(--chip-line))";
// Muscles a stretch also strengthens: a dark grey, clearly not a stretch colour.
const STRONG = "color-mix(in srgb, var(--ink) 55%, var(--chip-line))";

function Figure({ shapes, label, fill }: { shapes: Shape[]; label: string; fill: (g: MuscleGroup | null) => string }) {
  const all = shapes.flatMap((s) => (s.mirror ? [s, { ...s, pts: mirror(s.pts), mirror: false }] : [s]));
  return (
    <figure className="m-0 flex flex-col items-center gap-1">
      <svg viewBox="16 0 88 258" className="h-auto w-full max-w-[150px]" aria-hidden="true">
        {all.map((s, i) => (
          <path key={i} d={path(s.pts)} fill={fill(s.g)} stroke="var(--surface)" strokeWidth="1.2" strokeLinejoin="round" />
        ))}
      </svg>
      <figcaption className="text-[12px] font-semibold tracking-wide text-ink-3 uppercase">{label}</figcaption>
    </figure>
  );
}

/** Front and back figure with the worked muscles shaded, and the same in plain words. */
export function BodyMap({ map, title, stretch = false }: { map: MuscleMap; title?: string; stretch?: boolean }) {
  const heading = title ?? (stretch ? "Muscles stretched" : "Muscles worked");
  const verb = stretch ? "Stretches" : "Works";
  const main = new Set<string>(map.main);
  const secondary = new Set<string>(map.secondary);
  const strong = new Set<string>(map.strengthens ?? []);
  const fill = (g: MuscleGroup | null) => (g && main.has(g) ? MAIN : g && secondary.has(g) ? ALSO : g && strong.has(g) ? STRONG : "var(--chip-line)");
  const words = (list: string[]) => list.map(muscleLabel).join(", ");
  const summary = `${verb}: ${words(map.main)}${map.secondary.length ? `. Also: ${words(map.secondary)}` : ""}${map.strengthens?.length ? `. Also strengthens: ${words(map.strengthens)}` : ""}.`;

  return (
    <section aria-label={heading} className="flex flex-col gap-3 rounded-2xl border border-line bg-surface p-4">
      <h2 className="m-0 text-lg font-bold">{heading}</h2>
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:gap-8">
      <div className="mx-auto grid w-full max-w-[320px] shrink-0 grid-cols-2 gap-3 sm:mx-0" role="img" aria-label={summary}>
        <Figure shapes={FRONT} label="Front" fill={fill} />
        <Figure shapes={BACK} label="Back" fill={fill} />
      </div>
      <div className="flex flex-1 flex-col gap-1.5 text-[15px]">
        <p className="m-0 flex items-start gap-2">
          <span aria-hidden="true" className="mt-1 inline-block h-3 w-3 shrink-0 rounded-sm" style={{ background: MAIN }} />
          <span><b>{verb}:</b> {words(map.main)}</span>
        </p>
        {map.secondary.length ? (
          <p className="m-0 flex items-start gap-2">
            <span aria-hidden="true" className="mt-1 inline-block h-3 w-3 shrink-0 rounded-sm" style={{ background: ALSO }} />
            <span><b>Also:</b> {words(map.secondary)}</span>
          </p>
        ) : null}
        {map.strengthens?.length ? (
          <p className="m-0 flex items-start gap-2">
            <span aria-hidden="true" className="mt-1 inline-block h-3 w-3 shrink-0 rounded-sm" style={{ background: STRONG }} />
            <span><b>Also strengthens:</b> {words(map.strengthens)}</span>
          </p>
        ) : null}
        {map.conditioning ? <p className="m-0 text-ink-2">Plus conditioning: heart and lungs.</p> : null}
      </div>
      </div>
    </section>
  );
}
