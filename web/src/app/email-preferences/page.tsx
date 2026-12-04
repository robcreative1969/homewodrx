import type { Metadata } from "next";
import { Suspense } from "react";
import { PreferencesForm } from "./PreferencesForm";

export const metadata: Metadata = {
  title: "Your emails",
  robots: { index: false },
};

// Reached from the link at the bottom of every email a sign-up (no account) receives.
// The link carries a signed token; the subscribe Edge Function checks it.
export default function EmailPreferencesPage() {
  return (
    <div className="mx-auto flex w-full max-w-xl flex-col gap-4 px-4 pt-5 pb-8 md:max-w-2xl">
      <h1 className="m-0 text-[32px] leading-tight font-extrabold tracking-tight">Your emails</h1>
      <Suspense fallback={<p className="m-0 text-ink-2">Loading…</p>}>
        <PreferencesForm />
      </Suspense>
    </div>
  );
}
