"use client";

import { useEffect, useState } from "react";

// Home page headline (Rob's "Build" idea, Dec 5 2026). "Build your workout." stays put so
// search engines and screen readers get one stable heading; the second line rotates what you
// build with it. Visitors who ask for reduced motion see the first word only.

const WORDS = ["strength.", "momentum.", "confidence.", "fitness."];
const STEP_MS = 2600;

export function BuildHeadline() {
  const [i, setI] = useState(0);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const t = window.setInterval(() => setI((n) => (n + 1) % WORDS.length), STEP_MS);
    return () => window.clearInterval(t);
  }, []);

  return (
    <h1 className="m-0 text-[40px] leading-[1.05] font-extrabold tracking-tight sm:text-5xl">
      Build your workout.
      <span className="sr-only"> Build strength, momentum, confidence and fitness.</span>
      <span aria-hidden="true" className="block">
        Build{" "}
        <span className="relative inline-block align-top">
          {/* The longest word holds the width, so nothing shifts as the words change. */}
          <span className="invisible">confidence.</span>
          {WORDS.map((w, n) => (
            <span
              key={w}
              className={`absolute top-0 left-0 text-accent-text transition-[opacity,transform] duration-500 ease-out motion-reduce:transition-none ${
                n === i ? "translate-y-0 opacity-100" : n === (i + WORDS.length - 1) % WORDS.length ? "-translate-y-3 opacity-0" : "translate-y-3 opacity-0"
              }`}
            >
              {w}
            </span>
          ))}
        </span>
      </span>
    </h1>
  );
}
