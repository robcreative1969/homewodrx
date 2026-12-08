"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState, useSyncExternalStore } from "react";
import { currentChallenge } from "@/lib/challenges";

// A one-line strip under the header promoting the running challenge. It shows from a
// week before the challenge starts until its last day, then disappears by itself.
// Visitors can close it; that's remembered in this browser for this challenge only.

const HIDDEN_ON = ["/challenge", "/admin", "/login", "/signup", "/forgot-password", "/reset-password", "/auth"];

function easternToday() {
  return new Date().toLocaleDateString("en-CA", { timeZone: "America/New_York" });
}

function addDays(day: string, n: number) {
  const d = new Date(`${day}T12:00:00Z`);
  d.setUTCDate(d.getUTCDate() + n);
  return d.toISOString().slice(0, 10);
}

const noSubscribe = () => () => {};

function wasClosed(key: string) {
  try {
    return localStorage.getItem(key) === "1";
  } catch {
    return false;
  }
}

export function ChallengeBanner() {
  const pathname = usePathname() || "/";
  // Read in the browser only, so the server and first paint never disagree.
  const today = useSyncExternalStore(noSubscribe, easternToday, () => null);
  const c = today ? currentChallenge(today) : null;
  const key = c ? `hwrx-banner-${c.slug}` : "";
  const closedBefore = useSyncExternalStore(noSubscribe, () => (key ? wasClosed(key) : true), () => true);
  const [closedNow, setClosedNow] = useState(false);

  if (!today || !c || closedBefore || closedNow) return null;
  if (today > c.last || addDays(today, 7) < c.first) return null;
  if (HIDDEN_ON.some((p) => pathname === p || pathname.startsWith(`${p}/`))) return null;

  const month = c.label.split(" ")[0];
  const started = today >= c.first;

  function close() {
    setClosedNow(true);
    try {
      localStorage.setItem(key, "1");
    } catch {
      // Private browsing: it just comes back on the next visit.
    }
  }

  return (
    <div className="bg-ink text-ground">
      <div className="mx-auto flex max-w-5xl items-center gap-2 px-4 py-1.5 text-sm">
        <Link href="/challenge" className="flex min-h-10 flex-1 items-center gap-1.5 text-ground no-underline">
          <span>
            <strong>{c.title}</strong>
            <span className="opacity-85">
              {started ? `: do 20 workouts in ${month}. Any workout counts.` : ` starts ${month} 1.`}
            </span>{" "}
            <span className="font-semibold underline underline-offset-2">See how it works</span>
          </span>
        </Link>
        <button
          type="button"
          onClick={close}
          aria-label="Hide the challenge banner"
          className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg text-ground opacity-80 hover:opacity-100"
        >
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" aria-hidden="true">
            <path d="M6 6l12 12M18 6 6 18" />
          </svg>
        </button>
      </div>
    </div>
  );
}
