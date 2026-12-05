import type { TimerFormat } from "@/lib/timerOptions";

// The start form for one timer format. A plain GET form to /timer/go, so it works before
// any script loads.

const input = "h-12 w-full rounded-xl border-[1.5px] border-chip-line bg-surface px-3.5 text-base text-ink";
const label = "flex flex-col gap-1.5 text-sm font-bold";

function Fields({ t }: { t: TimerFormat }) {
  if (t.mode === "tabata") {
    return (
      <label className={label}>
        Exercises
        <select name="blocks" defaultValue="1" className={input}>
          {[1, 2, 3, 4, 5, 6, 7, 8].map((n) => <option key={n} value={n}>{n} ({n * 4} min)</option>)}
        </select>
      </label>
    );
  }
  if (t.mode === "interval") {
    return (
      <div className="grid grid-cols-3 gap-2">
        <label className={label}>
          Work (sec)
          <input name="work" type="number" inputMode="numeric" min="5" max="600" defaultValue={40} className={input} />
        </label>
        <label className={label}>
          Rest (sec)
          <input name="rest" type="number" inputMode="numeric" min="0" max="600" defaultValue={20} className={input} />
        </label>
        <label className={label}>
          Rounds
          <input name="rounds" type="number" inputMode="numeric" min="1" max="50" defaultValue={10} className={input} />
        </label>
      </div>
    );
  }
  return (
    <label className={label}>
      {t.mode === "fortime" ? "Time cap (minutes)" : "Minutes"}
      <input name="min" type="number" inputMode="numeric" min="1" max="90" defaultValue={t.mode === "fortime" ? 20 : t.mode === "emom" ? 10 : 12} className={input} />
    </label>
  );
}

export function TimerForm({ t, submitLabel }: { t: TimerFormat; submitLabel?: string }) {
  return (
    <form action="/timer/go" className="flex flex-col gap-3">
      <input type="hidden" name="mode" value={t.mode} />
      <Fields t={t} />
      <button type="submit" className="h-12 rounded-xl bg-accent font-bold text-accent-ink">{submitLabel ?? `Start ${t.label}`}</button>
    </form>
  );
}
