"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { deleteMember } from "./actions";

/** Delete with a confirm step: type the username, so a slip of the finger can't remove someone. */
export function DeleteMember({ id, username, goTo }: { id: string; username: string | null; goTo?: string }) {
  const router = useRouter();
  const name = username ?? "";
  const [open, setOpen] = useState(false);
  const [typed, setTyped] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (!open) {
    return (
      <button type="button" onClick={() => setOpen(true)} className="min-h-9 rounded-lg px-2 text-sm font-semibold text-accent-text">
        Delete
      </button>
    );
  }

  const ready = name ? typed === name : typed === "DELETE";
  return (
    <div className="flex flex-col items-end gap-1.5">
      <span className="text-xs text-ink-2">
        Deletes the account and everything in it. Type <b>{name || "DELETE"}</b> to confirm.
      </span>
      <div className="flex items-center gap-1.5">
        <input
          aria-label={`Type ${name || "DELETE"} to confirm`}
          value={typed}
          onChange={(e) => setTyped(e.target.value)}
          className="h-9 w-36 rounded-lg border-[1.5px] border-chip-line bg-surface px-2 text-sm text-ink"
        />
        <button
          type="button"
          disabled={!ready || busy}
          onClick={async () => {
            setBusy(true);
            setError(null);
            const problem = await deleteMember(id);
            setBusy(false);
            if (problem) setError(problem);
            else if (goTo) router.push(goTo);
          }}
          className="h-9 rounded-lg bg-accent px-3 text-sm font-bold text-accent-ink disabled:opacity-50"
        >
          {busy ? "Deleting…" : "Delete"}
        </button>
        <button type="button" onClick={() => { setOpen(false); setTyped(""); setError(null); }} className="h-9 rounded-lg px-2 text-sm font-semibold text-ink-2">
          Cancel
        </button>
      </div>
      {error ? <span role="alert" className="text-xs font-semibold text-accent-text">{error}</span> : null}
    </div>
  );
}
