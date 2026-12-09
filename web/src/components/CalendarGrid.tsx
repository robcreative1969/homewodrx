"use client";

// One month, Monday first, as used on History and the monthly Challenge. Tapping a day
// selects it in place (Rob, Dec 8: being taken to another page was disruptive); the page
// shows that day's details under the grid. Future days can't be picked.

const WEEKDAYS = ["M", "T", "W", "T", "F", "S", "S"];

export function CalendarGrid({
  cells,
  today,
  marked,
  selected,
  onSelect,
  labelFor,
}: {
  /** The month's days (YYYY-MM-DD), with null for the blanks before the 1st. */
  cells: (string | null)[];
  today: string;
  /** Days with something logged: filled. */
  marked: (day: string) => boolean;
  selected: string | null;
  onSelect: (day: string) => void;
  /** Screen-reader name for a day, e.g. "Mon, Dec 7: logged". */
  labelFor: (day: string) => string;
}) {
  return (
    <div className="grid grid-cols-7 gap-1 text-center">
      {WEEKDAYS.map((w, i) => (
        <span key={i} className="text-xs text-ink-3" aria-hidden="true">{w}</span>
      ))}
      {cells.map((d, i) => {
        if (!d) return <span key={`b${i}`} />;
        const n = Number(d.slice(8));
        const base = "flex aspect-square items-center justify-center rounded-lg text-sm";
        if (d > today) {
          return (
            <span key={d} className={`${base} text-ink-3`}>
              {n}
              <span className="sr-only"> (coming up)</span>
            </span>
          );
        }
        const on = marked(d);
        const isSelected = selected === d;
        const look = on
          ? "bg-accent font-bold text-accent-ink"
          : d === today
            ? "border-[1.5px] border-ink font-bold text-ink"
            : "border border-line text-ink";
        return (
          <button
            key={d}
            type="button"
            onClick={() => onSelect(d)}
            aria-pressed={isSelected}
            aria-label={labelFor(d)}
            className={`${base} ${look} ${isSelected ? "ring-[2.5px] ring-ink ring-offset-2 ring-offset-surface" : ""}`}
          >
            {n}
          </button>
        );
      })}
    </div>
  );
}
