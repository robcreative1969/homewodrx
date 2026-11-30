/**
 * A challenge badge: a round medal with the challenge's tag ("DEC ’26") over the count.
 * Earned badges use the accent colour; ones still to earn are outlined, so a member can
 * see what's next.
 */
export function BadgeMark({ count, tag, earned, size = 64 }: { count: number; tag: string; earned: boolean; size?: number }) {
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
      <circle cx="32" cy="32" r="23" fill="none" className={earned ? "stroke-accent-ink" : "stroke-line"} strokeWidth="1.5" opacity={earned ? 0.45 : 1} />
      <text x="32" y="22" textAnchor="middle" dominantBaseline="central" className={`font-sans font-bold ${earned ? "fill-accent-ink" : "fill-ink-3"}`} fontSize="7.5" letterSpacing="0.4">
        {tag}
      </text>
      <text
        x="32"
        y="37"
        textAnchor="middle"
        dominantBaseline="central"
        className={`font-mono font-extrabold ${earned ? "fill-accent-ink" : "fill-ink-3"}`}
        fontSize={count > 99 ? 14 : 19}
      >
        {count}
      </text>
    </svg>
  );
}
