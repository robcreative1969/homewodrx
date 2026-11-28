// Tests for src/lib/weights.ts (lb → kg for people who choose kg).
// Run: npm run test:weights   (Node 22.6+ reads the .ts file directly)
import assert from "node:assert/strict";
import { test } from "node:test";
import { kgFor, showWeight, toKg } from "../src/lib/weights.ts";

const cases = (rows) => rows.forEach(([text, hint, want]) => assert.equal(toKg(text, hint), want, `${text} [${hint ?? ""}]`));

test("CrossFit's barbell table", () => {
  const table = { 45: 20, 55: 25, 65: 29, 75: 34, 85: 38, 95: 43, 115: 52, 125: 56, 135: 61, 155: 70, 185: 83, 205: 93, 225: 102, 275: 125, 315: 143, 405: 184 };
  for (const [lb, kg] of Object.entries(table)) assert.equal(kgFor(Number(lb), "barbell"), kg, `${lb} lb`);
  assert.equal(kgFor(90, "barbell"), 41); // not in the table: nearest kg
  assert.equal(kgFor(455, "barbell"), 206);
});

test("dumbbells, kettlebells, balls and plates", () => {
  assert.deepEqual([10, 15, 20, 25, 35, 50].map((lb) => kgFor(lb, "dumbbell")), [5, 7.5, 10, 12.5, 15, 22.5]);
  assert.deepEqual([18, 26, 35, 44, 53, 70, 72, 88, 106].map((lb) => kgFor(lb, "kettlebell")), [8, 12, 16, 20, 24, 32, 32, 40, 48]);
  assert.deepEqual([10, 14, 20, 30].map((lb) => kgFor(lb, "ball")), [4, 6, 9, 14]);
  assert.deepEqual([10, 25, 45].map((lb) => kgFor(lb, "plate")), [5, 10, 20]);
});

test("Rx loads as written in the library", () => {
  cases([
    ["95 lb", "Thrusters", "43 kg"],
    ["53 lb", "Kettlebell Swings", "24 kg"],
    ["35 lb", "Kettlebell Swings", "16 kg"],
    ["35 lb", "Dumbbell Snatches", "15 kg"],
    ["50 lb", "Dumbbell Snatches", "22.5 kg"],
    ["20 lb", "Medicine Ball Run", "9 kg"],
    ["95 / 115 / 135 lb", "Thrusters", "43 / 52 / 61 kg"],
    ["135 / 185 / 225 / 275 / 315 / 365 lb", "Deadlifts", "61 / 83 / 102 / 125 / 143 / 165 kg"],
    ["1.5 pood (53 lb)", "Kettlebell Swings", "1.5 pood (24 kg)"],
    ["2 pood (70 lb)", "KB Swings", "2 pood (32 kg)"],
    ["20 lb to 10 ft", "Wall Balls", "9 kg to 10 ft"],
    ["14 lb, 9 ft", "Wall Balls", "6 kg, 9 ft"],
    ["20 lb vest", "Run", "9 kg vest"],
    ["45 lb plate", "Overhead Walking Lunges", "20 kg plate"],
    ["25 lb plate overhead", "Plate Run", "10 kg plate overhead"],
    ["20 lb ball", "Run", "9 kg ball"],
    ["2 x 50 lb", "Dumbbell Walking Lunges", "2 x 22.5 kg"],
    ["2 × 55 lb", "Farmers Carry", "2 × 25 kg"],
    ["35 lb dumbbells", "Dumbbell Thrusters", "15 kg dumbbells"],
    ["45 lb each", "Dumbbell Squat Cleans", "20 kg each"],
    ["50 lb each / 24 inch box", "DB Box Step-Ups", "22.5 kg each / 24 inch box"],
    ["45 lb, 20 in", "Barbell Step-Ups", "20 kg, 20 in"],
    ["20 in, 50 lb backpack", "Box Step-Ups", "20 in, 23 kg backpack"],
    ["185 lb hold", "Deadlift Hold + Box Jumps", "83 kg hold"],
    ["30 lb vest or body armor (if you have one)", "Run", "14 kg vest or body armor (if you have one)"],
    ["95 lb / 65 lb", "Thrusters", "43 kg / 29 kg"],
  ]);
});

test("left as written", () => {
  cases([
    ["1.5x bodyweight", "Deadlifts", "1.5x bodyweight"],
    ["¾ body weight", "Back Squats", "¾ body weight"],
    ["1x BW", "Deadlifts", "1x BW"],
    ["24 in", "Box Jumps", "24 in"],
    ['24"', "Box Jumps", '24"'],
    ["24 inch box", "Burpee Box Jump-Overs", "24 inch box"],
    ["15 ft", "Rope Climbs", "15 ft"],
    ["Weight vest", "Rope Climbs", "Weight vest"],
    ["Heavy", "Sandbag Carry", "Heavy"],
    ["Athlete's choice", "Clean & Jerks", "Athlete's choice"],
    // Gear not named and the kg differs between dumbbell, kettlebell and barbell.
    ["40 lb", "Turkish Get-Ups", "40 lb"],
    ["2 × 40 lb", "Farmers Carry", "2 × 40 lb"],
    ["20 lb", "Weighted Pull-Ups", "20 lb"],
  ]);
});

test("loads in sentences", () => {
  cases([
    ["Lower the barbell to 95 lb / 65 lb and the kettlebell to 53 lb / 35 lb.", undefined, "Lower the barbell to 43 kg / 29 kg and the kettlebell to 24 kg / 16 kg."],
    ["15 kettlebell swings (53 lb / 35 lb) and 20 box jumps", undefined, "15 kettlebell swings (24 kg / 16 kg) and 20 box jumps"],
    ["10 dumbbell hang split snatches (40 lb / 30 lb dumbbell)", undefined, "10 dumbbell hang split snatches (17.5 kg / 12.5 kg dumbbell)"],
    ["Scale wall ball weight to 14/10 lb.", undefined, "Scale wall ball weight to 6/4 kg."],
    ["Lower the overhead squat to 75 lb / 55 lb and the dumbbell to 35 lb / 20 lb.", undefined, "Lower the overhead squat to 34 kg / 25 kg and the dumbbell to 15 kg / 10 kg."],
    ["Reduce thruster weight to 65-75 lb men / 45-55 lb women.", undefined, "Reduce thruster weight to 29-34 kg men / 20-25 kg women."],
    ["Bell uses one barbell, 185 lb for men and 125 lb for women.", undefined, "Bell uses one barbell, 83 kg for men and 56 kg for women."],
    ["Wearing a weight vest (20 lb / 14 lb vest)", undefined, "Wearing a weight vest (9 kg / 6 kg vest)"],
    ["The 45-lb plate", undefined, "The 20-kg plate"],
    ["At 95/65 pounds, the weight is light.", undefined, "At 43/29 kg, the weight is light."],
    // The text already gives kg.
    ["Rx is 95 lb (43 kg) for men and 65 lb (29 kg) for women.", undefined, "Rx is 43 kg for men and 29 kg for women."],
  ]);
});

test("sentences that stay in lb", () => {
  cases([
    // A list where only the last number has a unit.
    ["Men: 135, 185, 225, 275 and 315 lb.", undefined, "Men: 135, 185, 225, 275 and 315 lb."],
    // A range that would land on one kg figure.
    ["Scale dumbbell weight to 25-30 lb men / 15-20 lb women.", undefined, "Scale dumbbell weight to 25-30 lb men / 15-20 lb women."],
    // One load in the sentence isn't clear, so none change (no mixed lb and kg).
    ["Lower the deadlift to 185 lb / 135 lb and the farmers carry to 40 lb.", undefined, "Lower the deadlift to 185 lb / 135 lb and the farmers carry to 40 lb."],
    // A light load named only by a barbell lift: an empty bar is 35 or 45 lb.
    ["A perfect split clean at 30 lb beats a sloppy one.", undefined, "A perfect split clean at 30 lb beats a sloppy one."],
    // No lb at all.
    ["21-15-9 reps for time", undefined, "21-15-9 reps for time"],
  ]);
});

test("one sentence converts while the next stays", () => {
  assert.equal(
    toKg("Thrusters at 95 lb. Men: 135, 185 and 225 lb."),
    "Thrusters at 43 kg. Men: 135, 185 and 225 lb.",
  );
});

test("lb users and signed-out visitors see the text unchanged", () => {
  assert.equal(showWeight("95 lb / 65 lb", "lb", "Thrusters"), "95 lb / 65 lb");
  assert.equal(showWeight("95 lb / 65 lb", "kg", "Thrusters"), "43 kg / 29 kg");
});
