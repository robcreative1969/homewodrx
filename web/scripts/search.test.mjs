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
