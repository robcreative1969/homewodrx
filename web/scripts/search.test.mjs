// Checks how the site search recovers from a misspelling. Run: npm run test:search
import assert from "node:assert/strict";
import { test } from "node:test";

const { editDistance, normalize, suggestSpelling } = await import("../src/lib/siteSearch.ts");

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
