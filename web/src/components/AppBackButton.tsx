"use client";

import { usePathname, useRouter } from "next/navigation";
import { useSyncExternalStore, type ReactNode } from "react";

// Opened from the home screen, the site runs without the browser's toolbar, so there is
// no back button. There, inner pages show "‹ Back" in place of the logo, like a native
// app. The five tab pages keep the logo when opened from the tab bar, the header or at
// start-up; opened from a link on a page (a day on the Challenge calendar opens Today),
// they show Back too (Rob, Dec 8 2026). In a normal browser tab: always the logo.

const TAB_PAGES = ["/", "/daily-wod", "/workouts", "/wodbuilder", "/search", "/more"];

function standalone() {
  return (
    window.matchMedia("(display-mode: standalone)").matches ||
    (navigator as Navigator & { standalone?: boolean }).standalone === true
  );
}
const noSubscribe = () => () => {};

// How each page was last opened: true = from the tab bar or the header, false = from a
// link on a page. Kept per address, so going back to a page restores how it was opened.
const openedFromTabs = new Map<string, boolean>();
let lastClickFromTabs: boolean | null = null;

if (typeof document !== "undefined") {
  document.addEventListener(
    "click",
    (e) => {
      const a = (e.target as Element | null)?.closest?.("a[href]") as HTMLAnchorElement | null;
      if (!a || a.origin !== location.origin) return;
      const fromTabs = !!a.closest("[data-bottom-nav], header");
      lastClickFromTabs = fromTabs;
      openedFromTabs.set(a.pathname, fromTabs);
    },
    true,
  );
}

/** At start-up, nothing clicked yet: a tab page keeps its logo. */
function fromTabs(pathname: string) {
  return openedFromTabs.get(pathname) ?? lastClickFromTabs ?? true;
}

export function HeaderStart({ logo }: { logo: ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const isApp = useSyncExternalStore(noSubscribe, standalone, () => false);
  if (!isApp || (TAB_PAGES.includes(pathname) && fromTabs(pathname))) return <>{logo}</>;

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
