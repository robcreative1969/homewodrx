"use client";

import { useRouter } from "next/navigation";
import { useTransition } from "react";

/**
 * Links inside (such as the dashboard chart's day bars, which are SVG links) open without a
 * full page load, and the area dims while the next view loads (Rob, Dec 13 2026: clicking a
 * day lagged). Ctrl, Cmd or Shift clicks and other sites behave as normal links.
 */
export function InPlaceLinks({ children, className }: { children: React.ReactNode; className?: string }) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();

  function onClick(e: React.MouseEvent<HTMLDivElement>) {
    if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    const a = (e.target as Element).closest("a");
    const href = a?.getAttribute("href");
    if (!href || !href.startsWith("/")) return;
    e.preventDefault();
    startTransition(() => router.push(href));
  }

  return (
    <div onClick={onClick} aria-busy={pending} className={`${className ?? ""} transition-opacity ${pending ? "opacity-50" : ""}`}>
      {children}
    </div>
  );
}
