import "server-only";
import { withDrafts } from "@/lib/draftMovements";
import { publicClient } from "@/lib/supabase/public";
import { youtubeId } from "@/lib/youtube";
import type { WarmupMove } from "@/lib/warmup";

export type WarmupMoveDetails = WarmupMove & { tip?: string; videoId?: string };

/** Some tips were saved with escape codes as text ("\\u2014"); show the real characters. */
const clean = (t: string | null) => (t ?? "").replace(/\\u([0-9a-fA-F]{4})/g, (_: string, h: string) => String.fromCharCode(parseInt(h, 16))).trim();

/**
 * Each warm-up move's one-line how-to and demo video, so it can be seen without leaving the
 * page or the timer (Rob, Dec 8 2026).
 */
export async function withWarmupDetails(moves: WarmupMove[]): Promise<WarmupMoveDetails[]> {
  const slugsOf = (kind: WarmupMove["kind"]) => [...new Set(moves.filter((m) => m.kind === kind && m.slug).map((m) => m.slug!))];
  const db = publicClient();
  const [mv, st] = await Promise.all([
    db.from("movements").select("slug, wod_tip, youtube_url").in("slug", slugsOf("movement")),
    db.from("stretches").select("slug, tip, youtube_url").in("slug", slugsOf("stretch")),
  ]);
  const found = new Map<string, { tip: string; video: string | null }>();
  for (const r of withDrafts(mv.data)) found.set(`movement:${r.slug}`, { tip: clean(r.wod_tip), video: youtubeId(r.youtube_url) });
  for (const r of st.data ?? []) found.set(`stretch:${r.slug}`, { tip: clean(r.tip), video: youtubeId(r.youtube_url) });
  return moves.map((m) => {
    const f = m.slug ? found.get(`${m.kind}:${m.slug}`) : undefined;
    return { ...m, tip: f?.tip || undefined, videoId: f?.video ?? undefined };
  });
}
