// When each station of a round starts and ends. Warm-ups give some moves a full minute, so
// the lengths can differ. No server imports, so the tests can load it.

export type StationTimes = { lengths: number[]; starts: number[]; round: number };

export function stationTimes(rows: { seconds?: number }[], seconds: number, gap: number): StationTimes {
  const lengths = rows.map((r) => r.seconds ?? seconds);
  const starts: number[] = [];
  let at = 0;
  for (const length of lengths) {
    starts.push(at);
    at += length + gap;
  }
  return { lengths, starts, round: at - gap };
}

/** Which station is on at this many seconds into the round. */
export function stationAt(times: StationTimes, seconds: number) {
  return Math.max(0, times.starts.filter((s) => s <= seconds).length - 1);
}

/** True on the seconds that beep: each start, each end when there's rest between, and the round's end. */
export function stationBeep(times: StationTimes, gap: number, second: number) {
  return second === times.round || times.starts.includes(second) || (gap > 0 && times.starts.some((s, i) => s + times.lengths[i] === second));
}
