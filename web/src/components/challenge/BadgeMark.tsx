/**
 * A challenge badge: a round medal with the count in the middle. Earned badges use the
 * accent colour; ones still to earn are outlined, so a member can see what's next.
 */
export function BadgeMark({ count, earned, size = 64 }: { count: number; earned: boolean; size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" aria-hidden="true" className="shrink-0">
      <circle
        cx="32"
        cy="32"
        r="29"
        className={earned ? "fill-accent stroke-accent" : "fill-surface stroke-chip-line"}
        strokeWidth="3"
        strokeDasharray={earned ? undefined : "5 4"}
      />
      <circle cx="32" cy="32" r="22" fill="none" className={earned ? "stroke-accent-ink" : "stroke-line"} strokeWidth="1.5" opacity={earned ? 0.45 : 1} />
      <text
        x="32"
        y="33"
        textAnchor="middle"
        dominantBaseline="central"
        className={`font-mono font-extrabold ${earned ? "fill-accent-ink" : "fill-ink-3"}`}
        fontSize={count > 99 ? 15 : 20}
      >
        {count}
      </text>
    </svg>
  );
}
