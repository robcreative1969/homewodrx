import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Card } from "@/components/Card";
import { FollowAlongCard } from "@/components/FollowAlongCard";
import { LogPanel } from "@/components/log/LogPanel";
import { ShareButton } from "@/components/ShareButton";
import { VideoPlayer } from "@/components/VideoPlayer";
import { collectionVideo, collectionVideoPaths } from "@/lib/collections";
import { videoQuery } from "@/lib/log";
import { OG_IMAGE } from "@/lib/site";
import { youtubeThumbnail } from "@/lib/youtube";

// A follow-along video by another coach, on its own page (like workouts and movements).
// The videos live in lib/collections.ts, so every page is built at deploy.

export const dynamicParams = false;

export function generateStaticParams() {
  return collectionVideoPaths();
}

const pageUrl = (collection: string, video: string) => `https://homewodrx.com/wods/${collection}/videos/${video}`;

function describe(v: { title: string; creator: string; level: string; minutes: number }, gear: string) {
  return `${v.title}: a ${v.minutes}-minute follow-along workout by ${v.creator} with ${gear}. Level: ${v.level.toLowerCase()}. Play it here, full screen.`;
}

export async function generateMetadata({ params }: PageProps<"/wods/[collection]/videos/[video]">): Promise<Metadata> {
  const p = await params;
  const found = collectionVideo(p.collection, p.video);
  if (!found) return {};
  const { c, v } = found;
  const url = pageUrl(c.slug, v.slug);
  const title = `${v.title} | Follow-Along ${c.videoGear ?? c.short} Workout`;
  const description = describe(v, c.videoWith ?? c.short.toLowerCase());
  return {
    title,
    description,
    alternates: { canonical: url },
    openGraph: { url, siteName: "HomeWODRx", title, description, type: "video.other", images: [OG_IMAGE] },
  };
}

const chip = "flex min-h-9 items-center rounded-full border-[1.5px] border-chip-line bg-surface px-3 text-sm font-semibold text-ink";

export default async function CollectionVideoPage({ params }: PageProps<"/wods/[collection]/videos/[video]">) {
  const p = await params;
  const found = collectionVideo(p.collection, p.video);
  if (!found) notFound();
  const { c, v } = found;
  const others = (c.videos ?? []).filter((o) => o.slug !== v.slug);
  const watchUrl = `https://www.youtube.com/watch?v=${v.youtubeId}`;
  const videoData = {
    "@context": "https://schema.org",
    "@type": "VideoObject",
    name: v.title,
    description: v.about ?? describe(v, c.videoWith ?? c.short.toLowerCase()),
    thumbnailUrl: youtubeThumbnail(v.youtubeId),
    embedUrl: `https://www.youtube.com/embed/${v.youtubeId}`,
    url: pageUrl(c.slug, v.slug),
    duration: `PT${v.minutes}M`,
    creator: { "@type": "Person", name: v.creator },
  };

  return (
    <div className="mx-auto flex max-w-5xl flex-col gap-4 px-4 pt-4 pb-8">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(videoData).replace(/</g, "\\u003c") }} />
      <div className="flex flex-col gap-2.5">
        <div className="flex items-center justify-between gap-3">
          <nav aria-label="Breadcrumb" className="text-[13px] text-ink-3">
            <Link href="/workouts" className="text-ink-2">Workouts</Link>
            {" › "}
            <Link href={`/wods/${c.slug}`} className="text-ink-2">{c.name}</Link>
          </nav>
          <ShareButton title={v.title} />
        </div>
        <h1 className="m-0 text-[32px] leading-tight font-extrabold tracking-tight sm:text-[40px]">{v.title}</h1>
        <p className="m-0 text-ink-2">By <span className="font-semibold text-ink">{v.creator}</span> · on YouTube</p>
        <ul className="m-0 flex list-none flex-wrap gap-2 p-0">
          <li className={chip}>{v.level}</li>
          <li className={`${chip} font-mono`}>{v.minutes} min</li>
          <li className={chip}>{c.short}</li>
        </ul>
      </div>

      <div className="-mx-4 sm:mx-0">
        <VideoPlayer videoId={v.youtubeId} title={`${v.title} by ${v.creator}`} priority fullscreenButton />
      </div>

      <LogPanel
        target={{ source: "builder", title: v.title, score: "reps", query: videoQuery(c.slug, v.slug) }}
        scoreless
      />

      <Card title="What you'll do" labelledBy="about">
        {v.about ? <p className="m-0 text-[15px]">{v.about}</p> : null}
        <p className="m-0 text-[15px] text-ink-2">This video is made by {v.creator} and plays from YouTube.</p>
        <p className="m-0 text-[15px]">
          <a href={watchUrl} target="_blank" rel="noopener" className="font-semibold text-ink">Watch on YouTube</a>
        </p>
      </Card>

      {others.length ? (
        <section aria-labelledby="more-videos" className="flex flex-col gap-2.5">
          <h2 id="more-videos" className="m-0 px-1 text-lg font-bold">More follow-alongs</h2>
          <ul className="m-0 grid list-none grid-cols-1 gap-3 p-0 sm:grid-cols-2 lg:grid-cols-4">
            {others.map((o) => (
              <li key={o.slug}>
                <FollowAlongCard collectionSlug={c.slug} v={o} />
              </li>
            ))}
          </ul>
        </section>
      ) : null}

      <p className="m-0 px-1">
        <Link href={`/wods/${c.slug}`} className="font-semibold text-ink">Back to {c.name}</Link>
      </p>
    </div>
  );
}
