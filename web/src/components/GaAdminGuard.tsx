"use client";

import { usePathname } from "next/navigation";
import { useEffect } from "react";

/**
 * Turns Google Analytics off on admin pages, including when someone navigates there in the
 * app, and everywhere in a browser marked as Rob's (the "hwrx-owner" flag SiteMetrics sets).
 */
export function GaAdminGuard({ id }: { id: string }) {
  const path = usePathname() || "/";
  useEffect(() => {
    let owner = false;
    try {
      owner = localStorage.getItem("hwrx-owner") === "1";
    } catch {
      // Private browsing: no flag.
    }
    (window as unknown as Record<string, boolean>)[`ga-disable-${id}`] = owner || path.startsWith("/admin");
  }, [path, id]);
  return null;
}
