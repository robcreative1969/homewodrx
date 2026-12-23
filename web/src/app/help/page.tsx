import type { Metadata } from "next";
import Link from "next/link";
import { Fragment, type ReactNode } from "react";
import { Card } from "@/components/Card";

export const metadata: Metadata = {
  title: "Help",
  description: "How HomeWODRx works, and answers to common questions about the workouts, The Daily 20, the WOD Builder and free accounts.",
  alternates: { canonical: "https://homewodrx.com/help" },
};

// Free accounts live on the accounts branch first. Set this to false to hold back every
// account section and question (and their FAQ data) if the Help page ships before them.
const SHOW_ACCOUNTS = true;

type Area = { title: string; text: string; links: { href: string; label: string }[] };

const AREAS: Area[] = [
  {
    title: "Workouts",
    text: "Classic Benchmarks, Hero WODs and Competition WODs. Each page has the workout, how to score it, scaling, coaching cues and a video.",
    links: [{ href: "/workouts", label: "Browse workouts" }],
  },
  {
    title: "The Daily 20 and The Daily 10",
    text: "A new 20-minute workout and a short stretch routine every day.",
    links: [{ href: "/daily-wod", label: "Today's workout" }],
  },
  {
    title: "WOD Builder",
    text: "Select the gear you have, choose how long you want to train, then pick a focus, format and level. It builds a workout to match.",
    links: [{ href: "/wodbuilder", label: "Build a workout" }],
  },
  {
    title: "Workout mode and the WOD Timer",
    text: "Tap Start Timer on a workout to follow it on a big clock. A 3-2-1 countdown gets you started, and sound cues tell you when each round starts and when to rest, so you don't have to watch the screen. The WOD Timer works on its own for any workout.",
    links: [{ href: "/timer", label: "Open the WOD Timer" }],
  },
  {
    title: "Movements and machines",
    text: "How to do each movement, with common faults, easier and harder versions, and a demo video for most. Pick Machines under Equipment for movements done on gym machines, with setup and safe use.",
    links: [
      { href: "/movements", label: "Movements" },
      { href: "/movements?equipment=machines", label: "Machine movements" },
    ],
  },
  {
    title: "Stretches",
    text: "Stretches with hold times for each level, ready-made routines, and the Stretch Builder for a routine that fits your time and goals.",
    links: [
      { href: "/stretches", label: "Stretches" },
      { href: "/stretch-routines", label: "Stretch routines" },
      { href: "/stretchbuilder", label: "Stretch Builder" },
    ],
  },
  {
    title: "Blog",
    text: "Guides on strategy, scaling and training at home.",
    links: [{ href: "/blog", label: "Read the blog" }],
  },
  {
    title: "Search",
    text: "Find any workout, movement, stretch, piece of gear or blog post.",
    links: [{ href: "/search", label: "Search the site" }],
  },
];

const ACCOUNT_AREA: Area = {
  title: "Your free account",
  text: "Track your training and see your progress. Log any workout with your time or score, and see your best the next time you do it. Log runs, rides and walks too. Your history shows every day you trained and how many weeks in a row you've kept it up. Save workouts to come back to, and set your gear once so the WOD Builder starts with it.",
  links: [
    { href: "/signup", label: "Sign up" },
    { href: "/login", label: "Log in" },
  ],
};

// Answers may hold [link text](/path). The page renders real links; the FAQ data keeps the text.
type QA = { q: string; a: string };

const QUESTIONS: QA[] = [
  { q: "Is HomeWODRx free?", a: "Yes. Every workout, The Daily 20, the WOD Builder, the timers, the stretches and the Daily 20 email are free, and so is an account. An account adds logging, your history and saved workouts." },
  {
    q: "What equipment do I need?",
    a: "None to start. The WOD Builder always includes bodyweight movements, so select only the gear you have. Each workout lists its equipment at the top.",
  },
  {
    q: "How is The Daily 20 picked?",
    a: "Each day of the week has its own level, focus and format, so a week mixes easier and harder days and different kinds of work. The movements are chosen for that date. Once a week, one weekend day is a Stations workout. A new one starts at midnight US Eastern time.",
  },
  {
    q: "Is there a warm-up?",
    a: "Yes. Every Daily 20 has a 5 to 7 minute warm-up matched to that day's workout: 10 moves, 30 seconds to a minute each, no gear. It ends with an easy round of the workout's first movement. Tap Warm up first and the timer runs it, then opens the Daily 20 and waits for you to tap Start. Other workouts have one too: in the WOD Builder, the workout library or your saved workouts, tap Warm up first on the timer's Start screen.",
  },
  {
    q: "What is The Daily 10?",
    a: "A stretch routine of about 10 minutes that pairs with The Daily 20. It changes every day and each day targets a different area, so over a week you cover your whole body. Do it after The Daily 20, or on its own on a rest day.",
  },
  {
    q: "What is The December Challenge?",
    a: "Do 20 workouts in December. Any workout you log counts: the Daily 20, a named workout, a WOD Builder workout, or a run, ride or class you add in [History](/history). Two workouts on the same day count as two. Missed a day? Do that day's Daily 20 later and it counts too. Log everything by December 31. With a free account you earn badges at 10, 20 and 30 workouts. See [The December Challenge](/challenge).",
  },
  {
    q: "Can I receive an email notification for The Daily 20?",
    a: "Yes. Enter your email under Get the Daily 20 by email on the [home page](/). Each morning you get that day's workout and stretch routine in your inbox. It's free.",
  },
  { q: "How do I stop the Daily 20 email notification?", a: "Use the link at the bottom of any Daily 20 email. If you have an account, you can also choose your emails on your [account page](/me)." },
  {
    q: "What do Rx and Scaled mean?",
    a: "Rx means you did the workout as written, with the listed weights and movements. Scaled means you made it easier with lighter weights, fewer reps or a simpler movement. Each workout page has a Scaling section. The Daily 20 and WOD Builder workouts list no weights, so there you log As written or Modified instead: Modified means you used a no-gear swap, changed a movement or cut reps. More in [Rx vs. Scaled](/blog/rx-vs-scaled-choosing-weights).",
  },
  {
    q: "What do AMRAP, EMOM, For Time, Tabata and Stations mean?",
    a: "AMRAP: as many rounds as possible before time runs out. EMOM: start a new set every minute, on the minute. For Time: finish the work as fast as you can. Tabata: 20 seconds of work and 10 of rest, for 8 rounds. Stations: a set time at each station (30 seconds to 1 minute) for as many reps as you can, then the next station on the beep, with a rest between rounds. Your score is total reps. More in [WOD formats explained](/blog/wod-formats-explained).",
  },
  {
    q: "What are Hero WODs?",
    a: "Workouts named in honor of fallen service members and first responders. They're often long and hard, so scale them as you need to. See [Hero WODs](/workouts?category=hero).",
  },
  {
    q: "How does the WOD Builder work?",
    a: "Select your gear, then choose how long to train (10 to 60 minutes), one or more focus areas, a format and a level. Tap Build my workout. If you select five or more pieces of gear, each workout uses two or three of them. Tap Try a different one for another workout with the same choices, or Edit to change them. With a free account, you can name and save a workout you like, log your result, and see your best when you do it again.",
  },
  {
    q: "How does workout mode work?",
    a: "Tap Start Timer on a workout or Start The Daily 20. You get a big clock, each movement in turn and a 3-2-1 countdown. Sound cues mark each new round and rest. EMOM, Tabata and Stations workouts move to the next movement by themselves. Tap the sound button to turn them off.",
  },
  {
    q: "How does the Stretch Builder work?",
    a: "Pick the areas to stretch, the length of the routine, the stretch types and your level. Tap Build my routine, then Start follow-along to be timed through it. Tap Try a different one for another routine with the same choices, or Edit to change them.",
  },
  {
    q: "How do I find a workout or movement?",
    a: "Open [Workouts](/workouts) and browse by category, such as Hero WODs. Movements, stretches and routines each have their own library, one tap away at the top of those pages. To find something by name, tap the search icon at the top of any page.",
  },
  {
    q: "I have an injury. Should I do these workouts?",
    a: "Check with a doctor or physical therapist first, and skip or scale any movement that hurts. See the [Disclaimer](/disclaimer).",
  },
  {
    q: "How do I contact you?",
    a: "Email hello@homewodrx.com or use the [Contact page](/contact). We reply within 1–2 business days.",
  },
];

const ACCOUNT_QUESTIONS: QA[] = [
  {
    q: "What do I get with a free account?",
    a: "A way to track your training and see your progress. Log any workout with your time or score, and see your best the next time you do it. Log runs, rides and walks too. Your history shows every day you trained and how many weeks in a row you've kept it up. Save workouts to come back to, and set your gear once so the WOD Builder starts with it. [See everything a free account includes](/free-account).",
  },
  {
    q: "How do I sign up or log in?",
    a: "Tap [Sign up](/signup), choose a username and enter your email. We email you a code to finish. To [log in](/login), enter your email and type the code we send. You can add a password on your account page if you'd rather use one.",
  },
  {
    q: "How do I log a workout?",
    a: "Tap Mark as done on any workout, The Daily 20 or a WOD Builder workout, or at the end of workout mode. Your time or reps, Rx or Scaled (As written or Modified for The Daily 20), the date and a note are all optional. For EMOM, Tabata and Stations workouts you get a box for each minute, round or station, and the total adds itself up. EMOM boxes start at the target reps, so change only the ones you missed.",
  },
  {
    q: "What does a rep range like 3 to 8 mean?",
    a: "Do as many as you can in that range. The low end counts as the workout as written. If you can't reach it, the scaling line under the movement tells you what to do instead, such as jumping chin-ups for the rest of the set.",
  },
  {
    q: "Can I log a run or a class?",
    a: "Yes. On your [History](/history) page, tap Log an activity. Pick Run, Walk, Hike, Road Bike, Mountain Bike, Indoor Bike, Row, Swim or Other, and add a distance or time if you like.",
  },
  {
    q: "What does History show?",
    a: "Every workout and activity you've logged, a calendar of the days you trained and your streak. The streak counts weeks in a row with at least one logged day. Tap Edit on any entry to fix it, like a typo, a score or the date, or Delete to remove it.",
  },
  {
    q: "Where do I see my badges?",
    a: "On [Accomplishments](/accomplishments), in your account menu. Every challenge badge you earn is kept there.",
  },
  {
    q: "Who can see my results?",
    a: "Only you. Your logged workouts, history, saved workouts and gear are private to your account.",
  },
  {
    q: "How do I save a workout?",
    a: "Saving needs a [free account](/signup). Then tap Save on any workout, The Daily 20 or a WOD Builder workout. They're listed under [Your workouts](/my-workouts). You can name WOD Builder workouts when you save them, and rename them later.",
  },
  {
    q: "What do Your gear and Units do?",
    a: "On your [account page](/me), select the gear you have and the WOD Builder starts with it selected. Units shows workout weights in lb or kg, and sets miles or kilometers for the distances you log.",
  },
  {
    q: "How do I delete my account?",
    a: "On your [account page](/me), tap Delete my account and type DELETE to confirm. This removes your account and everything saved in it, and stops the Daily 20 email if you get it. It can't be undone.",
  },
];

const LINK = /\[([^\]]+)\]\(([^)]+)\)/g;

function plain(text: string) {
  return text.replace(LINK, "$1");
}

function rich(text: string): ReactNode {
  const parts: ReactNode[] = [];
  let last = 0;
  for (const m of text.matchAll(LINK)) {
    parts.push(text.slice(last, m.index));
    parts.push(
      <Link key={m.index} href={m[2]} className="font-semibold text-accent-text">
        {m[1]}
      </Link>,
    );
    last = m.index + m[0].length;
  }
  parts.push(text.slice(last));
  return parts.map((p, i) => <Fragment key={i}>{p}</Fragment>);
}

function AreaCard({ area }: { area: Area }) {
  return (
    <li className="flex flex-col gap-1.5 border-t border-divider py-3.5 first:border-t-0 first:pt-0 last:pb-0">
      <h3 className="m-0 text-[17px] font-bold">{area.title}</h3>
      <p className="m-0 text-[15px] text-ink-2">{area.text}</p>
      <p className="m-0 flex flex-wrap gap-x-4 gap-y-1 text-[15px]">
        {area.links.map((l) => (
          <Link key={l.href} href={l.href} className="font-semibold text-accent-text">
            {l.label} →
          </Link>
        ))}
      </p>
    </li>
  );
}

function QuestionList({ items }: { items: QA[] }) {
  return (
    <div className="flex flex-col">
      {items.map((f) => (
        <details key={f.q} className="border-t border-divider py-3">
          <summary className="cursor-pointer font-semibold">{f.q}</summary>
          <p className="m-0 mt-2 text-[15px] text-ink-2">{rich(f.a)}</p>
        </details>
      ))}
    </div>
  );
}

export default function HelpPage() {
  const areas = SHOW_ACCOUNTS ? [...AREAS, ACCOUNT_AREA] : AREAS;
  const all = SHOW_ACCOUNTS ? [...QUESTIONS, ...ACCOUNT_QUESTIONS] : QUESTIONS;
  const faqData = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: all.map((f) => ({
      "@type": "Question",
      name: f.q,
      acceptedAnswer: { "@type": "Answer", text: plain(f.a) },
    })),
  };

  return (
    <div className="mx-auto flex max-w-5xl flex-col gap-4 px-4 pt-5 pb-8 [&>*]:max-w-2xl">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqData).replace(/</g, "\\u003c") }}
      />
      <div className="flex flex-col gap-1">
        <h1 className="m-0 text-[32px] font-extrabold tracking-tight">Help</h1>
        <p className="m-0 text-ink-2">How HomeWODRx works, and answers to common questions.</p>
      </div>

      <Card title="How it works" labelledBy="how-it-works">
        <ul className="m-0 flex list-none flex-col p-0">
          {areas.map((a) => (
            <AreaCard key={a.title} area={a} />
          ))}
        </ul>
      </Card>

      <Card title="Questions" labelledBy="questions">
        <QuestionList items={QUESTIONS} />
      </Card>

      {SHOW_ACCOUNTS ? (
        <Card title="Your account" labelledBy="account-questions">
          <QuestionList items={ACCOUNT_QUESTIONS} />
        </Card>
      ) : null}

      <p className="m-0 text-[15px] text-ink-2">
        Still stuck? <Link href="/contact" className="font-semibold text-accent-text">Contact us</Link>.
      </p>
    </div>
  );
}
