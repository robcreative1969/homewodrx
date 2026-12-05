"use client";

import { usePathname, useRouter } from "next/navigation";
import { useSyncExternalStore, type ReactNode } from "react";

// Opened from the iPhone home screen, the site runs without Safari's toolbar, so there is
// no back button. There, inner pages show "‹ Back" in place of the logo, like a native
// iPhone app; the five tab pages keep the logo. In a normal browser tab: always the logo.

const TAB_PAGES = ["/", "/daily-wod", "/workouts", "/wodbuilder", "/search", "/more"];

function standalone() {
  return (
    window.matchMedia("(display-mode: standalone)").matches ||
    (navigator as Navigator & { standalone?: boolean }).standalone === true
  );
}
const noSubscribe = () => () => {};

export function HeaderStart({ logo }: { logo: ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const isApp = useSyncExternalStore(noSubscribe, standalone, () => false);
  if (!isApp || TAB_PAGES.includes(pathname)) return <>{logo}</>;

  return (
    <button
      type="button"
      onClick={() => (window.history.length > 1 ? router.back() : router.push("/"))}
      className="-ml-2 flex h-11 shrink-0 items-center gap-0.5 rounded-lg pr-2 pl-1 text-[15px] font-semibold text-ink hover:bg-surface-muted"
    >
      <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.25" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="m15 18-6-6 6-6" />
      </svg>
      Back
    </button>
  );
}
