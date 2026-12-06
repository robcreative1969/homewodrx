// The timer beep for workout mode and stretch mode, built in the browser (no audio files).
//
// Dec 6 2026: plain 880/1320 Hz tones in our videos were matched by a copyright system
// (generic countdown beeps sound alike everywhere). This beep is our own: a short
// two-partial chirp that slides up into pitch, tuned a little lower than the old one.
// Callers still pass the old pitches (880 count, 1320 go, 1100 next, 660 done); RETUNE
// moves them all together so the high/low pattern people know stays the same.

const RETUNE = 0.89;

export function playBeep(ctx: AudioContext, freq = 880, ms = 180, volume = 0.6) {
  const f = freq * RETUNE;
  const t = ctx.currentTime;
  const end = t + ms / 1000;

  const gain = ctx.createGain();
  gain.gain.setValueAtTime(0, t);
  gain.gain.linearRampToValueAtTime(volume, t + 0.01);
  gain.gain.setValueAtTime(volume, Math.max(t + 0.01, end - 0.03));
  gain.gain.linearRampToValueAtTime(0, end);
  gain.connect(ctx.destination);

  // Main tone: a triangle wave (cuts through gym noise) that slides up into pitch.
  const main = ctx.createOscillator();
  main.type = "triangle";
  main.frequency.setValueAtTime(f * 0.8, t);
  main.frequency.exponentialRampToValueAtTime(f, t + Math.min(0.05, ms / 2000));
  main.connect(gain);

  // A quiet fifth above gives it its own color.
  const fifth = ctx.createOscillator();
  const fifthGain = ctx.createGain();
  fifth.type = "sine";
  fifth.frequency.setValueAtTime(f * 1.2, t);
  fifth.frequency.exponentialRampToValueAtTime(f * 1.5, t + Math.min(0.05, ms / 2000));
  fifthGain.gain.value = 0.25;
  fifth.connect(fifthGain).connect(gain);

  for (const o of [main, fifth]) {
    o.start(t);
    o.stop(end);
  }
}
