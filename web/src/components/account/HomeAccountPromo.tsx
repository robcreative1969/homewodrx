"use client";

import Link from "next/link";
import { FREE_ACCOUNT_FEATURES } from "./features";
import { primaryButton, secondaryButton } from "./ui";
import { useSignedIn } from "./useSignedIn";

/**
 * Home page promo for the free account. Signed-in visitors never see it; it stays hidden
 * until the session is known so it doesn't flash for them.
 */
export function HomeAccountPromo() {
  const signedIn = useSignedIn();
  if (signedIn !== false) return null;

  return (
    <section aria-labelledby="free-account" className="flex flex-col gap-3 rounded-2xl border border-line bg-surface p-[18px]">
      <div className="flex flex-col gap-1">
        <h2 id="free-account" className="m-0 text-[22px] font-extrabold tracking-tight">Track your training with a free account</h2>
        <p className="m-0 text-[15px] text-ink-2">All you need is an email address.</p>
      </div>
      <ul className="m-0 grid list-none grid-cols-1 gap-x-4 gap-y-1.5 p-0 text-[15px] font-semibold sm:grid-cols-3">
        {FREE_ACCOUNT_FEATURES.map((f) => (
          <li key={f.title} className="flex gap-2">
            <span aria-hidden="true" className="text-accent-text">✓</span>
            {f.title}
          </li>
        ))}
      </ul>
      <div className="flex flex-col gap-2 sm:flex-row">
        <Link href="/signup" className={primaryButton}>Create a free account</Link>
        <Link href="/free-account" className={secondaryButton}>See what&apos;s included</Link>
      </div>
    </section>
  );
}
