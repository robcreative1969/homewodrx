"use client";

import Image from "next/image";
import { useRef, useState } from "react";
import { youtubeEmbed, youtubeThumbnail } from "@/lib/youtube";

type FullscreenTarget = HTMLElement & { webkitRequestFullscreen?: () => Promise<void> | void };

/**
 * Click-to-play YouTube video. Until the visitor taps, only a thumbnail served from our
 * own domain is shown; the privacy-enhanced YouTube player loads after the tap.
 *
 * With `fullscreenButton`, a "Full screen" button sits under the player: it starts the video
 * and fills the screen with it. iPhone Safari can't make a page element full screen, so there
 * the video just starts and a short note points to the player's own full-screen control.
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
  const [hint, setHint] = useState(false);
  const box = useRef<HTMLDivElement>(null);
  const shape = rounded ? "rounded-xl" : "";
  // Only applies while the wrapper below is full screen: fill it, square corners.
  const fill = fullscreenButton ? " [:fullscreen>&]:h-full [:fullscreen>&]:aspect-auto [:fullscreen>&]:rounded-none" : "";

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

  function goFullscreen() {
    setPlaying(true);
    const el = box.current as FullscreenTarget | null;
    // Must run inside the tap itself, or the browser refuses.
    const request = el?.requestFullscreen?.bind(el) ?? el?.webkitRequestFullscreen?.bind(el);
    if (!request) {
      setHint(true); // iPhone Safari
      return;
    }
    try {
      Promise.resolve(request()).catch(() => setHint(true));
    } catch {
      setHint(true);
    }
  }

  return (
    <div className="flex flex-col gap-2">
      <div ref={box} className="w-full [&:fullscreen]:flex [&:fullscreen]:items-center [&:fullscreen]:bg-black">
        {player}
      </div>
      <div className="flex flex-wrap items-center gap-x-3 gap-y-1 px-4 sm:px-0">
        <button
          type="button"
          onClick={goFullscreen}
          className="flex h-12 items-center gap-2 rounded-xl border-[1.5px] border-chip-line bg-surface px-4 font-bold text-ink"
        >
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5" />
          </svg>
          Full screen
        </button>
        {hint ? (
          <p role="status" className="m-0 text-sm text-ink-2">
            Once the video starts, tap the full-screen icon in the player&apos;s corner.
          </p>
        ) : null}
      </div>
    </div>
  );
}
