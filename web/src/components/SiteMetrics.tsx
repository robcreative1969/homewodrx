"use client";

import { useEffect, useRef } from "react";
import { usePathname } from "next/navigation";
import { supabaseAnonKey, supabaseUrl } from "@/lib/supabase/env";

// Cookie-free page views and site searches, the same as the live site sends (see
// site/js/consent.js). No cookies, no personal data; the admin dashboard reads them.

function device() {
  const w = Math.min(screen.width || 0, window.innerWidth || 9999);
  return w < 700 ? "mobile" : w < 1100 ? "tablet" : "desktop";
}

/**
 * UTM tags on the landing link (?utm_source=instagram&utm_medium=bio&utm_campaign=daily20),
 * so visits from apps that send no referrer (Instagram, TikTok) still show where they came
 * from. Only short, plain tags are sent; anything else is left out. GA reads them itself.
 */
function utmTags(): Record<string, string> {
  const out: Record<string, string> = {};
  try {
    const q = new URLSearchParams(location.search);
    for (const k of ["source", "medium", "campaign"]) {
      const v = (q.get(`utm_${k}`) ?? "").trim().toLowerCase();
      if (/^[a-z0-9._-]{1,40}$/.test(v)) out[`p_utm_${k}`] = v;
    }
  } catch {
    // No tags.
  }
  return out;
}

// Rob's own browsing isn't counted: opening the admin marks this browser as the owner's
// (one flag in this browser only, nothing sent anywhere), and from then on nothing is logged.
const OWNER_KEY = "hwrx-owner";
function isOwner() {
  try {
    return localStorage.getItem(OWNER_KEY) === "1";
  } catch {
    return false;
  }
}

function send(body: Record<string, unknown>) {
  if (location.hostname === "localhost" || isOwner()) return;
  try {
    fetch(`${supabaseUrl()}/rest/v1/rpc/log_site_event`, {
      method: "POST",
      keepalive: true,
      headers: { "Content-Type": "application/json", apikey: supabaseAnonKey(), Authorization: `Bearer ${supabaseAnonKey()}` },
      body: JSON.stringify(body),
    }).catch(() => {});
  } catch {
    // Metrics must never break the page.
  }
}

export function SiteMetrics() {
  const path = usePathname();
  const first = useRef(true);
  useEffect(() => {
    if (path.startsWith("/admin")) {
      try {
        localStorage.setItem(OWNER_KEY, "1");
      } catch {
        // Private browsing: this visit just isn't marked.
      }
      return;
    }
    // The referrer and UTM tags only mean something on the first page of a visit.
    const referrer = first.current ? document.referrer || null : null;
    const tags = first.current ? utmTags() : {};
    first.current = false;
    send({ p_kind: "view", p_host: location.hostname, p_path: path, p_referrer: referrer, p_device: device(), ...tags });
  }, [path]);
  return null;
}

/** Logs one site search once the results are on screen. */
export function LogSearch({ query, results, path = "/search" }: { query: string; results: number; path?: string }) {
  useEffect(() => {
    if (query.trim().length < 2) return;
    send({ p_kind: "search", p_host: location.hostname, p_path: path, p_device: device(), p_query: query, p_results: results });
  }, [query, results, path]);
  return null;
}
