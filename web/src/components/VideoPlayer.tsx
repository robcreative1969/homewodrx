"use client";

import Image from "next/image";
import { useEffect, useState } from "react";
import { youtubeEmbed, youtubeThumbnail } from "@/lib/youtube";

/**
 * Click-to-play YouTube video. Until the visitor taps, only a thumbnail served from our
 * own domain is shown; the privacy-enhanced YouTube player loads after the tap.
 *
 * With `fullscreenButton`, a "Full screen" button sits under the player: it starts the video
 * and fills the window with it, with our own close button (and Esc). It doesn't use the
 * browser's full-screen mode, so YouTube's own full-screen control keeps working in and out,
 * and it works the same on iPhone.
 */
export function VideoPlayer({
  videoId,
  title,
  rounded = true,
  priority = false,
  start,
  fullscreenButton = false,
}: {
  videoId: string;
  title: string;
  rounded?: boolean;
  priority?: boolean;
  /** Seconds in: for quick looks, where the move is first shown (lib/videoStarts.ts). */
  start?: number;
  /** Show a "Full screen" button under the player. */
  fullscreenButton?: boolean;
}) {
  const [playing, setPlaying] = useState(false);
  const [big, setBig] = useState(false);
  const shape = rounded && !big ? "rounded-xl" : "";
  const fill = big ? " max-h-[100dvh] max-w-[calc(100dvh*16/9)]" : "";

  // While the video fills the window: Esc closes it and the page behind doesn't scroll.
  useEffect(() => {
    if (!big) return;
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") setBig(false); };
    const overflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKey);
    return () => { window.removeEventListener("keydown", onKey); document.body.style.overflow = overflow; };
  }, [big]);

  const player = playing ? (
    <div className={`relative aspect-video w-full overflow-hidden bg-black ${shape}${fill}`}>
      <iframe
        src={youtubeEmbed(videoId, start)}
        title={title}
        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
        allowFullScreen
        className="absolute inset-0 h-full w-full border-0"
      />
    </div>
  ) : (
    <button
      type="button"
      onClick={() => setPlaying(true)}
      aria-label={`Play video: ${title}`}
      className={`relative block aspect-video w-full overflow-hidden bg-[#23262d] p-0 ${shape}${fill}`}
    >
      <Image
        src={youtubeThumbnail(videoId)}
        alt=""
        fill
        sizes="(max-width: 768px) 100vw, 720px"
        className="object-cover"
        priority={priority}
      />
      <span className="absolute inset-0 flex items-center justify-center">
        <span className="flex h-16 w-16 items-center justify-center rounded-full bg-accent text-accent-ink shadow-lg">
          <svg width="26" height="26" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
            <path d="M8 5.5v13l11-6.5Z" />
          </svg>
        </span>
      </span>
    </button>
  );

  if (!fullscreenButton) return player;

  return (
    <div className="flex flex-col gap-2">
      <div
        className={big ? "fixed inset-0 z-[1000] flex items-center justify-center bg-black" : "w-full"}
        role={big ? "dialog" : undefined}
        aria-modal={big ? true : undefined}
        aria-label={big ? title : undefined}
      >
        {player}
        {big ? (
          <button
            type="button"
            onClick={() => setBig(false)}
            aria-label="Exit full screen"
            className="absolute top-3 right-3 flex h-12 w-12 items-center justify-center rounded-full bg-black/70 text-white"
          >
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" aria-hidden="true">
              <path d="M6 6l12 12M18 6 6 18" />
            </svg>
          </button>
        ) : null}
      </div>
      <div className="flex flex-wrap items-center gap-x-3 gap-y-1 px-4 sm:px-0">
        <button
          type="button"
          onClick={() => { setPlaying(true); setBig(true); }}
          className="flex h-12 items-center gap-2 rounded-xl border-[1.5px] border-chip-line bg-surface px-4 font-bold text-ink"
        >
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5" />
          </svg>
          Full screen
        </button>
      </div>
    </div>
  );
}
