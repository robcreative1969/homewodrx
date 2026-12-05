# HomeWODRx content guide

**Status: draft, decisions in section 1 answered by Rob (October 4, 2026).** Nothing on
the site has changed yet.

**What the site is for:** a trove of training information, plus an advanced builder that
programs workouts from five sources: CrossFit named workouts, builder-generated WODs,
DIY workouts users build for themselves, user-built workouts shared publicly, and (maybe)
AI-generated workouts. The named workouts are
there mainly for search traffic. They must be consistent and accurate, but the builder
and planner are the product.

The goal is simple: **one name for each thing, one place for each fact, and copy a
beginner can follow.**

---

## 1. Decisions for Rob

| # | Question | Options seen on the site | Proposal |
|---|---|---|---|
| 1 | Tagline | "at the box, the health club, or at home" (footer) / "The Platform Built for Box Athletes" (home) / "athletes who train outside the box" (blog) | **Decided:** "at the box, the health club, or at home", everywhere |
| 2 | Is the Planner free or premium? | Planner badged "PREMIUM", signup says "Free forever" | **Decided:** saving weeks of workouts in the Planner is premium. Signup copy must stop saying everything is free forever |
| 3 | Named workout targets (Fran, Murph, Open 12.1) | Several different targets on one page | **Decided:** not worth Rob's time. Keep the figure already in the Score line, delete the others. No new figures added |
| 4 | Pull-up standard | "chin clears the bar" vs "pull the bar to your chest" | **Decided:** a Pull-Up counts when the chin clears the bar. Chest-to-bar (C2B) is a separate, harder movement where the chest touches the bar |
| 5 | Community WODs | In the nav and footer, but the category has 0 workouts | Hide it until it has workouts |
| 6 | Memorials & Tributes | On the home page, missing from nav and footer | Add it to nav and footer |

## 2. Brand and voice

- The brand is **HomeWODRx**. Today the correct spelling appears 0 times in visible
  text; the site uses HomeWodRX (347 times), HomeWODrx (190) and HomeWodRx (1).
- Speak to the athlete as "you". Short sentences. Say the useful thing first.
- Write for the visitor, never for ourselves. Example to fix in the shop: "one of the
  most effective tools you can recommend".
- No fitness myths. Example to fix: "flush out lactic acid" on stretch routines.
- Say "the team at HomeWODRx" for bylines (blog posts now say "By the HomeWodRX team").

## 3. One name for each thing

Use exactly these names in the nav, footer, page titles, buttons, breadcrumbs and body copy.

| Thing | Use this | Stop using |
|---|---|---|
| Workout builder | **WOD Builder** | Smart WOD Builder, Workout Builders, Build My Workout |
| Stretch builder | **Stretch Builder** | Smart Stretch Builder, Stretch Generator, "the generator" |
| Daily workout | **The Daily 20** | Daily 20 (without "The" in headings) |
| Daily stretch | **The Daily 10** | Daily 10 Stretch |
| Timer | **WOD Timer** | |
| Classic category | **Classic Benchmarks** | Classic WODs, CLASSIC WOD, Classic, Girl WODs, CLASSIC_BENCHMARK |
| Hero category | **Hero WODs** | The Heroes, Hero |
| Other categories | **Competition WODs, Community WODs, Memorials & Tributes** | |
| Shop | **Gear Shop** ("Shop" allowed only in the top menu, where space is tight) | Gear Guide, All Gear, Gear Picks |
| Shop categories | One list, used by both the menu and the shop filters | Today: "Pull-up & Gymnastics" vs "Gymnastics", "Plyo & Boxes" vs "Plyo & Med Balls" |
| Account buttons | **Log In**, **Sign Up Free** | Sign In, Create Account |
| Workout sections | **Warm-Up**, **Cool-Down** | Cool Down, cooldown |
| Equipment | **Pull-Up Bar** (and Title Case for all equipment) | Pull-up Bar, Pull Up Bar |
| Stretch types | One list, used by the stretches page and the Stretch Builder | Today: "PNF" vs "Contract-Relax / PNF", "Dynamic" vs "Dynamic / Mobility" |

Menu and footer links must go where their names say. Today "Hip & Lower Body",
"Shoulders & Thoracic" and "Recovery Routines" all open the same unfiltered list, and
"The Daily 10" opens the Stretch Builder.

## 4. One place for each fact

### Workout pages (all 204 use the same layout)

Each fact appears in one section only. Other sections link to it instead of repeating it.

| Order | Section | Holds | Never holds |
|---|---|---|---|
| 1 | Header | Name, category, format, level, **Typical time**, equipment | |
| 2 | The workout | Reps and Rx weights (shown once, inline: "95 lb / 65 lb") | |
| 3 | **Score** | How to score, and the only set of time or rep targets | |
| 3a | Pacing plan (top workouts) | How to split the reps for each Score goal, at most 3 lines | New targets that disagree with Score |
| 4 | Scaling | Lighter weights, fewer reps, easier versions | Score targets |
| 4a | Gear swaps (top workouts) | One line per swap when a piece of gear isn't there today, linked to the movement | Lighter-weight scaling (that's Scaling) |
| 5 | Coaching cues | Technique (pacing moves to the Pacing plan where there is one) | Score targets, scaling |
| 6 | Warm-Up / Cool-Down | Moves that use only the workout's equipment | |
| 7 | About | Story and history | Scoring (today it repeats the Score text) |
| 8 | FAQ | Built from the sections above, so it can never disagree with them | New numbers |
| 9 | You might also like | Related workouts | |

Specific changes:
- Rename **"Time Cap"** to **"Typical time"** when the number is an expected finish
  time. Use "Time cap" only for a real cap.
- Drop the separate "Movement Standards" table when it only repeats the weights already
  in the workout.
- Warm-ups today are the same four dumbbell and band moves on every workout, even
  ones that only need a pull-up bar. They should match the equipment and the workout.

Pacing plan, Gear swaps and the rewritten cues and FAQs for the most-searched workouts live in
`web/src/lib/workoutExtras.ts` (Dec 2026). FAQs there answer real searches ("Can I do Fran
without a barbell?") and point to the section that holds the fact.

### Other pages

- **Stretch routines:** list the sequence once (today it appears twice), and do not
  repeat the meta description as the subtitle.
- **Home page:** explain The Daily 20 and The Daily 10 once (today: four times), and
  list the workout categories once (today: twice).
- **Affiliate disclosure:** once per page, in the footer (today the shop shows it twice
  and movement and stretch pages add a third version).
- **Contact:** one response time ("within 1–2 business days"; drop "Usually within 48 hours").

## 5. Numbers

- Use real counts, pulled from the database: **204 workouts, 226 movements, 54 stretches**
  today. Never "Hundreds", "200+" or "50+".
- The workout list should count benchmark workouts and The Daily 20 separately (today it
  says "Showing 294" while the header says 204 and the page description says 107).
- The Daily 20 and The Daily 10 must be the same on the home page and /daily-wod. On
  October 4 they showed different workouts while both said "same for all visitors".

## 6. Formatting

- Ranges use an en dash with no spaces: **2–8 min**, **15–30 reps**.
- Weights: **95 lb / 65 lb** (men's first). Heights: **24 in / 20 in**.
- Distances: **400 m Run**, **1,000 m Row**. No rep counts in front of single efforts
  (today: "1 · 1 Mile Run").
- Coaching cues are full sentences ending with a period.
- Tags and chips in Title Case: Quadriceps, Glutes, Hamstrings.
- One link style for "read more": **Read →**.
- Never show raw database values or loading text to visitors (today: "CLASSIC_BENCHMARK"
  in search, "Verifying security…" on signup).

## 7. Words to explain

Beginners meet these words without explanation. Explain each the first time it appears
on a page (a short tooltip), and add a **Glossary** page that they all link to.

Rx, Scaled, AMRAP, EMOM, For Time, Tabata, Chipper, Time cap, Kipping, C2B (chest-to-bar),
T2B (toes-to-bar), Pood, PNF, Bilateral.

Also fix the misuse of "Bilateral": today a stretch says "Bilateral: Both Sides" next
to "Perform on each side".

## 8. Content errors found so far

These come from a sample of pages. The data cleanup will check every workout, movement
and stretch the same way, fixing contradictions by keeping one existing figure, never by
adding new ones.

| Page | Problem | Fix |
|---|---|---|
| Fran | Four different targets on one page | Keep the Score line figure, delete the rest |
| Murph | About says "Corporal Murphy"; elsewhere Navy Lieutenant Michael Murphy | Navy Lieutenant Michael Murphy, everywhere |
| Murph | Targets and time cap disagree | Keep the Score line figure, delete the rest; use "Typical time", no cap |
| Open 12.1 | Equipment lists barbell, pull-up bar, kettlebell and jump rope, but the workout is burpees only | Equipment: none |
| Open 12.1 | Score says "100+ is excellent", FAQ says "100+ is solid, 120+ is strong"; says it can't be scaled, then scales it | Keep the Score line figure; keep the scaled version, drop "cannot be scaled" |
| Coe | Labelled "21-15-9" but the reps go 1 to 10 | Correct the label |
| Kalsu | Listed as "Classic AMRAP" | Correct the format |
| Nasty Girls | Filed under Competition | Move to Classic Benchmarks |
| Standing Quad Stretch | Description says quadriceps, focus says Hamstrings | Focus: Quadriceps |
| Cat-Cow / Deep Squat Hold | Cat-Cow tagged static with a hold time; Deep Squat Hold tagged dynamic | Swap the tags |
| Pull-Ups | One cue says "chin clears the bar", another says "pull the bar to your chest" | Chin clears the bar. Move the chest tip to the Chest-to-Bar page |
| WOD Timer | AMRAP described as counting up, For Time as counting down (may be reversed) | Check the timer, then fix the text |
| The Daily 20 | "Scaling Options" shows the same values for Rx and Scaled | Show real scaled options or hide the section |

## 9. Problems for the rebuild (not copy)

Recorded here so they are not lost. These are fixed in the code, not the wording.

- Workout breadcrumbs link to `?category=` but the list reads `?cat=`, so they land on
  the unfiltered list.
- Search for "fran" says "Workouts 4" but shows 3, and finds no blog posts.
- Workout page titles change three times as the page loads, with two brand spellings.
- /planner, /login and /signup have no footer.
- Old `generator.html` and `stretch.html` still exist with their own copy (they redirect).

## 10. Machine pages (Rob's decisions, October 5, 2026)

- **Muscle names** (Q2). One list for movements and machines: Glutes, Hamstrings, Quads,
  Calves, Inner Thighs, Core, Back, Chest, Shoulders, Arms. Stored lowercase with hyphens
  (`quads`, `inner-thighs`, `arms`).
- **Variations** (Q3). Variations are options on the main movement page (for example grip
  width on the T-bar row, single-arm chest press), not separate movement pages.
- **Injury line** (Q4). Every machine page's Safety section ends with: "If you have a
  knee, back, shoulder or other injury, check with a doctor or physical therapist before
  using this machine." (Name the body parts that matter for that machine.)
- **Videos** (Q5). Prefer the machine maker's video, as long as it shows someone actually
  using the machine. A product video that only describes features doesn't count; use the
  best teaching video instead.
- **Movements** (Q1). Movements done on a machine stay in the movement library, linked to
  their machine and back.
