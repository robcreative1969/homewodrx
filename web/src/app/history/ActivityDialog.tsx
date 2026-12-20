"use client";

import { useEffect, useRef } from "react";
import type { LogEntry } from "@/lib/log";
import type { ActivityColor, ActivityPrefs } from "@/lib/activityColors";
import { ActivityForm } from "./ActivityForm";
import { WorkoutEditForm } from "./WorkoutEditForm";

// "Log an activity" opens over the page instead of pushing it around (Rob, Dec 5: the inline
// form left a big empty space beside it on laptops). A native <dialog>: Esc closes it, focus
// stays inside, and the page behind is dimmed and can't be clicked. With `entry`, it edits
// that entry instead: the activity form for an activity, the workout form for a workout.

export function ActivityDialog({ entry, date, prefs, colors, onDone, onClose }: { entry?: LogEntry; date?: string; prefs: ActivityPrefs; colors: Map<string, ActivityColor>; onDone: () => void; onClose: () => void }) {
  const ref = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const d = ref.current;
    if (d && !d.open) d.showModal();
    return () => d?.close();
  }, []);

  return (
    <dialog
      ref={ref}
      aria-labelledby={entry && entry.source !== "activity" ? "edit-entry" : "log-activity"}
      onClose={onClose}
      // A click on the dimmed backdrop (the dialog element itself, outside the form) closes it.
      onClick={(e) => {
        if (e.target === e.currentTarget) e.currentTarget.close();
      }}
      className="m-auto max-h-[calc(100dvh-2rem)] w-[min(32rem,calc(100%-2rem))] overflow-y-auto rounded-2xl bg-transparent p-0 text-ink backdrop:bg-black/60"
    >
      {entry && entry.source !== "activity" ? (
        <WorkoutEditForm entry={entry} onDone={onDone} onCancel={() => ref.current?.close()} />
      ) : (
        <ActivityForm entry={entry} date={date} prefs={prefs} colors={colors} onDone={onDone} onCancel={() => ref.current?.close()} />
      )}
    </dialog>
  );
}
