"use client";

import { useEffect, useRef } from "react";
import { ActivityForm } from "./ActivityForm";

// "Log an activity" opens over the page instead of pushing it around (Rob, Dec 5: the inline
// form left a big empty space beside it on laptops). A native <dialog>: Esc closes it, focus
// stays inside, and the page behind is dimmed and can't be clicked.

export function ActivityDialog({ onDone, onClose }: { onDone: () => void; onClose: () => void }) {
  const ref = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const d = ref.current;
    if (d && !d.open) d.showModal();
    return () => d?.close();
  }, []);

  return (
    <dialog
      ref={ref}
      aria-labelledby="log-activity"
      onClose={onClose}
      // A click on the dimmed backdrop (the dialog element itself, outside the form) closes it.
      onClick={(e) => {
        if (e.target === e.currentTarget) e.currentTarget.close();
      }}
      className="m-auto max-h-[calc(100dvh-2rem)] w-[min(32rem,calc(100%-2rem))] overflow-y-auto rounded-2xl bg-transparent p-0 text-ink backdrop:bg-black/60"
    >
      <ActivityForm onDone={onDone} onCancel={() => ref.current?.close()} />
    </dialog>
  );
}
