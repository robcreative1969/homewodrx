"use client";

import { usePathname } from "next/navigation";
import { useEffect } from "react";

/** Turns Google Analytics off on admin pages, including when someone navigates there in the app. */
export function GaAdminGuard({ id }: { id: string }) {
  const path = usePathname() || "/";
  useEffect(() => {
    (window as unknown as Record<string, boolean>)[`ga-disable-${id}`] = path.startsWith("/admin");
  }, [path, id]);
  return null;
}
