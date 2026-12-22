// Checks how the site search recovers from a misspelling. Run: npm run test:search
import assert from "node:assert/strict";
import { test } from "node:test";

const { editDistance, matchesSearch, nameScore, normalize, searchScore, stretchText, suggestSpelling, workoutText } = await import("../src/lib/siteSearch.ts");

const TITLES = [
  "Buriak", "Cindy", "Murph", "Fran", "Barraza", "Pull-Ups", "Push-Ups", "Kettlebell Swings", "Thrusters", "Burpees",
  "Deadlifts", "Romanian Deadlift", "Air Squats", "Double-Unders", "Dead Bug", "Lift Off", "Hip Flexor Stretch", "Muscle-Ups",
];
const fix = (q) => suggestSpelling(q, TITLES);

test("a misspelled name finds the real one", () => {
  for (const [typed, want] of [
    ["bariak", "buriak"], ["Cyndi", "cindy"], ["cindi", "cindy"], ["murf", "murph"], ["murhp", "murph"], ["kettelbell", "kettlebell"],
    ["thurster", "thruster"], ["burpie", "burpee"], ["sqauts", "squats"], ["romainian deadlift", "romanian deadlift"],
  ]) assert.equal(fix(typed), want, typed);
});

test("words run together or split apart", () => {
  assert.equal(normalize("Pullups"), normalize("Pull-Ups"));
  assert.equal(normalize("pushup"), "push up");
  assert.equal(normalize("setups"), "setups");
  assert.equal(fix("doubleunders"), "double unders");
  assert.equal(fix("dead lift"), "deadlift");
  assert.equal(fix("muscelups"), "muscle ups");
});

test("no guess when the words are right, too short, numbers, or nothing like the site", () => {
  for (const q of ["", "buriak", "kb", "frn", "2026", "pizza", "xylophone", "!!!"]) assert.equal(fix(q), null, q);
});

test("edit distance counts a swap as one", () => {
  assert.equal(editDistance("sqaut", "squat", 2), 1);
  assert.equal(editDistance("abc", "abcdef", 2), 3);
});

const finds = (typed, text) => matchesSearch(normalize(text), normalize(typed));

test("row finds rows, rowing and the rower; rowing finds the same, rower only the machine", () => {
  for (const t of ["Barbell Row", "KB Rows", "Rowing", "Rower"]) assert.ok(finds("row", t), t);
  for (const t of ["Rowing", "Concept2 Rower", "RowErg"]) assert.ok(finds("rowing", t) && finds("rower", t), t);
  for (const t of ["Greens Powder for growing athletes", "Runners Cooldown narrowing", "Throwing"]) assert.ok(!finds("rowing", t), t);
  assert.ok(finds("rowing", "Barbell Row") && !finds("rower", "Barbell Row"));
  assert.ok(nameScore("Rowing", "rowing") > nameScore("Barbell Row", "rowing"));
  for (const t of ["Wall ball throw", "Narrow grip", "Grow"]) assert.ok(!finds("row", t), t);
  assert.equal(nameScore("Rowing", "row"), 3);
});

test("rowing puts workouts on the rower ahead of other rows", () => {
  const score = (name) => searchScore("X", workoutText({ name: "X", movements: [{ name }] }), "rowing");
  for (const rower of ["Row", "Row (Calories)", "Row for Calories", "1000m Row"]) {
    for (const other of ["KB Rows", "TRX Rows", "Dumbbell Bent-Over Rows"]) assert.ok(score(rower) > score(other), `${rower} / ${other}`);
  }
});

test("stretches by body part, in everyday words", () => {
  const t = (name, focus, muscles) => stretchText({ name, kind: "Static", focus, muscles });
  const has = (q, text) => assert.ok(matchesSearch(text, q), `${q} / ${text}`);
  has("calf", t("Ankle Rocks", ["Calves"], ["calves"]));
  has("butt", t("Figure-4 Stretch", ["Hips"], ["glutes"]));
  has("lower back", t("Child's Pose", ["Back"], ["lower-back", "lats"]));
  has("groin", t("Adductor Rock-Back", ["Hips"], ["glutes"]));
  for (const q of ["foot", "feet", "toes", "arch", "plantar fascia"]) has(q, t("Kneeling Toe Stretch", ["Calves"], []));
  has("foot", t("Ankle Circles", ["Calves"], ["calves"]));
  has("pigeon", t("Pigeon Pose", ["Hips"], ["glutes"]));
  assert.ok(!matchesSearch(t("Wrist Circles", ["Wrists"], ["forearms"]), "hips"));
});

test("word forms, short names and half-typed words", () => {
  for (const [q, t] of [["swings", "KB Swing"], ["running", "400m Run"], ["run", "Running"], ["lunging", "Reverse Lunges"], ["kb", "Kettlebell Swings"],
    ["kettlebell", "KB Halo"], ["hspu", "Handstand Push-Ups"], ["t2b", "Toes-to-Bar"], ["pullups", "Pull-Ups"], ["thru", "Thrusters"], ["500", "500m Row"]]) assert.ok(finds(q, t), `${q} / ${t}`);
  for (const [q, t] of [["ring", "Hamstring Curl"], ["kb", "Kickback"], ["50", "500m Row"], ["thrusters", "Hip Thrust"]]) assert.ok(!finds(q, t), `${q} / ${t}`);
});

test("other names: rdl, tgu, assault bike", () => {
  for (const [q, t] of [["rdl", "DB Romanian Deadlift"], ["RDLs", "Romanian Deadlift"], ["tgu", "KB Turkish Get-Up"], ["assault bike", "Air Bike Intervals"], ["assault bike", "Echo / Assault Bike"]]) assert.ok(finds(q, t), `${q} / ${t}`);
  assert.ok(!finds("rdl", "Deadlift") && !finds("assault bike", "Air Squats"));
  assert.equal(nameScore("Romanian Deadlift", "rdl"), 3);
});

test("workouts by length, kind and format", () => {
  const w = (o) => workoutText({ name: "X", movements: [], ...o });
  const has = (q, o) => matchesSearch(w(o), normalize(q));
  for (const q of ["10 minute", "10 minutes", "10 min", "10-minute workout"]) assert.ok(has(q, { duration_estimate: "10 min" }), q);
  assert.ok(has("20 minute", { duration_estimate: "15–25 min" }) && has("15 minute", { duration_estimate: "15-20 min" }));
  assert.ok(!has("10 minute", { duration_estimate: "15–25 min" }) && !has("10 minute", { duration_estimate: "1:45–3:00 hr" }));
  assert.ok(!has("20 minute", { duration_estimate: "2–8 min" }));
  assert.ok(!has("5 minute", { duration_estimate: "50 min" }) && !has("50", { duration_estimate: "50 min" }));
  assert.ok(searchScore("X", w({ duration_estimate: "10 min" }), "10 minute") > searchScore("X", w({ duration_estimate: "8–12 min" }), "10 minute"));
  assert.ok(has("hero", { category: "hero" }) && has("hero wods", { category: "hero" }) && !has("hero", { category: "competition" }));
  assert.ok(has("hiit", { format: "EMOM" }) && has("hiit", { format: "AMRAP 20" }) && !has("hiit", { format: "For Time" }));
});

test("back pain finds lower back stretches, never lifts", () => {
  const t = (muscles) => stretchText({ name: "X", kind: "Static", focus: ["Back"], muscles });
  for (const q of ["back pain", "lower back pain", "sore back"]) assert.ok(matchesSearch(t(["lower-back"]), q), q);
  assert.ok(!matchesSearch(t(["lats"]), "back pain") && !finds("back pain", "Deadlift lower back"));
  assert.ok(!matchesSearch(stretchText({ name: "Knee to Chest", focus: [], muscles: ["lower-back"] }), "knee pain"));
});

test("warmup and cooldown as one word; real words aren't corrected", () => {
  assert.ok(finds("warmup", "Pre-Run Warm-Up") && finds("cooldown", "Runner's Cool Down"));
  assert.equal(suggestSpelling("pilates", ["Plates"]), null);
  assert.equal(suggestSpelling("ruck", ["Front Rack"]), null);
});
