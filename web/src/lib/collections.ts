import type { BenchmarkWorkout } from "@/lib/workouts";

// Collection pages (/wods/<slug>): the library's workouts grouped the way people search,
// e.g. "kettlebell WODs". Each picks its workouts from data already on the workout, best
// known first, then A to Z. Hero WODs are left out on purpose: they have their own page
// at /workouts?category=hero.

type Item = Pick<BenchmarkWorkout, "slug" | "name" | "equipment" | "format" | "movements" | "subcategory">;

/** A follow-along video by another coach, played from YouTube (click to load). */
export type CollectionVideo = {
  /** Page address: /wods/<collection>/videos/<slug>. */
  slug: string;
  title: string;
  creator: string;
  level: string;
  /** Length in minutes. */
  minutes: number;
  youtubeId: string;
  /** "What you'll do": 2 or 3 sentences in our own words for the video's page. */
  about?: string;
};

export type Collection = {
  slug: string;
  /** H1 and the start of the page title. */
  name: string;
  /** Short name for buttons and links ("Kettlebell"). */
  short: string;
  /** Page title (the site name is added after it). {n} is the workout count. */
  title: string;
  /** Search description. {n} is the workout count. */
  description: string;
  intro: string;
  /** public/images/banners/<name>.jpg, 1600×900, gear only. */
  banner: { name: string; alt: string; focus: string };
  matches: (w: Item) => boolean;
  /** Shown first, in this order, before the rest A to Z. */
  featured: string[];
  /** Equipment names (as equipmentLabels writes them) that link here from a workout page. */
  gear?: string[];
  /** WOD Builder link: one tap builds a new workout. `what` finishes "a fresh 20-minute ___". */
  builder: { label: string; href: string; what: string };
  timerHref?: string;
  faqs: { question: string; answer: string }[];
  /** One line under the intro pointing to a related collection: before, linked words, after. */
  seeAlso?: { before: string; link: string; href: string; after?: string };
  /** "Follow along with a coach": shown below the workout list. */
  videos?: CollectionVideo[];
  /** The gear word in each video page's title ("Follow-Along ___ Workout"); defaults to `short`. */
  videoGear?: string;
  /** Finishes "a follow-along workout by ___ with ___" in a video page's description; defaults to `short` in lower case. */
  videoWith?: string;
};

const has = (w: Item, ...codes: string[]) => (w.equipment ?? []).some((e) => codes.includes(e));
const moves = (w: Item, re: RegExp) => (w.movements ?? []).some((m) => re.test(m.name));

export const COLLECTIONS: Collection[] = [
  {
    slug: "barbell",
    name: "Barbell WODs",
    short: "Barbell",
    title: "Barbell WODs: {n} Free Barbell Workouts",
    description: "{n} free barbell WODs, from Fran, Grace and Isabel to DT and the Hero WODs. Each has scaling, coaching cues and a timer.",
    intro: "Every workout in the library that uses a barbell, best known first: Fran, Grace, Isabel, DT and more, then the rest A to Z. Each one has scaling, coaching cues and a timer.",
    banner: { name: "barbell-wods", alt: "A barbell loaded with bumper plates on rubber flooring in a garage gym", focus: "50% 70%" },
    matches: (w) => has(w, "barbell"),
    featured: ["fran", "grace", "isabel", "dt", "elizabeth", "diane", "linda", "nancy", "jackie", "amanda", "the-chief"],
    gear: ["Barbell"],
    builder: { label: "Get a new barbell workout", href: "/wodbuilder?eq=barbell&gear=barbell&t=20&v=4", what: "barbell workout" },
    faqs: [
      { question: "What weight should I use?", answer: "Treat the Rx weight as a target, not a starting point. Pick a load you can move for every rep with good form, and go lighter the first time you do a workout." },
      { question: "Can I do these without a barbell?", answer: "Most lifts work with dumbbells or a kettlebell instead. The best-known workouts list gear swaps on their page." },
    ],
  },
  {
    slug: "kettlebell",
    name: "Kettlebell WODs",
    short: "Kettlebell",
    title: "Kettlebell WODs: {n} Free Kettlebell Workouts",
    description: "{n} free kettlebell WODs, from Helen and Eva to dozens of Hero WODs. Each has scaling, coaching cues and a timer, at home or at the box.",
    intro: "Every workout in the library that uses a kettlebell. Most are built around the swing, with goblet squats, thrusters, snatches and carries in the mix. Each one has scaling, coaching cues and a timer.",
    banner: { name: "kettlebell-wods", alt: "A row of five kettlebells on rubber flooring in a garage gym", focus: "50% 72%" },
    matches: (w) => has(w, "kettlebell"),
    featured: ["helen", "eva"],
    gear: ["Kettlebell"],
    builder: { label: "Get a new kettlebell workout", href: "/wodbuilder?eq=kettlebell&gear=kettlebell&t=20&v=4", what: "kettlebell workout" },
    faqs: [
      { question: "What weight kettlebell should I use?", answer: "The usual Rx weights are 24 kg (53 lb) for men and 16 kg (35 lb) for women. Pick a bell you can swing for every rep with a flat back, and go lighter if your form slips." },
      { question: "Can I use a dumbbell instead?", answer: "Yes. Hold a dumbbell by one end for swings and goblet squats. Cleans and snatches work with a dumbbell too." },
    ],
    seeAlso: { before: "Only have one kettlebell? ", link: "Try the One Kettlebell workouts", href: "/wods/one-kettlebell" },
  },
  {
    slug: "one-kettlebell",
    name: "One Kettlebell Workouts",
    short: "One Kettlebell",
    // No {n}: the page goes live before its workouts are in the database.
    title: "One Kettlebell Workouts: Free Single-Bell Workouts at Home",
    description: "Free one kettlebell workouts for home: 10 to 30 minutes, one bell plus bodyweight. Each has a beginner and a harder version, coaching cues and a timer.",
    intro: "Workouts for people with one kettlebell at home. Every one needs just that bell plus your bodyweight, and each has a beginner and a harder version. Pick from 10- to 30-minute options, each with coaching cues and a timer.",
    banner: { name: "kettlebell-wods", alt: "A row of five kettlebells on rubber flooring in a garage gym", focus: "50% 72%" },
    matches: (w) => w.subcategory === "one-kettlebell",
    featured: ["bell-ten"],
    builder: { label: "Get a new kettlebell workout", href: "/wodbuilder?eq=kettlebell&gear=kettlebell&t=20&v=4", what: "kettlebell workout" },
    faqs: [
      { question: "What weight kettlebell should I start with?", answer: "Most women start with 8 to 12 kg (18 to 26 lb) and most men with 12 to 16 kg (26 to 35 lb). If you're buying one bell, pick one you can swing for 15 reps with a flat back and press overhead a few times. Each workout lists lighter and heavier options." },
      { question: "How are these different from Kettlebell WODs?", answer: "Kettlebell WODs collects every workout in the library that uses a kettlebell, and many of those also need a barbell, pull-up bar or a heavier bell. These were written for one bell and bodyweight only, with a beginner and a harder version of each." },
      { question: "Do I need a lot of space?", answer: "A patch of floor about the size of a yoga mat, plus room to swing. For the carries, walk laps or march in place." },
    ],
    seeAlso: { before: "Looking for classics like Helen and Eva? See ", link: "Kettlebell WODs", href: "/wods/kettlebell", after: "." },
    videoGear: "Kettlebell",
    videos: [
      { slug: "lebe-stark-15-min-beginner", title: "15-Minute Beginner Kettlebell Workout", creator: "Lebe Stark", level: "Beginner", minutes: 15, youtubeId: "dC4lMOH36CY", about: "A guided first session built around swings and goblet squats. An on-screen EMOM clock counts each minute, and every move is labeled with captions, so you always know what comes next." },
      { slug: "nourishmovelove-23-min-all-standing", title: "20-Min Beginner Kettlebell Workout: One Kettlebell, All Standing", creator: "nourishmovelove", level: "Beginner", minutes: 23, youtubeId: "NerV0Xqagks", about: "Every move is done standing, with no floor work. A work and rest timer and a progress bar keep you on pace, a dumbbell option is shown alongside the kettlebell, and the hinge gets a clear cue before you swing." },
      { slug: "caroline-girvan-17-min-full-body", title: "15 Min Full Body Kettlebell Workout at Home", creator: "Caroline Girvan", level: "Beginner to intermediate", minutes: 17, youtubeId: "VCcar3MA07w", about: "Work 30 seconds, rest 30 seconds, with a big timer and a title card for each move. After a short intro it plays to music only. Keep a chair nearby for the rows." },
      { slug: "oli-mccann-15-min-single-kettlebell", title: "15 Min Single Kettlebell Workout, Full Body", creator: "Oli McCann", level: "Intermediate", minutes: 15, youtubeId: "4stAcpR4pFs", about: "Work 30 seconds, rest 15, starting right away. A big timer shows the time left and a preview of the next move, set to music only." },
      { slug: "samuel-jordan-21-min-full-body", title: "20 Min Single Kettlebell Workout, Full Body", creator: "Samuel Jordan", level: "Intermediate", minutes: 21, youtubeId: "ptdB52ggDvo", about: "Filmed outdoors, with NOW and NEXT labels, a timer and a progress bar on screen and steady spoken coaching throughout. If the ballistic row feels tricky, plain rows are offered in its place." },
      { slug: "samuel-jordan-22-min-emom", title: "One Kettlebell. 20 Minutes. EMOM.", creator: "Samuel Jordan", level: "Intermediate", minutes: 22, youtubeId: "nWKH-gpSHYc", about: "Each round's moves stay on screen with a minute clock and a round counter. It includes a high pull into a press and push-ups on the bell's handle. Keep the bell steady for those, or do your push-ups on the floor." },
      { slug: "jtm-fit-13-min-emom", title: "12 Minute Kettlebell EMOM, Follow Along", creator: "JTM_FIT", level: "Intermediate to advanced", minutes: 13, youtubeId: "oOz091YwqIs", about: "A short, hard EMOM: 5 swings, 5 high pulls and 5 thrusters every minute with a heavier bell, timed by a running clock. It suits people who already swing comfortably." },
      { slug: "alex-crockford-28-min-full-body", title: "30 Mins Kettlebell Full Body, One Kettlebell Only", creator: "Alex Crockford", level: "Intermediate", minutes: 28, youtubeId: "YeIu6CX5AOo", about: "A true 30-minute strength session with its own warm-up and cool-down. Steady coaching talks you through each move, and a bar shows the total time as you go." },
    ],
  },
  {
    slug: "trx",
    name: "TRX Workouts",
    short: "TRX",
    // No {n}: the page can go live before its workouts are in the database.
    title: "TRX Workouts: Free Suspension Trainer Workouts at Home",
    description: "Free TRX workouts for home: 10 to 30 minutes with a suspension trainer and bodyweight. Each has a beginner and a harder version, coaching cues and a timer.",
    intro: "Workouts for a TRX or any suspension trainer, hung from a door, a beam or a rack. Your body angle sets the difficulty, so every workout has a beginner and a harder version. Pick from 10- to 30-minute options, each with coaching cues and a timer.",
    banner: { name: "trx-wods", alt: "A suspension trainer hanging from a squat rack in a home garage gym", focus: "30% 75%" },
    matches: (w) => w.subcategory === "trx",
    videoWith: "a TRX or any suspension trainer",
    featured: ["strap-starter", "walk-it-in"],
    gear: ["TRX"],
    builder: { label: "Get a new TRX workout", href: "/wodbuilder?eq=trx&gear=trx&t=20&v=4", what: "TRX workout" },
    faqs: [
      { question: "Do I need a TRX brand trainer?", answer: "No. Any suspension trainer with two handles and foot cradles works. TRX is the best-known brand, which is why the workouts use the name." },
      { question: "Where do I hang it at home?", answer: "Over a solid door with a door anchor (close the door so it opens away from you, and lock it if you can), or from a beam, a sturdy pull-up bar or the top of a rack. Test it with your full weight before you start." },
      { question: "How do I make a move easier or harder?", answer: "Change your body angle. Walk your feet toward the anchor to make rows and curls harder, or away to make them easier. For chest press and triceps, step your feet back to make it harder. The straps stay the same; your lean does the work." },
      { question: "What strap length should I use?", answer: "Mid-length (the handles at about hip height) for most moves. Fully lengthened for chest press and triceps, and short, with the foot cradles 20 to 30 cm (8 to 12 in) off the floor, for planks, tucks and hamstring curls. Each workout says which." },
    ],
    seeAlso: { before: "No straps today? Try ", link: "No-Equipment WODs", href: "/wods/no-equipment", after: "." },
    videos: [
      { slug: "marsha-hughes-20-min-beginner", title: "Beginner TRX Workout: Full Body with Warm-Up and Cool-Down", creator: "Marsha Hughes Workouts", level: "Beginner", minutes: 20, youtubeId: "47yv0JcBnXc", about: "A gentle first session, coached all the way through with a countdown timer and each move named on screen. Every move stays at an easy, upright angle, and the floor moves have a knee-down option." },
      { slug: "exercise-for-health-25-min-beginner", title: "22 Minute TRX Workout for Beginners", creator: "Exercise For Health", level: "Beginner", minutes: 25, youtubeId: "6J1besHI9As", about: "A warm-up, then pairs of moves, with a work timer, a big rest countdown and labels on screen. The coach keeps showing how to walk your feet in or out to make each move easier or harder." },
      { slug: "trx-25-min-full-body-flow", title: "TRX Workout: 25 Minute Full Body Flow at Home", creator: "TRX Training", level: "Intermediate", minutes: 25, youtubeId: "VuI393nVoGY", about: "A continuous full-body flow from TRX's own coaches, with very clean form and steady cues on body angle. Time is counted out loud rather than on screen. Some single-leg balance work and a few jumps near the end." },
      { slug: "trx-20-min-upper-body", title: "TRX Workouts: 20 Minute Upper Body at Home", creator: "TRX Training", level: "Intermediate", minutes: 20, youtubeId: "KKJeaIgEjAg", about: "Upper body and core only: rows, power pulls, pulls from the straps and Y raises, in timed blocks called out loud. A good pair with the leg workout below." },
      { slug: "bodyfit-by-amy-32-min-full-body", title: "30 Minute Full Body TRX Workout for Strength and Cardio", creator: "BodyFit By Amy", level: "Intermediate", minutes: 32, youtubeId: "NgpFmS4shSY", about: "A full-body session with a total-time countdown on screen and every move talked through, ending with a labeled cool-down. She uses a different brand of suspension trainer, which works the same way." },
      { slug: "bodyfit-by-amy-25-min-full-body", title: "25 Minute TRX Workout Combined with HIIT", creator: "BodyFit By Amy", level: "Intermediate", minutes: 25, youtubeId: "CKjXSSN2ATA", about: "A friendly, talk-through session that mixes rows, presses, push-ups and hamstring curls, with easier and harder options shown. Despite the title it plays more like steady strength work than sprints, and there's no on-screen timer." },
      { slug: "larie-midkiff-26-min-legs", title: "20 Minute TRX Leg and Glute Workout: Timed Circuits", creator: "Larie Midkiff", level: "Intermediate", minutes: 26, youtubeId: "CnqI__X4vjM", about: "Lower body only: three blocks of four moves, done twice, 30 seconds on and 15 off. Each block's moves are listed on screen with an interval timer, and it ends with stretches." },
      { slug: "andrea-toth-21-min-upper-body", title: "20-Min TRX and Bodyweight Upper Body Strength Workout", creator: "Andrea Toth", level: "Intermediate", minutes: 21, youtubeId: "SYVaTUgQGKc", about: "Music only, no talking: 40 seconds on, 20 off, with a big timer and a preview of the next move. About half the moves are floor push-up variations without the straps. Warm up first; it starts right away." },
    ],
  },
  {
    slug: "dumbbell",
    name: "Dumbbell WODs",
    short: "Dumbbell",
    title: "Dumbbell WODs: {n} Free Dumbbell Workouts",
    description: "{n} free dumbbell WODs, from Ellen to Open workouts and Hero WODs. Each has scaling, coaching cues and a timer, at home or at the box.",
    intro: "Every workout in the library that uses dumbbells: thrusters, snatches, squat cleans and farmers carries. Each one has scaling, coaching cues and a timer.",
    banner: { name: "dumbbell-wods", alt: "A row of hex dumbbells on rubber flooring in a garage gym", focus: "50% 75%" },
    matches: (w) => has(w, "dumbbells", "dumbbell"),
    featured: ["ellen"],
    gear: ["Dumbbells"],
    builder: { label: "Get a new dumbbell workout", href: "/wodbuilder?eq=dumbbells&gear=dumbbells&t=20&v=4", what: "dumbbell workout" },
    faqs: [
      { question: "What weight dumbbells should I use?", answer: "Open workouts usually call for 50 lb (22.5 kg) for men and 35 lb (15 kg) for women. At home, a dumbbell you can press overhead for 10 good reps is a fine place to start." },
      { question: "One dumbbell or two?", answer: "Many of these use one, like alternating snatches. Each workout lists what every movement needs." },
    ],
  },
  {
    slug: "no-equipment",
    name: "No-Equipment WODs",
    short: "No equipment",
    title: "No-Equipment WODs: {n} Free Bodyweight Workouts",
    description: "{n} free WODs with no equipment: burpees, push-ups, squats and runs. Each has scaling, coaching cues and a timer, at home, in a hotel or outside.",
    intro: "Workouts that need nothing but you and some floor, plus a place to run for some. Burpees, push-ups, air squats, lunges and sit-ups. Each one has scaling, coaching cues and a timer.",
    banner: { name: "no-equipment-wods", alt: "An open patch of wooden floor with a rolled mat and towel in a bright living room", focus: "50% 80%" },
    // Bodyweight-only by equipment, minus the few that still need rings or a pool.
    matches: (w) => (w.equipment ?? []).every((e) => ["bodyweight", "running", "none"].includes(e)) && !moves(w, /muscle-up|swim/i),
    featured: ["death-by-burpees", "marguerita", "michael"],
    gear: ["None"],
    builder: { label: "Get a new no-equipment workout", href: "/wodbuilder?t=20&v=4", what: "no-equipment workout" },
    faqs: [
      { question: "Can bodyweight workouts get me fit?", answer: "Yes. They build conditioning and muscular endurance, especially when you push the pace. Add a kettlebell or dumbbells later to build more strength." },
      { question: "What if there's nowhere to run?", answer: "Swap each 400 m run for about 2 minutes of high knees or jumping jacks." },
    ],
  },
  {
    slug: "jump-rope",
    name: "Jump Rope WODs",
    short: "Jump rope",
    title: "Jump Rope WODs: {n} Free Double-Under Workouts",
    description: "{n} free jump rope WODs, from Annie and Filthy Fifty to Hero and Open workouts. Each has scaling, coaching cues and a timer.",
    intro: "Every workout in the library with a jump rope, almost all of them with double-unders. Each one has scaling, coaching cues and a timer.",
    banner: { name: "jump-rope-wods", alt: "A speed jump rope coiled on rubber flooring in a garage gym", focus: "50% 88%" },
    matches: (w) => has(w, "jumpRope"),
    featured: ["annie", "filthy-fifty"],
    gear: ["Jump Rope"],
    builder: { label: "Get a new jump rope workout", href: "/wodbuilder?eq=jumprope&gear=jumprope&t=20&v=4", what: "jump rope workout" },
    faqs: [
      { question: "Can't do double-unders yet?", answer: "Do two or three single-unders for each double-under. Each workout's scaling notes say more." },
      { question: "What rope should I use?", answer: "A light speed rope with bearings in the handles. Stand on the middle: the handles should reach your armpits." },
    ],
  },
  {
    slug: "rower",
    name: "Rowing WODs",
    short: "Rower",
    title: "Rowing WODs: {n} Free Rower Workouts",
    description: "{n} free rowing WODs, from Jackie and Fight Gone Bad to Hero and Competition workouts. Each has scaling, coaching cues and a timer.",
    intro: "Every workout in the library with a rowing machine, from 1,000 m pieces to calorie rows. Each one has scaling, coaching cues and a timer.",
    banner: { name: "rowing-wods", alt: "An air rowing machine on rubber flooring in a garage gym", focus: "50% 65%" },
    matches: (w) => has(w, "rower", "rowErg"),
    featured: ["jackie", "fight-gone-bad"],
    gear: ["Rower"],
    builder: { label: "Get a new rowing workout", href: "/wodbuilder?eq=rower&gear=rower&t=20&v=4", what: "rowing workout" },
    faqs: [
      { question: "No rower?", answer: "Run instead: 400 m of running for each 500 m of rowing is a common swap. A bike or ski erg works too." },
      { question: "What damper setting should I use?", answer: "Most people row best between 4 and 6. A higher damper tires your legs faster without making you quicker." },
    ],
  },
  {
    slug: "wall-ball",
    name: "Wall Ball WODs",
    short: "Wall balls",
    title: "Wall Ball WODs: {n} Free Wall Ball Workouts",
    description: "{n} free wall ball WODs, from Karen and Kelly to Fight Gone Bad and Hero WODs. Each has scaling, coaching cues and a timer.",
    intro: "Every workout in the library with wall balls, from 150-rep Karen to wall balls mixed into longer workouts. Each one has scaling, coaching cues and a timer.",
    banner: { name: "wall-ball-wods", alt: "Three medicine balls on rubber flooring beside a gym wall", focus: "50% 75%" },
    matches: (w) => has(w, "wallBall", "wallBallTarget"),
    featured: ["karen", "kelly", "fight-gone-bad"],
    gear: ["Wall Ball"],
    builder: { label: "Get a new med ball workout", href: "/wodbuilder?eq=medicineball&gear=medicineball&t=20&v=4", what: "med ball workout" },
    faqs: [
      { question: "What weight and target?", answer: "The standard is a 20 lb (9 kg) ball to a 10 ft target for men and a 14 lb (6 kg) ball to a 9 ft target for women." },
      { question: "No wall ball?", answer: "Do thrusters with a light dumbbell or kettlebell instead, rep for rep." },
    ],
  },
  {
    slug: "amrap",
    name: "AMRAP WODs",
    short: "AMRAP",
    title: "AMRAP WODs: {n} Free AMRAP Workouts",
    description: "{n} free AMRAP workouts, from Cindy and Mary to Open workouts and Hero WODs. Each has scaling, coaching cues and an AMRAP timer.",
    intro: "Every AMRAP in the library: as many rounds as possible in a set time, from 4-minute sprints to 30-minute grinds. Each one has scaling, coaching cues and a timer.",
    banner: { name: "amrap-wods", alt: "A kettlebell, jump rope, dumbbells and a plyo box set out for a workout in a garage gym", focus: "50% 85%" },
    matches: (w) => /^amrap/i.test(w.format ?? ""),
    featured: ["cindy", "mary", "nicole", "the-chief"],
    builder: { label: "Get a new AMRAP", href: "/wodbuilder?fmt=amrap&t=20&v=4", what: "AMRAP" },
    timerHref: "/timer/amrap",
    faqs: [
      { question: "How do I score an AMRAP?", answer: "Count full rounds plus the reps into the round you were on when time ran out, like 12 rounds + 8 reps." },
      { question: "How should I pace it?", answer: "Start at a pace you could hold for the whole time, and break up sets before you have to." },
    ],
  },
  {
    slug: "running",
    name: "Running WODs",
    short: "Running",
    title: "Running WODs: {n} Free Workouts with Runs",
    description: "{n} free WODs with running, from Helen, Kelly and Nancy to Michael and dozens of Hero WODs. Each has scaling, coaching cues and a timer.",
    intro: "Every workout in the library with a run in it, mixed with lifts, gymnastics or more running. Each one has scaling, coaching cues and a timer.",
    banner: { name: "running-wods", alt: "A pair of running shoes on a quiet suburban sidewalk in early morning light", focus: "50% 85%" },
    // Some workouts with runs aren't tagged for running space, so check the movements too.
    matches: (w) => has(w, "running") || moves(w, /\brun\b/i),
    featured: ["helen", "kelly", "nancy", "michael", "murph", "eva"],
    gear: ["Running Space"],
    builder: { label: "Get a new running workout", href: "/wodbuilder?eq=running&gear=running&t=20&v=4", what: "running workout" },
    faqs: [
      { question: "What if there's nowhere to run?", answer: "Row 500 m or ride about 1,000 m on a bike erg for each 400 m run." },
      { question: "How fast should I run?", answer: "Fast enough to breathe hard, but slow enough to start the next movement right away." },
    ],
  },
];

export function collection(slug: string) {
  return COLLECTIONS.find((c) => c.slug === slug);
}

/** A follow-along video and its collection, for /wods/<collection>/videos/<video>. */
export function collectionVideo(collectionSlug: string, videoSlug: string) {
  const c = collection(collectionSlug);
  const v = c?.videos?.find((x) => x.slug === videoSlug);
  return c && v ? { c, v } : null;
}

/** Every collection video's page path, for static params and the sitemap. */
export function collectionVideoPaths() {
  return COLLECTIONS.flatMap((c) => (c.videos ?? []).map((v) => ({ collection: c.slug, video: v.slug })));
}

/** The collection's workouts: featured first, in order, then the rest A to Z. */
export function collectionWorkouts<T extends Item>(c: Collection, all: T[]): T[] {
  const list = all.filter(c.matches);
  const rank = (slug: string) => {
    const i = c.featured.indexOf(slug);
    return i < 0 ? Infinity : i;
  };
  return list.sort((a, b) => rank(a.slug) - rank(b.slug) || a.name.localeCompare(b.name));
}

/** The collection a workout page's equipment name links to, if any. */
export function collectionForGear(label: string) {
  return COLLECTIONS.find((c) => c.gear?.includes(label));
}

export function fill(text: string, n: number) {
  return text.replaceAll("{n}", String(n));
}
