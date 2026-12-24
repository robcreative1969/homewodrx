import "server-only";
import { withDrafts } from "@/lib/draftMovements";
import { publicClient } from "@/lib/supabase/public";
import { movementLinker } from "@/lib/workouts";
import { youtubeId } from "@/lib/youtube";
import type { Session } from "@/lib/session";

/**
 * Adds each movement's demo video to a workout-mode session, for a last look before Start
 * (Rob, Dec 8 2026). Rows that already have one (warm-up stretches) keep it.
 */
export async function withDemoVideos(session: Session): Promise<Session> {
  const linkFor = await movementLinker();
  const slugs = session.rows.map((r) => (r.videoId ? null : linkFor(r.name)));
  const wanted = [...new Set(slugs.filter((s): s is string => !!s))];
  if (!wanted.length) return session;
  const { data } = await publicClient().from("movements").select("slug, youtube_url").in("slug", wanted);
  const video = new Map(withDrafts(data).map((m) => [m.slug as string, youtubeId(m.youtube_url)]));
  return {
    ...session,
    rows: session.rows.map((r, i) => ({ ...r, videoId: r.videoId ?? (slugs[i] ? video.get(slugs[i]!) ?? undefined : undefined) })),
  };
}
