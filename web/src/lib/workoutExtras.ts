import type { Faq } from "@/lib/workouts";

// Extra sections for the most-searched benchmark workouts (Dec 2026 search push).
// Kept short on purpose: one line per swap, at most three pacing lines.
//  - swaps: what to use when a piece of gear isn't there today (home, hotel, busy box).
//  - pacing: how to split the reps for a finish-time goal. Goals match the Score section.
//  - cues / faqs: when given, replace the database ones, so pacing isn't said twice and
//    FAQs answer real searches instead of repeating the Score or Scaling sections.

export type Swap = { from: string; to: string; slug?: string; note?: string };
export type PaceLine = { goal: string; plan: string };
export type WorkoutExtras = {
  swapsIntro?: string;
  swaps?: Swap[];
  pacing?: PaceLine[];
  cues?: string[];
  faqs?: Faq[];
};

export const WORKOUT_EXTRAS: Record<string, WorkoutExtras> = {
  // Most people don't own two kettlebells of the same weight (Rob, Dec 9 2026).
  "double-kb-complex": {
    swapsIntro: "No matching pair of kettlebells? Two dumbbells work the same way. Same reps, same rule: don't put them down mid-round.",
    swaps: [
      { from: "KB Clean", to: "DB Clean", slug: "db-clean", note: "two dumbbells" },
      { from: "KB Overhead Press", to: "DB Shoulder Press", slug: "db-shoulder-press", note: "two dumbbells" },
      { from: "KB Double Front Squat", to: "DB Front Squat", slug: "dumbbell-front-squat", note: "two dumbbells on the shoulders" },
      { from: "Two kettlebells", to: "One kettlebell", note: "switch hands each round" },
    ],
    pacing: [
      { goal: "20+ rounds", plan: "One round a minute. Steady, crisp reps, a few breaths between rounds." },
      { goal: "12 to 16 rounds", plan: "A round every 75 to 90 seconds. Rest with the bells on the floor, not in the rack." },
    ],
  },
  fran: {
    swapsIntro: "No barbell or pull-up bar today? Keep the 21‑15‑9 and swap the gear.",
    swaps: [
      { from: "Thrusters", to: "Dumbbell Thrusters", slug: "db-thrusters", note: "2 × 35 lb / 2 × 25 lb" },
      { from: "Thrusters", to: "Kettlebell Thrusters", slug: "kb-thruster", note: "one or two bells" },
      { from: "Pull-Ups", to: "Inverted Rows", slug: "inverted-rows", note: "rings, a TRX or a bar in a rack" },
      { from: "Pull-Ups", to: "Table Rows", slug: "table-rows", note: "no bar at all" },
    ],
    pacing: [
      { goal: "Under 3:00", plan: "Thrusters unbroken. Pull-ups unbroken or one quick break each round." },
      { goal: "Under 5:00", plan: "Thrusters 11-10, 8-7, 5-4. Pull-ups 11-10, 8-7, 9 unbroken." },
      { goal: "Under 8:00", plan: "Thrusters 7-7-7, 5-5-5, 5-4. Pull-ups in sets of 3 to 5 with short rests." },
    ],
    cues: [
      "Cycle the bar straight from the bottom of the front squat into the press. No pause at the top.",
      "Breathe out hard as the bar locks out overhead.",
      "Butterfly or kipping pull-ups are fastest. If you only have strict pull-ups, cut the reps.",
      "Walk straight from the bar to the pull-up bar. The transitions are where Fran gets slow.",
    ],
    faqs: [
      { question: "What is the Fran workout?", answer: "21-15-9 reps of thrusters (95 lb / 65 lb) and pull-ups, for time. It's one of the best-known CrossFit benchmarks." },
      { question: "What is a good Fran time?", answer: "Under 8 minutes is solid, under 5 is strong and under 3 is elite. The pacing plan above shows how to split the reps for each." },
      { question: "Can I do Fran without a barbell?", answer: "Yes. Use dumbbell or kettlebell thrusters. See Gear swaps above." },
      { question: "Can I do Fran without a pull-up bar?", answer: "Yes. Ring rows or table rows work the same pulling muscles. See Gear swaps above." },
    ],
  },
  murph: {
    swapsIntro: "No vest, bar or road today? These keep the volume the same.",
    swaps: [
      { from: "1 Mile Run", to: "2,000 m Row", slug: "rowing", note: "each mile" },
      { from: "Pull-Ups", to: "Inverted Rows", slug: "inverted-rows", note: "rings, a TRX or a bar in a rack" },
      { from: "Pull-Ups", to: "Banded Rows", slug: "banded-rows", note: "no bar: anchor a band in a door" },
    ],
    pacing: [
      { goal: "Under 35:00", plan: "Miles at 7 to 8 minutes. 20 rounds of 5 pull-ups, 10 push-ups, 15 squats, about a minute each." },
      { goal: "Under 45:00", plan: "Miles at 8:30 to 9:30. 20 rounds of 5-10-15 at about 1:20 each." },
      { goal: "Under 60:00", plan: "Miles at 10 to 11 minutes. 20 rounds of 5-10-15 at about 2 minutes each, or 10 rounds of 10-20-30 broken up." },
    ],
    cues: [
      "Push-ups: chest to the floor and arms locked at the top, with your body in one straight line.",
      "Air squats: hips below the knees, then stand all the way up.",
      "Pull-ups: chin over the bar on every rep. Switch grips to save your hands.",
      "Start the first mile slower than feels right. The second one is where Murph is won or lost.",
      "Drink water before you start, and only wear the vest if you've trained in it.",
    ],
    faqs: [
      { question: "What is the Murph workout?", answer: "A 1-mile run, 100 pull-ups, 200 push-ups, 300 air squats and another 1-mile run, wearing a 20 lb / 14 lb vest if you have one. It honors Navy Lieutenant Michael Murphy." },
      { question: "How long does Murph take?", answer: "Most people finish in 40 to 60 minutes. Under 35 is elite. The pacing plan above shows the splits for each." },
      { question: "Do you have to wear a vest for Murph?", answer: "No. The vest is for those who have one and have trained in it. Murph without a vest is still a hard day." },
      { question: "Can I do Murph without a pull-up bar?", answer: "Yes. Use inverted rows or banded rows. See Gear swaps above." },
      { question: "When is Murph done?", answer: "Many gyms do it together on Memorial Day each year, but you can do it any day." },
    ],
  },
  cindy: {
    swapsIntro: "No pull-up bar? Keep the push-ups and squats as they are and swap the pull.",
    swaps: [
      { from: "Pull-Ups", to: "Inverted Rows", slug: "inverted-rows", note: "rings, a TRX or a bar in a rack" },
      { from: "Pull-Ups", to: "Table Rows", slug: "table-rows", note: "under a sturdy table" },
      { from: "Pull-Ups", to: "Banded Rows", slug: "banded-rows", note: "anchor a band in a door" },
    ],
    pacing: [
      { goal: "20+ rounds", plan: "A round every minute. Pull-ups and squats unbroken, push-ups unbroken or 6-4." },
      { goal: "15 rounds", plan: "About 1:20 a round. Split the push-ups into two sets from round one." },
      { goal: "10 rounds", plan: "About 2 minutes a round. Pull-ups in sets of 2 or 3, push-ups in sets of 3 to 5." },
    ],
    cues: [
      "Push-ups: chest to the floor and arms locked at the top.",
      "Air squats: hips below the knees on every rep.",
      "Move straight from one exercise to the next. Rest is where rounds disappear.",
      "Push-ups fade first. Break them early, before you have to.",
    ],
    faqs: [
      { question: "What is the Cindy workout?", answer: "As many rounds as possible in 20 minutes of 5 pull-ups, 10 push-ups and 15 air squats. It needs only a pull-up bar." },
      { question: "What is a good Cindy score?", answer: "20 rounds or more is very strong. The pacing plan above shows how fast each round needs to be." },
      { question: "How do you score Cindy?", answer: "Count full rounds, then add any extra reps. 14 rounds plus 5 pull-ups and 4 push-ups is 14 + 9." },
      { question: "Can I do Cindy without a pull-up bar?", answer: "Yes. Use inverted rows, table rows or banded rows. See Gear swaps above." },
    ],
  },
  grace: {
    swapsIntro: "No barbell today? One dumbbell, kettlebell or sandbag still gives you 30 reps of power.",
    swaps: [
      { from: "Clean and Jerks", to: "Dumbbell Hang Clean and Jerks", slug: "dumbbell-hang-clean-and-jerk", note: "one 50 lb / 35 lb dumbbell, switch arms each rep" },
      { from: "Clean and Jerks", to: "Kettlebell Clean and Press", slug: "kb-clean-press", note: "one bell, switch arms each rep" },
      { from: "Clean and Jerks", to: "Sandbag Clean to Press", slug: "sandbag-clean-to-press", note: "a 60–80 lb sandbag" },
    ],
    pacing: [
      { goal: "Under 4:00", plan: "Quick singles, a rep about every 8 seconds. Touch and go only if your back stays flat." },
      { goal: "Under 6:00", plan: "Steady singles, a rep about every 12 seconds. Stand up, breathe, go." },
      { goal: "Over 6:00", plan: "Sets of 3 singles, then a short rest. Aim for a rep every 15 seconds." },
    ],
    cues: [
      "Pull from the floor with a flat back and the bar close to your legs.",
      "Catch the clean with your elbows high, so the bar sits on your shoulders, not your hands.",
      "Dip and drive with your legs on the jerk. Your arms only finish it.",
      "Lock out overhead and show control before you drop the bar.",
    ],
    faqs: [
      { question: "What is the Grace workout?", answer: "30 clean and jerks for time at 135 lb / 95 lb. Any style of clean and any jerk counts." },
      { question: "What is a good Grace time?", answer: "Under 6 minutes is strong and under 4 is elite. See the pacing plan above." },
      { question: "Can I do Grace with dumbbells?", answer: "Yes. Do 30 dumbbell clean and jerks, switching arms each rep. See Gear swaps above." },
    ],
  },
  helen: {
    swapsIntro: "No kettlebell, bar or running route today? These keep each round the same length.",
    swaps: [
      { from: "400 m Run", to: "500 m Row", slug: "500m-row", note: "each round" },
      { from: "Kettlebell Swings", to: "Dumbbell Swings", note: "hold one dumbbell by the end" },
      { from: "Pull-Ups", to: "Inverted Rows", slug: "inverted-rows", note: "rings, a TRX or a bar in a rack" },
      { from: "Pull-Ups", to: "Banded Rows", slug: "banded-rows", note: "no bar: anchor a band in a door" },
    ],
    pacing: [
      { goal: "Under 10:00", plan: "Runs about 1:30. Swings and pull-ups unbroken, around 3:20 a round." },
      { goal: "Under 15:00", plan: "Runs about 2:00. Swings 11-10, pull-ups 6-6, around 5 minutes a round." },
      { goal: "Under 20:00", plan: "Easy runs about 2:30. Swings 7-7-7, pull-ups 4-4-4." },
    ],
    cues: [
      "Snap your hips to float the bell. Your arms just guide it.",
      "Rx swings go overhead (American style). Stop at eye level (Russian style) to make them easier.",
      "Use the first 100 m of each run to shake out your grip.",
      "Pull-ups: chin over the bar on every rep.",
    ],
    faqs: [
      { question: "What is the Helen workout?", answer: "3 rounds for time of a 400 m run, 21 kettlebell swings (53 lb / 35 lb) and 12 pull-ups." },
      { question: "What is a good Helen time?", answer: "Under 15 minutes is strong. The pacing plan above breaks each round down." },
      { question: "Can I row instead of run for Helen?", answer: "Yes. Row 500 m for each 400 m run. See Gear swaps above." },
      { question: "Are the swings in Helen Russian or American?", answer: "Rx is American, with the bell overhead. Russian swings to eye level are a fine way to scale." },
    ],
  },
  diane: {
    swapsIntro: "No barbell, or not upside down yet? These keep the hinge and the push.",
    swaps: [
      { from: "Deadlifts", to: "Dumbbell Deadlifts", slug: "db-deadlift", note: "two heavy dumbbells" },
      { from: "Deadlifts", to: "Kettlebell Deadlifts", slug: "kb-deadlift", note: "one or two heavy bells" },
      { from: "Handstand Push-Ups", to: "Elevated Pike Push-Ups", slug: "elevated-pike-push-ups", note: "feet on a box or bench" },
      { from: "Handstand Push-Ups", to: "Pike Push-Ups", slug: "pike-push-ups", note: "feet on the floor" },
    ],
    pacing: [
      { goal: "Under 5:00", plan: "Deadlifts unbroken or 11-10. Handstand push-ups in big sets with quick rests." },
      { goal: "Under 8:00", plan: "Deadlifts 7-7-7, 5-5-5, 5-4. Handstand push-ups in sets of 3 to 5." },
      { goal: "Under 12:00", plan: "Deadlifts in sets of 5. Handstand push-ups in sets of 2 or 3, or the pike version." },
    ],
    cues: [
      "Deadlifts: flat back, bar close to your legs, stand all the way up.",
      "Only touch and go if your back stays flat. Otherwise reset each rep.",
      "Handstand push-ups: hands just wider than your shoulders, head to the mat, arms locked at the top.",
      "Shake out your hands and breathe before you kick up. Failed reps cost the most time.",
    ],
    faqs: [
      { question: "What is the Diane workout?", answer: "21-15-9 reps of deadlifts (225 lb / 155 lb) and handstand push-ups, for time." },
      { question: "What is a good Diane time?", answer: "Under 8 minutes is strong and under 5 is elite. See the pacing plan above." },
      { question: "Can I do Diane without handstand push-ups?", answer: "Yes. Use elevated pike push-ups or pike push-ups. See Gear swaps above." },
      { question: "Can I do Diane with dumbbells?", answer: "Yes. Use two heavy dumbbells or kettlebells for the deadlifts." },
    ],
  },
  karen: {
    swapsIntro: "No wall ball or no wall? These keep the squat and the push overhead.",
    swaps: [
      { from: "Wall Balls", to: "Dumbbell Thrusters", slug: "db-thrusters", note: "one dumbbell at your chest, 20 lb / 14 lb" },
      { from: "Wall Balls", to: "Kettlebell Thrusters", slug: "kb-thruster", note: "one bell, held at your chest" },
      { from: "Wall Balls", to: "Sandbag Thrusters", slug: "sandbag-thruster", note: "a 20–40 lb sandbag" },
    ],
    pacing: [
      { goal: "Under 7:00", plan: "Sets of 25 to 30, resting 5 to 10 seconds." },
      { goal: "Under 10:00", plan: "Sets of 15 with about 10 seconds of rest. That's 10 sets." },
      { goal: "Under 15:00", plan: "Sets of 10. Keep every rest shorter than the set." },
    ],
    cues: [
      "Catch the ball and sink straight into the squat in one move.",
      "Hips below the knees on every rep.",
      "Drive up with your legs and let your arms finish the throw.",
      "Stand an arm's length from the wall so the ball comes back to you.",
    ],
    faqs: [
      { question: "What is the Karen workout?", answer: "150 wall balls for time: a 20 lb ball to a 10 ft target, or 14 lb to 9 ft." },
      { question: "What is a good Karen time?", answer: "Under 10 minutes is strong. See the pacing plan above." },
      { question: "Can I do Karen without a wall ball?", answer: "Yes. Do 150 thrusters with one dumbbell, kettlebell or sandbag held at your chest. See Gear swaps above." },
    ],
  },
  annie: {
    swapsIntro: "No double-unders yet, or no rope? Keep the sit-ups and swap the jumps.",
    swaps: [
      { from: "Double-Unders", to: "Single-Unders", slug: "single-unders", note: "2 for each double-under" },
      { from: "Double-Unders", to: "Jumping Jacks", slug: "jumping-jacks", note: "no rope: same number of reps" },
    ],
    pacing: [
      { goal: "Under 8:00", plan: "Double-unders unbroken or one break. Sit-ups unbroken." },
      { goal: "Under 12:00", plan: "Double-unders in sets of 20 to 25. Sit-ups unbroken in the first two rounds." },
      { goal: "Under 15:00", plan: "Double-unders in sets of 10, or singles. Sit-ups in sets of 10." },
    ],
    cues: [
      "Turn the rope with your wrists, not your arms. Jump small and stay on your toes.",
      "When you trip, reset right away. Long breaks cost more than misses.",
      "Sit-ups: touch the floor behind your head and your toes in front on each rep.",
    ],
    faqs: [
      { question: "What is the Annie workout?", answer: "50-40-30-20-10 reps of double-unders and sit-ups, for time." },
      { question: "What is a good Annie time?", answer: "Under 12 minutes is solid and under 8 is very strong. See the pacing plan above." },
      { question: "Can I do Annie without double-unders?", answer: "Yes. Do 2 single-unders for each double-under. See Gear swaps above." },
    ],
  },
  jackie: {
    swapsIntro: "No rower or barbell today? These keep the workout's order and feel.",
    swaps: [
      { from: "1,000 m Row", to: "800 m Run", slug: "800m-run" },
      { from: "Thrusters", to: "Dumbbell Thrusters", slug: "db-thrusters", note: "2 × 20 lb / 2 × 15 lb" },
      { from: "Pull-Ups", to: "Inverted Rows", slug: "inverted-rows", note: "rings, a TRX or a bar in a rack" },
    ],
    pacing: [
      { goal: "Under 8:00", plan: "Row in about 3:40. Thrusters 25-25, pull-ups 15-15." },
      { goal: "Under 12:00", plan: "Row in about 4:00. Thrusters in sets of 10, pull-ups in sets of 5 or 6." },
      { goal: "Under 15:00", plan: "Easy row in about 4:30. Thrusters in sets of 10 with short rests, pull-ups in sets of 3 to 5." },
    ],
    cues: [
      "Row legs, then body, then arms. Don't sprint it: your legs need to squat next.",
      "The bar is light, so keep the thrusters moving in one smooth motion.",
      "Pull-ups: chin over the bar on every rep.",
    ],
    faqs: [
      { question: "What is the Jackie workout?", answer: "A 1,000 m row, 50 thrusters (45 lb / 35 lb) and 30 pull-ups, for time." },
      { question: "What is a good Jackie time?", answer: "Under 12 minutes is strong. See the pacing plan above." },
      { question: "Can I do Jackie without a rower?", answer: "Yes. Run 800 m instead. See Gear swaps above." },
    ],
  },
  nancy: {
    swapsIntro: "No barbell or running route today? These keep all 5 rounds.",
    swaps: [
      { from: "400 m Run", to: "500 m Row", slug: "500m-row", note: "each round" },
      { from: "Overhead Squats", to: "Dumbbell Goblet Squats", slug: "db-goblet-squat", note: "one dumbbell or kettlebell at your chest" },
    ],
    pacing: [
      { goal: "Under 15:00", plan: "Runs about 1:40. Overhead squats unbroken, around 3 minutes a round." },
      { goal: "Under 20:00", plan: "Runs about 2:00. Overhead squats 8-7, around 4 minutes a round." },
      { goal: "Under 25:00", plan: "Runs about 2:15. Overhead squats 5-5-5, around 5 minutes a round." },
    ],
    cues: [
      "Take a wide grip and push up into the bar the whole time.",
      "Keep your chest up and your armpits facing forward as you squat below parallel.",
      "Shake out your shoulders on the run. Tight shoulders make the squats harder.",
    ],
    faqs: [
      { question: "What is the Nancy workout?", answer: "5 rounds for time of a 400 m run and 15 overhead squats (95 lb / 65 lb)." },
      { question: "What is a good Nancy time?", answer: "Under 20 minutes is strong. See the pacing plan above." },
      { question: "Can I do Nancy without a barbell?", answer: "Yes. Use goblet squats with one dumbbell or kettlebell. See Gear swaps above." },
    ],
  },
  "isabel": {
    swapsIntro: "No barbell today? One dumbbell or kettlebell still gives you 30 fast snatches.",
    swaps: [
      { from: "Snatches", to: "Dumbbell Squat Snatches", slug: "dumbbell-squat-snatches", note: "one 50 lb / 35 lb dumbbell, switch arms each rep" },
      { from: "Snatches", to: "Kettlebell Snatches", slug: "kb-snatch", note: "one bell, switch arms each rep" },
    ],
    pacing: [
      { goal: "Under 3:00", plan: "A rep about every 6 seconds. Fast singles or touch-and-go sets of 5." },
      { goal: "Under 5:00", plan: "Steady singles, a rep about every 10 seconds." },
      { goal: "Over 5:00", plan: "Sets of 3 singles, then a short rest." },
    ],
    cues: [
      "Keep the bar close as it passes your hips, then drive it straight up.",
      "Punch under the bar and lock your arms out hard overhead.",
      "Power or squat snatches both count. Use whichever is faster for you.",
    ],
    faqs: [
      { question: "What is the Isabel workout?", answer: "30 snatches for time at 135 lb / 95 lb. Power or squat snatches both count." },
      { question: "What is a good Isabel time?", answer: "Under 3 minutes is elite. See the pacing plan above." },
      { question: "Can I do Isabel with a dumbbell?", answer: "Yes. Do 30 dumbbell snatches, switching arms each rep. See Gear swaps above." },
    ],
  },
  "elizabeth": {
    swapsIntro: "No barbell or rings today? These keep the clean and the dip.",
    swaps: [
      { from: "Squat Cleans", to: "Dumbbell Squat Cleans", slug: "dumbbell-squat-cleans", note: "two dumbbells, 35 lb / 25 lb each" },
      { from: "Ring Dips", to: "Bar Dips", slug: "bar-dips", note: "parallel bars" },
      { from: "Ring Dips", to: "Bench Dips", slug: "tricep-dips", note: "no rings or bars: hands on a bench" },
    ],
    pacing: [
      { goal: "Under 8:00", plan: "Cleans 11-10, 8-7, 5-4. Dips 11-10, 8-7, 9 unbroken." },
      { goal: "Under 10:00", plan: "Cleans 7-7-7, 5-5-5, 5-4. Dips in sets of 5 to 7." },
      { goal: "Over 10:00", plan: "Cleans as steady singles. Dips in sets of 3 to 5." },
    ],
    cues: [
      "Pull from the floor with a flat back, then meet the bar low in a front squat.",
      "Elbows up fast in the catch, so the bar lands on your shoulders.",
      "Ring dips: shoulders below the elbows at the bottom, arms locked at the top, rings close to your body.",
    ],
    faqs: [
      { question: "What is the Elizabeth workout?", answer: "21-15-9 reps of squat cleans (135 lb / 95 lb) and ring dips, for time." },
      { question: "What is a good Elizabeth time?", answer: "Under 10 minutes is strong and under 8 is elite. See the pacing plan above." },
      { question: "Can I do Elizabeth without rings?", answer: "Yes. Use bar dips or bench dips. See Gear swaps above." },
    ],
  },
  "chelsea": {
    swapsIntro: "No pull-up bar? Keep the push-ups and squats as they are and swap the pull.",
    swaps: [
      { from: "Pull-Ups", to: "Inverted Rows", slug: "inverted-rows", note: "rings, a TRX or a bar in a rack" },
      { from: "Pull-Ups", to: "Table Rows", slug: "table-rows", note: "under a sturdy table" },
      { from: "Pull-Ups", to: "Banded Rows", slug: "banded-rows", note: "no bar: anchor a band in a door" },
    ],
    pacing: [
      { goal: "All 30 rounds", plan: "Finish each round in about 40 seconds, so you rest 20 every minute." },
      { goal: "25+ rounds", plan: "Go unbroken early, then split the push-ups 5-5 before they fail." },
      { goal: "If you miss a minute", plan: "Drop to 3 pull-ups, 6 push-ups and 9 squats a minute and keep going." },
    ],
    cues: [
      "Start each minute right on the clock. Don't wait for the beep to look at it.",
      "Push-ups: chest to the floor and arms locked at the top.",
      "Air squats: hips below the knees on every rep.",
    ],
    faqs: [
      { question: "What is the Chelsea workout?", answer: "Every minute for 30 minutes: 5 pull-ups, 10 push-ups and 15 air squats." },
      { question: "How do you score Chelsea?", answer: "Count the rounds you finish inside the minute. All 30 is very strong." },
      { question: "Can I do Chelsea without a pull-up bar?", answer: "Yes. Use inverted rows, table rows or banded rows. See Gear swaps above." },
    ],
  },
  "mary": {
    swapsIntro: "No pull-up bar? Keep the handstand push-ups and pistols and swap the pull.",
    swaps: [
      { from: "Pull-Ups", to: "Inverted Rows", slug: "inverted-rows", note: "rings, a TRX or a bar in a rack" },
      { from: "Pull-Ups", to: "Table Rows", slug: "table-rows", note: "under a sturdy table" },
      { from: "Pull-Ups", to: "Banded Rows", slug: "banded-rows", note: "no bar: anchor a band in a door" },
    ],
    pacing: [
      { goal: "10+ rounds", plan: "About 2 minutes a round. Handstand push-ups unbroken, pistols alternating legs, pull-ups in 2 sets." },
      { goal: "7 rounds", plan: "About 2:50 a round. Pull-ups in 3 sets of 5 from the start." },
      { goal: "5 rounds", plan: "About 4 minutes a round. Handstand push-ups in sets of 2 or 3." },
    ],
    cues: [
      "Pistols: alternate legs and sit all the way down with your heel flat.",
      "Handstand push-ups: hands just wider than your shoulders, head to the mat, arms locked at the top.",
      "Pull-ups: chin over the bar on every rep.",
    ],
    faqs: [
      { question: "What is the Mary workout?", answer: "As many rounds as possible in 20 minutes of 5 handstand push-ups, 10 pistols and 15 pull-ups." },
      { question: "What is a good Mary score?", answer: "10 rounds or more is very strong. See the pacing plan above." },
      { question: "Can I do Mary without a pull-up bar?", answer: "Yes. Use inverted rows or banded rows. See Gear swaps above." },
    ],
  },
  "barbara": {
    swapsIntro: "No pull-up bar? Keep the rest of each round and the 3-minute rests the same.",
    swaps: [
      { from: "Pull-Ups", to: "Inverted Rows", slug: "inverted-rows", note: "rings, a TRX or a bar in a rack" },
      { from: "Pull-Ups", to: "Table Rows", slug: "table-rows", note: "under a sturdy table" },
      { from: "Pull-Ups", to: "Banded Rows", slug: "banded-rows", note: "no bar: anchor a band in a door" },
    ],
    pacing: [
      { goal: "Under 25:00", plan: "About 2:40 of work a round. Big sets on everything." },
      { goal: "Under 30:00", plan: "About 3:40 of work a round. Push-ups in sets of 10, squats in sets of 25." },
      { goal: "Under 35:00", plan: "About 4:40 of work a round. Pull-ups in sets of 5, keep the squats moving." },
    ],
    cues: [
      "Use the full 3 minutes of rest. Walk, breathe and shake out your arms.",
      "Push-ups: chest to the floor and arms locked at the top.",
      "Air squats: hips below the knees, then stand all the way up.",
    ],
    faqs: [
      { question: "What is the Barbara workout?", answer: "5 rounds of 20 pull-ups, 30 push-ups, 40 sit-ups and 50 air squats, with 3 minutes of rest after each round." },
      { question: "What is a good Barbara time?", answer: "Under 25 minutes, rest included, is strong. See the pacing plan above." },
      { question: "Can I do Barbara without a pull-up bar?", answer: "Yes. Use inverted rows or banded rows. See Gear swaps above." },
    ],
  },
  "angie": {
    swapsIntro: "No pull-up bar? Keep the push-ups, sit-ups and squats as they are.",
    swaps: [
      { from: "Pull-Ups", to: "Inverted Rows", slug: "inverted-rows", note: "rings, a TRX or a bar in a rack" },
      { from: "Pull-Ups", to: "Table Rows", slug: "table-rows", note: "under a sturdy table" },
      { from: "Pull-Ups", to: "Banded Rows", slug: "banded-rows", note: "no bar: anchor a band in a door" },
    ],
    pacing: [
      { goal: "Under 20:00", plan: "Pull-ups in sets of 10 to 15, push-ups in 20s, sit-ups in big sets, squats in 50s." },
      { goal: "Under 30:00", plan: "Pull-ups in sets of 5 to 8, push-ups in 10s, sit-ups in 20s, squats in 25s." },
      { goal: "Under 40:00", plan: "Pull-ups in sets of 3 to 5, push-ups in 5s, sit-ups in 10s, squats in 20s." },
    ],
    cues: [
      "Finish all 100 reps of one move before you start the next.",
      "Break the pull-ups early. Grip lasts longer in small sets.",
      "Push-ups: chest to the floor and arms locked at the top.",
    ],
    faqs: [
      { question: "What is the Angie workout?", answer: "100 pull-ups, then 100 push-ups, then 100 sit-ups, then 100 air squats, for time." },
      { question: "What is a good Angie time?", answer: "Under 30 minutes is strong and under 20 is elite. See the pacing plan above." },
      { question: "Can I do Angie without a pull-up bar?", answer: "Yes. Use inverted rows or banded rows. See Gear swaps above." },
    ],
  },
  "eva": {
    swapsIntro: "No rower, kettlebell or bar today? These keep all 5 rounds.",
    swaps: [
      { from: "800 m Run", to: "1,000 m Row", slug: "1000m-row", note: "each round" },
      { from: "Kettlebell Swings", to: "Dumbbell Swings", note: "hold one dumbbell by the end" },
      { from: "Pull-Ups", to: "Inverted Rows", slug: "inverted-rows", note: "rings, a TRX or a bar in a rack" },
    ],
    pacing: [
      { goal: "Under 35:00", plan: "About 7 minutes a round. Runs in 3:30, swings 15-15, pull-ups 10-10-10." },
      { goal: "Under 45:00", plan: "About 9 minutes a round. Runs in 4:00, swings in sets of 10, pull-ups in sets of 6." },
      { goal: "Under 60:00", plan: "Runs in 4:30. Swings in sets of 6 to 8, pull-ups in sets of 3 to 5." },
    ],
    cues: [
      "Snap your hips to float the bell. Your arms just guide it.",
      "Rx swings go overhead. The bell is heavy, so rest before your back rounds.",
      "Run easy enough that you can start the swings right away.",
    ],
    faqs: [
      { question: "What is the Eva workout?", answer: "5 rounds for time of an 800 m run, 30 kettlebell swings (70 lb / 53 lb) and 30 pull-ups." },
      { question: "What is a good Eva time?", answer: "Under 35 minutes is strong. See the pacing plan above." },
      { question: "Can I row instead of run for Eva?", answer: "Yes. Row 1,000 m for each 800 m run. See Gear swaps above." },
    ],
  },
  "kelly": {
    swapsIntro: "No box, wall ball or running route today? These keep all 5 rounds.",
    swaps: [
      { from: "400 m Run", to: "500 m Row", slug: "500m-row", note: "each round" },
      { from: "Box Jumps", to: "Tuck Jumps", slug: "tuck-jumps", note: "no box" },
      { from: "Wall Balls", to: "Dumbbell Thrusters", slug: "db-thrusters", note: "one dumbbell at your chest, 20 lb / 14 lb" },
    ],
    pacing: [
      { goal: "Under 30:00", plan: "About 6 minutes a round. Runs in 1:45, box jumps unbroken, wall balls 15-15." },
      { goal: "Under 38:00", plan: "About 7:30 a round. Box jumps in sets of 10, wall balls 10-10-10." },
      { goal: "Under 45:00", plan: "About 9 minutes a round. Runs in 2:15, box jumps and wall balls in sets of 10 with short rests." },
    ],
    cues: [
      "Step down from the box. It saves your legs and your Achilles.",
      "Wall balls: catch, sink straight into the squat and drive up in one move.",
      "Run easy enough to start the box jumps right away.",
    ],
    faqs: [
      { question: "What is the Kelly workout?", answer: "5 rounds for time of a 400 m run, 30 box jumps (24 in / 20 in) and 30 wall balls (20 lb / 14 lb)." },
      { question: "What is a good Kelly time?", answer: "Under 45 minutes is solid and under 30 is elite. See the pacing plan above." },
      { question: "Can I do Kelly without a box?", answer: "Yes. Use tuck jumps. See Gear swaps above." },
    ],
  },
  "linda": {
    swapsIntro: "No barbell or bench today? Dumbbells cover all three lifts.",
    swaps: [
      { from: "Deadlifts", to: "Dumbbell Deadlifts", slug: "db-deadlift", note: "two heavy dumbbells" },
      { from: "Bench Press", to: "Dumbbell Bench Press", slug: "db-bench-press" },
      { from: "Bench Press", to: "Dumbbell Floor Press", slug: "db-floor-press", note: "no bench" },
      { from: "Squat Cleans", to: "Dumbbell Squat Cleans", slug: "dumbbell-squat-cleans", note: "two dumbbells" },
    ],
    pacing: [
      { goal: "Under 15:00", plan: "Touch-and-go sets through the round of 5, then quick singles." },
      { goal: "Under 20:00", plan: "Deadlifts and bench in sets of 3 to 5, cleans as singles from the round of 7." },
      { goal: "Under 30:00", plan: "Singles on everything, resting no more than 10 seconds between reps." },
    ],
    cues: [
      "Set up all three bars before you start. Load changes cost minutes.",
      "Deadlifts: flat back, bar close, stand all the way up.",
      "Bench press: feet planted, bar to the chest, arms locked at the top. Use a spotter or safeties.",
    ],
    faqs: [
      { question: "What is the Linda workout?", answer: "10-9-8-7-6-5-4-3-2-1 reps of deadlifts (1.5 × bodyweight), bench press (bodyweight) and squat cleans (0.75 × bodyweight), for time. Women use lighter loads." },
      { question: "What is a good Linda time?", answer: "Under 20 minutes is strong. See the pacing plan above." },
      { question: "Why is Linda called the three bars of death?", answer: "Because it needs three loaded barbells, one for each lift, and 55 reps of each." },
    ],
  },
  "dt": {
    swapsIntro: "No barbell today? Two dumbbells cover all three lifts.",
    swaps: [
      { from: "Deadlifts", to: "Dumbbell Deadlifts", slug: "db-deadlift", note: "two 50 lb / 35 lb dumbbells" },
      { from: "Hang Power Cleans", to: "Dumbbell Cleans", slug: "db-clean", note: "two 50 lb / 35 lb dumbbells" },
      { from: "Push Jerks", to: "Dumbbell Push Press", slug: "db-push-press", note: "two 50 lb / 35 lb dumbbells" },
    ],
    pacing: [
      { goal: "Under 15:00", plan: "About 3 minutes a round. Every lift unbroken, or jerks 3-3." },
      { goal: "Under 20:00", plan: "About 4 minutes a round. Deadlifts 6-6, cleans 5-4, jerks 3-3." },
      { goal: "Under 25:00", plan: "About 5 minutes a round. Deadlifts 4-4-4, cleans 3-3-3, jerks 2-2-2." },
    ],
    cues: [
      "Your grip goes before your legs. Put the bar down before it slips.",
      "Hang cleans: start just above the knees, jump and shrug, elbows fast.",
      "Push jerks: dip and drive with your legs, then punch under the bar.",
    ],
    faqs: [
      { question: "What is the DT workout?", answer: "5 rounds for time of 12 deadlifts, 9 hang power cleans and 6 push jerks at 155 lb / 105 lb." },
      { question: "What is a good DT time?", answer: "Under 20 minutes is strong. See the pacing plan above." },
      { question: "Can I do DT with dumbbells?", answer: "Yes. Use two 50 lb / 35 lb dumbbells. See Gear swaps above." },
    ],
  },
  "fight-gone-bad": {
    swapsIntro: "Missing a station today? Swap it and keep the 1-minute rhythm.",
    swaps: [
      { from: "Wall Balls", to: "Dumbbell Thrusters", slug: "db-thrusters", note: "one dumbbell at your chest" },
      { from: "Sumo Deadlift High Pulls", to: "Kettlebell Sumo Deadlift High Pulls", slug: "kb-sumo-deadlift-high-pull" },
      { from: "Box Jumps", to: "Tuck Jumps", slug: "tuck-jumps", note: "no box" },
      { from: "Push Press", to: "Dumbbell Push Press", slug: "db-push-press" },
      { from: "Row for Calories", to: "Burpees", slug: "burpees", note: "no rower" },
    ],
    pacing: [
      { goal: "400+ reps", plan: "About 130 a round: 30 wall balls, 28 high pulls, 22 box jumps, 25 push presses, 25 calories." },
      { goal: "300+ reps", plan: "About 100 a round: 22 wall balls, 22 high pulls, 18 box jumps, 18 push presses, 20 calories." },
      { goal: "200+ reps", plan: "About 70 a round: 15 wall balls, 15 high pulls, 12 box jumps, 12 push presses, 15 calories." },
    ],
    cues: [
      "Pick a pace you can hold for all 3 rounds. Round one feels easy for a reason.",
      "Get to the next station during the last seconds of the minute.",
      "Count your reps out loud or write them down after each station.",
    ],
    faqs: [
      { question: "What is the Fight Gone Bad workout?", answer: "3 rounds of 1 minute each at wall balls, sumo deadlift high pulls, box jumps, push press and a calorie row, then 1 minute of rest." },
      { question: "What is a good Fight Gone Bad score?", answer: "300 reps or more is strong. See the pacing plan above." },
      { question: "Can I do Fight Gone Bad without a rower?", answer: "Yes. Do burpees for that minute. See Gear swaps above." },
    ],
  },
  "filthy-fifty": {
    swapsIntro: "Missing a piece of gear today? These keep all 500 reps.",
    swaps: [
      { from: "Box Jumps", to: "Step-Ups", slug: "step-ups", note: "or tuck jumps with no box" },
      { from: "Jumping Pull-Ups", to: "Inverted Rows", slug: "inverted-rows" },
      { from: "Knees-to-Elbows", to: "V-Ups", slug: "v-ups", note: "no bar" },
      { from: "Back Extensions", to: "Superman Hold", slug: "superman-hold", note: "no GHD: 2 seconds per rep" },
      { from: "Wall Balls", to: "Dumbbell Thrusters", slug: "db-thrusters", note: "one dumbbell at your chest" },
    ],
    pacing: [
      { goal: "Under 35:00", plan: "Most moves in sets of 25. Burpees and lunges unbroken at a steady pace." },
      { goal: "Under 45:00", plan: "Sets of 10 on everything, with short, planned rests." },
      { goal: "Under 60:00", plan: "Sets of 5 to 10. Never stop for long: keep moving, even slowly." },
    ],
    cues: [
      "Pace the first half. Burpees, wall balls and double-unders come last.",
      "Knees-to-elbows: small swing, then crunch the knees up to the elbows.",
      "Walking lunges: back knee kisses the floor on every step.",
    ],
    faqs: [
      { question: "What is the Filthy Fifty workout?", answer: "50 reps each of 10 movements, done in order for time: box jumps, jumping pull-ups, kettlebell swings, walking lunges, knees-to-elbows, push press, back extensions, wall balls, burpees and double-unders." },
      { question: "What is a good Filthy Fifty time?", answer: "Under 45 minutes is strong. See the pacing plan above." },
      { question: "Can I do Filthy Fifty at home?", answer: "Yes, with a few swaps. See Gear swaps above." },
    ],
  },
  "jt": {
    swapsIntro: "No rings today, or not upside down yet? These keep all three pushes.",
    swaps: [
      { from: "Handstand Push-Ups", to: "Elevated Pike Push-Ups", slug: "elevated-pike-push-ups", note: "feet on a box or bench" },
      { from: "Ring Dips", to: "Bar Dips", slug: "bar-dips", note: "parallel bars" },
      { from: "Ring Dips", to: "Bench Dips", slug: "tricep-dips", note: "hands on a bench" },
    ],
    pacing: [
      { goal: "Under 10:00", plan: "Handstand push-ups 11-10, dips 11-10, push-ups unbroken." },
      { goal: "Under 15:00", plan: "Handstand push-ups in sets of 5, dips 7-7-7, push-ups 11-10." },
      { goal: "Under 20:00", plan: "Handstand push-ups in sets of 3, or the pike version. Dips and push-ups in sets of 5 to 7." },
    ],
    cues: [
      "All three moves push, so break early before your arms give out.",
      "Ring dips: shoulders below the elbows at the bottom, arms locked at the top.",
      "Push-ups: chest to the floor and arms locked at the top.",
    ],
    faqs: [
      { question: "What is the JT workout?", answer: "21-15-9 reps of handstand push-ups, ring dips and push-ups, for time." },
      { question: "What is a good JT time?", answer: "Under 15 minutes is strong. See the pacing plan above." },
      { question: "Can I do JT without handstand push-ups?", answer: "Yes. Use elevated pike push-ups. See Gear swaps above." },
    ],
  },
  "michael": {
    swapsIntro: "No GHD or running route today? These keep all 3 rounds.",
    swaps: [
      { from: "800 m Run", to: "1,000 m Row", slug: "1000m-row", note: "each round" },
      { from: "Back Extensions", to: "Superman Hold", slug: "superman-hold", note: "no GHD: 2 seconds per rep" },
      { from: "Back Extensions", to: "Banded Good Mornings", slug: "banded-good-morning" },
    ],
    pacing: [
      { goal: "Under 20:00", plan: "Runs in about 3:00. Back extensions and sit-ups 25-25." },
      { goal: "Under 25:00", plan: "Runs in about 3:30. Back extensions and sit-ups in sets of 15 to 20." },
      { goal: "Under 35:00", plan: "Runs in about 4:00. Back extensions and sit-ups in sets of 10." },
    ],
    cues: [
      "Back extensions: hinge at the hips and stop when your body is straight. Don't arch past it.",
      "Sit-ups: touch the floor behind your head and your toes in front.",
      "Run easy enough to start the back extensions right away.",
    ],
    faqs: [
      { question: "What is the Michael workout?", answer: "3 rounds for time of an 800 m run, 50 back extensions and 50 sit-ups." },
      { question: "What is a good Michael time?", answer: "Under 25 minutes is strong. See the pacing plan above." },
      { question: "Can I do Michael without a GHD?", answer: "Yes. Use superman holds or banded good mornings. See Gear swaps above." },
    ],
  },
  "nicole": {
    swapsIntro: "No pull-up bar or running route? These keep the run-then-pull rhythm.",
    swaps: [
      { from: "400 m Run", to: "500 m Row", slug: "500m-row", note: "each round" },
      { from: "Pull-Ups", to: "Inverted Rows", slug: "inverted-rows", note: "rings, a TRX or a bar in a rack" },
      { from: "Pull-Ups", to: "Banded Rows", slug: "banded-rows", note: "no bar: anchor a band in a door" },
    ],
    pacing: [
      { goal: "100+ pull-ups", plan: "Runs in about 1:40. Max sets of 15 to 20, then go." },
      { goal: "75 pull-ups", plan: "Runs in about 1:50. One big set of about 12 each round." },
      { goal: "50 pull-ups", plan: "Runs in about 2:00. About 8 good reps each round." },
    ],
    cues: [
      "Go to near failure on the pull-ups, then run. The run is your rest.",
      "Shake out your grip on the first 100 m of each run.",
      "Pull-ups: chin over the bar on every rep.",
    ],
    faqs: [
      { question: "What is the Nicole workout?", answer: "For 20 minutes: run 400 m, then do as many pull-ups as you can in one set. Repeat." },
      { question: "How do you score Nicole?", answer: "Add up the pull-ups from every round. 50 to 100 or more is typical." },
      { question: "Can I do Nicole without a pull-up bar?", answer: "Yes. Use inverted rows or banded rows. See Gear swaps above." },
    ],
  },
  "randy": {
    swapsIntro: "No barbell today? One dumbbell or kettlebell keeps the 75 snatches.",
    swaps: [
      { from: "Power Snatches", to: "Dumbbell Snatches", slug: "db-snatch", note: "one 35 lb / 25 lb dumbbell, switch arms every 5" },
      { from: "Power Snatches", to: "Kettlebell Snatches", slug: "kb-snatch", note: "one bell, switch arms every 5" },
    ],
    pacing: [
      { goal: "Under 5:00", plan: "Touch-and-go sets of 15, with only a few breaths between." },
      { goal: "Under 8:00", plan: "Sets of 10, resting about 10 seconds." },
      { goal: "Under 12:00", plan: "Sets of 5. Keep every rest shorter than the set." },
    ],
    cues: [
      "Keep the bar close as it passes your hips, then drive it straight up.",
      "Land in a quarter squat with your arms locked out.",
      "Breathe at the top of each rep, not at the bottom.",
    ],
    faqs: [
      { question: "What is the Randy workout?", answer: "75 power snatches for time at 75 lb / 55 lb." },
      { question: "What is a good Randy time?", answer: "Under 8 minutes is strong. See the pacing plan above." },
      { question: "Can I do Randy with a dumbbell?", answer: "Yes. Do 75 dumbbell snatches, switching arms every 5. See Gear swaps above." },
    ],
  },
  "badger": {
    swapsIntro: "No barbell, bar or running route today? These keep all 3 rounds.",
    swaps: [
      { from: "Squat Cleans", to: "Dumbbell Squat Cleans", slug: "dumbbell-squat-cleans", note: "two dumbbells, 35 lb / 25 lb each" },
      { from: "Pull-Ups", to: "Inverted Rows", slug: "inverted-rows", note: "rings, a TRX or a bar in a rack" },
      { from: "800 m Run", to: "1,000 m Row", slug: "1000m-row", note: "each round" },
    ],
    pacing: [
      { goal: "Under 35:00", plan: "About 11:40 a round. Cleans 10-10-10, pull-ups 10-10-10, run in 3:30." },
      { goal: "Under 40:00", plan: "About 13:20 a round. Cleans and pull-ups in sets of 5, run in 4:00." },
      { goal: "Under 45:00", plan: "Cleans in sets of 3 or singles, pull-ups in sets of 5, run in 4:15." },
    ],
    cues: [
      "Squat cleans: meet the bar low and stand up with your chest tall.",
      "Your grip goes fast with cleans then pull-ups. Break before you have to.",
      "The run is your recovery. Keep it steady, not easy.",
    ],
    faqs: [
      { question: "What is the Badger workout?", answer: "3 rounds for time of 30 squat cleans (95 lb / 65 lb), 30 pull-ups and an 800 m run." },
      { question: "What is a good Badger time?", answer: "Under 40 minutes is strong and under 35 is advanced. See the pacing plan above." },
      { question: "Can I do Badger without a barbell?", answer: "Yes. Use two dumbbells for the cleans. See Gear swaps above." },
    ],
  },
  "amanda": {
    swapsIntro: "No rings or barbell today? These keep the 9-7-5.",
    swaps: [
      { from: "Muscle-Ups", to: "Pull-Ups + Bar Dips", slug: "bar-dips", note: "no rings: 2 of each per muscle-up" },
      { from: "Squat Snatches", to: "Dumbbell Squat Snatches", slug: "dumbbell-squat-snatches", note: "one 50 lb / 35 lb dumbbell, switch arms each rep" },
    ],
    pacing: [
      { goal: "Under 8:00", plan: "Muscle-ups unbroken or 5-4. Snatches as fast singles." },
      { goal: "Under 12:00", plan: "Muscle-ups in sets of 3. A snatch about every 15 seconds." },
      { goal: "Over 12:00", plan: "Muscle-ups as singles. Snatches as singles with a breath between." },
    ],
    cues: [
      "Muscle-ups: hips close to the rings and a fast turnover into the dip.",
      "Snatches: keep the bar close and pull yourself under it into a full squat.",
      "Don't miss a muscle-up chasing speed. Misses cost more than rest.",
    ],
    faqs: [
      { question: "What is the Amanda workout?", answer: "9-7-5 reps of ring muscle-ups and squat snatches (135 lb / 95 lb), for time." },
      { question: "What is a good Amanda time?", answer: "Under 12 minutes is strong. See the pacing plan above." },
      { question: "Can I do Amanda without muscle-ups?", answer: "Yes. Do 2 pull-ups and 2 dips for each muscle-up. See Gear swaps above." },
    ],
  },
};

export function extrasFor(slug: string): WorkoutExtras | null {
  return WORKOUT_EXTRAS[slug] ?? null;
}
