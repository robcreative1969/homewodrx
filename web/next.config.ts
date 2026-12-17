import type { NextConfig } from "next";

// Addresses from the old site that have no page of their own here. Permanent (308), so
// search engines move their ranking to the new address. The old account pages go to
// their new homes (free accounts, Phase 4).
const RETIRED: { source: string; destination: string }[] = [
  { source: "/profile", destination: "/me" },
  { source: "/settings", destination: "/me" },
  { source: "/myworkouts", destination: "/my-workouts" },
  { source: "/planner", destination: "/wodbuilder" },
  { source: "/u/:handle", destination: "/" },
  { source: "/leaderboard", destination: "/" },
  // Leg curl split into seated, lying and standing machines (Dec 14); seated is the most common.
  { source: "/machines/leg-curl-machine", destination: "/machines/seated-leg-curl-machine" },
  { source: "/companion-onboarding", destination: "/" },
  { source: "/admin.html", destination: "/admin" },
  { source: "/generator", destination: "/wodbuilder" },
  // The April version of the Stretch Builder.
  { source: "/stretch", destination: "/stretchbuilder" },
  // Older movement addresses the old site already forwarded.
  { source: "/movements/deadlift", destination: "/movements/deadlifts" },
  { source: "/movements/power-clean", destination: "/movements/power-cleans" },
  { source: "/movements/thruster", destination: "/movements/thrusters" },
  { source: "/movements/db-lateral-raise", destination: "/movements/db-lateral-raises" },
  { source: "/movements/db-dumbbell-thrusters", destination: "/movements/db-thrusters" },
  { source: "/movements/dumbbell-thruster", destination: "/movements/db-thrusters" },
  // Duplicates of DB movements, removed Dec 8 2026 (Rob): the DB page is the one to keep.
  { source: "/movements/dumbbell-goblet-squat", destination: "/movements/db-goblet-squat" },
  { source: "/movements/dumbbell-push-press", destination: "/movements/db-push-press" },
  { source: "/movements/dumbbell-romanian-deadlift", destination: "/movements/db-romanian-deadlift" },
  // Q9: brand names became the general name at the switch (2026-11-21).
  { source: "/movements/assault-bike", destination: "/movements/air-bike" },
  { source: "/movements/assault-bike-calories", destination: "/movements/air-bike-calories" },
  { source: "/movements/assault-bike-intervals", destination: "/movements/air-bike-intervals" },
  // Workouts removed 2026-11-22: not real benchmarks (audit against CrossFit's official list).
  { source: "/workouts/annie-vs-ghost", destination: "/workouts/annie" },
  { source: "/workouts/swim-fran", destination: "/workouts/fran" },
  { source: "/workouts/running-with-cindy", destination: "/workouts/cindy" },
  { source: "/workouts/double-diane", destination: "/workouts/diane" },
  { source: "/workouts/chelsea-challenge", destination: "/workouts/chelsea" },
  { source: "/workouts/spealler", destination: "/workouts/nate" },
  { source: "/workouts/dietz", destination: "/workouts/danny" },
  { source: "/workouts/hartman", destination: "/workouts/hortman" },
  { source: "/workouts/winchester", destination: "/workouts?category=hero" },
  { source: "/workouts/lt-brad-clark", destination: "/workouts?category=hero" },
  // Old-site workout with no page on the new site (Search Console, Dec 2 2026).
  { source: "/workouts/phil", destination: "/workouts" },
];

// The old site's page files (workout.html?slug=fran, movement.html?slug=…), which some
// old links and emails still use.
const OLD_FILES: { source: string; base: string }[] = [
  { source: "/workout", base: "/workouts" },
  { source: "/movement", base: "/movements" },
  { source: "/machine", base: "/machines" },
  { source: "/stretch-movement", base: "/stretches" },
  { source: "/stretch-routine", base: "/stretch-routines" },
];

const nextConfig: NextConfig = {
  images: {
    // YouTube thumbnails are fetched by Vercel and served from our own domain, so a
    // visitor's browser contacts YouTube only after they press play.
    remotePatterns: [{ protocol: "https", hostname: "i.ytimg.com", pathname: "/vi/**" }],
  },
  async redirects() {
    return [
      ...RETIRED.map((r) => ({ ...r, permanent: true })),
      // No separate machine list: machines are part of the movement library (Rob, Dec 17 2026).
      // Each machine's own page stays. Temporary (307) until this has settled.
      { source: "/machines", destination: "/movements?equipment=machines", permanent: false },
      ...OLD_FILES.flatMap(({ source, base }) => [
        { source: `${source}.html`, has: [{ type: "query" as const, key: "slug", value: "(?<slug>.+)" }], destination: `${base}/:slug`, permanent: true },
        { source, has: [{ type: "query" as const, key: "slug", value: "(?<slug>.+)" }], destination: `${base}/:slug`, permanent: true },
      ]),
      // The old site's redirect helper: /api/slug-redirect?slug=open_19_2&base=workouts.
      {
        source: "/api/slug-redirect",
        has: [
          { type: "query" as const, key: "slug", value: "(?<slug>.+)" },
          { type: "query" as const, key: "base", value: "(?<base>workouts|movements|machines|stretches|stretch-routines)" },
        ],
        destination: "/:base/:slug",
        permanent: true,
      },
      // Any other old ".html" address: drop the extension (index.html → /).
      { source: "/index.html", destination: "/", permanent: true },
      { source: "/:path((?!admin).*)\\.html", destination: "/:path", permanent: true },
    ];
  },
};

export default nextConfig;
