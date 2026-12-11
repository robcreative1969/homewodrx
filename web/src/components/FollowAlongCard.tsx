import Image from "next/image";
import Link from "next/link";
import type { CollectionVideo } from "@/lib/collections";
import { youtubeThumbnail } from "@/lib/youtube";

/** A follow-along video as a linked card: thumbnail with a play badge, title, creator, level, length. */
export function FollowAlongCard({ collectionSlug, v }: { collectionSlug: string; v: CollectionVideo }) {
  return (
    <Link
      href={`/wods/${collectionSlug}/videos/${v.slug}`}
      className="flex h-full flex-col gap-2 rounded-2xl border border-line bg-surface p-2.5 text-ink no-underline"
    >
      <span className="relative block aspect-video w-full overflow-hidden rounded-xl bg-[#23262d]">
        <Image src={youtubeThumbnail(v.youtubeId)} alt="" fill sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 260px" className="object-cover" />
        <span className="absolute inset-0 flex items-center justify-center">
          <span className="flex h-12 w-12 items-center justify-center rounded-full bg-accent text-accent-ink shadow-lg">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
              <path d="M8 5.5v13l11-6.5Z" />
            </svg>
          </span>
        </span>
      </span>
      <span className="flex flex-col gap-0.5 px-1 pb-1">
        <span className="font-bold leading-snug">{v.title}</span>
        <span className="text-[13px] text-ink-2">
          {v.creator} · {v.level} · <span className="font-mono">{v.minutes} min</span>
        </span>
      </span>
    </Link>
  );
}
