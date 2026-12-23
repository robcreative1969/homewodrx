"use client";

import { stationAt, stationBeep, stationTimes } from "@/lib/stationTimes";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { playBeep } from "@/lib/beep";
import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from "react";
import { emomGroupLabel, emomGroups, repsForRound, type Session } from "@/lib/session";
import { LogPanel } from "@/components/log/LogPanel";
import { Weight } from "@/components/weights/Weight";
import { repGrid } from "@/lib/log";
import { youtubeEmbed } from "@/lib/youtube";
import { quickStart } from "@/lib/videoStarts";

type Status = "ready" | "countdown" | "running" | "paused" | "done";

const TABATA_WORK = 20;
const TABATA_REST = 10;
const TABATA_ROUNDS = 8;

/**
 * After Next or Back, further taps are ignored for this long, so a double click (or a
 * second click while a mirrored screen catches up) can't skip a movement. Nobody
 * finishes a set this fast (Rob, Dec 1 2026).
 */
const STEP_GUARD_MS = 700;

type FullscreenDoc = Document & { webkitFullscreenElement?: Element | null; webkitExitFullscreen?: () => Promise<void> };
type FullscreenEl = HTMLElement & { webkitRequestFullscreen?: () => Promise<void> };

function onFullscreenChange(cb: () => void) {
  document.addEventListener("fullscreenchange", cb);
  document.addEventListener("webkitfullscreenchange", cb);
  return () => {
    document.removeEventListener("fullscreenchange", cb);
    document.removeEventListener("webkitfullscreenchange", cb);
  };
}
const inFullscreen = () => {
  const doc = document as FullscreenDoc;
  return !!(doc.fullscreenElement ?? doc.webkitFullscreenElement);
};
const fullscreenSupported = () => {
  const el = document.documentElement as FullscreenEl;
  return !!(el.requestFullscreen ?? el.webkitRequestFullscreen) && document.fullscreenEnabled !== false;
};
const never = () => () => {};

function clock(totalSeconds: number) {
  const s = Math.max(0, Math.floor(totalSeconds));
  const m = Math.floor(s / 60);
  return `${String(m).padStart(2, "0")}:${String(s % 60).padStart(2, "0")}`;
}

/** Full-screen, dark timer that walks through a workout (STYLE-GUIDE.md §5). */
export function WorkoutMode({ session }: { session: Session }) {
  const { mode, rows } = session;
  const router = useRouter();
  const warmup = session.warmupThen;
  // Stations: a set time at each station, rest between rounds (Fight Gone Bad style).
  const stationSecs = session.stationSeconds ?? 60;
  const stationRest = session.restSeconds ?? 0;
  const stationRounds = Math.max(1, session.rounds ?? 1);
  // Rest between stations (the First Workout: 40 on, 20 off). None after a round's last station.
  const stationGap = mode === "stations" ? session.stationGap ?? 0 : 0;
  // Each station's length and when it starts in the round. Warm-ups give some moves longer.
  const times = stationTimes(rows, stationSecs, stationGap);
  const stationRound = times.round;
  const capSeconds =
    mode === "tabata"
      ? rows.length * TABATA_ROUNDS * (TABATA_WORK + TABATA_REST)
      : mode === "stations"
        ? stationRounds * stationRound + (stationRounds - 1) * stationRest
        : session.minutes
          ? session.minutes * 60
          : null;
  const rounds = session.rounds ?? (mode === "fortime" ? Math.max(...rows.map((r) => r.reps.length)) : null);

  const [status, setStatus] = useState<Status>("ready");
  const [countdown, setCountdown] = useState(3);
  const [accumulated, setAccumulated] = useState(0); // ms before the current run
  const [startedAt, setStartedAt] = useState<number | null>(null);
  const [now, setNow] = useState(0);
  const [index, setIndex] = useState(0); // movement within the round
  const [round, setRound] = useState(1);
  const [sound, setSound] = useState(true);
  const [finalSeconds, setFinalSeconds] = useState<number | null>(null);
  // The score as logged, which can differ from the timer's (Rob, Dec 18: he typed 110 reps,
  // the Finished screen still showed the timer's 104 until he left).
  const [savedScore, setSavedScore] = useState<string | null>(null);
  // A movement's demo video, opened from the Ready screen for a last look (Rob, Dec 8 2026).
  const [demo, setDemo] = useState<{ id: string; name: string } | null>(null);
  const audio = useRef<AudioContext | null>(null);
  const wakeLock = useRef<{ release: () => Promise<void> } | null>(null);
  const lastBeep = useRef<number>(-1);
  const lastStep = useRef(0);
  // When a finger last worked Next or Back, so the click Android sends after it doesn't count twice.
  const lastTouchStep = useRef(0);
  // Bumped on every Next/Back so the movement card replays its flash.
  const [step, setStep] = useState(0);
  // When the last Next finished the workout: lets "Go back" pick up where it left off.
  const [finishedByNextAt, setFinishedByNextAt] = useState<number | null>(null);
  // Circuits rest between rounds (Rob, Dec 6): after the last movement, Next starts the rest,
  // the screen counts it down and a beep says go. restEnds is in elapsed seconds.
  const circuitRest = mode === "circuit" ? session.restSeconds ?? 0 : 0;
  const [restEnds, setRestEnds] = useState<number | null>(null);
  const lastRestBeep = useRef<number>(-1);
  // Full screen, for a laptop or a TV across the room. Hidden where the browser can't do it (iPhone).
  const canFullscreen = useSyncExternalStore(never, fullscreenSupported, () => false);
  const isFullscreen = useSyncExternalStore(onFullscreenChange, inFullscreen, () => false);

  const elapsed = (accumulated + (status === "running" && startedAt !== null ? now - startedAt : 0)) / 1000;

  const beep = useCallback(
    (freq = 880, ms = 180) => {
      if (!sound || !audio.current) return;
      playBeep(audio.current, freq, ms, 0.6);
    },
    [sound],
  );

  const stop = useCallback(
    (seconds: number) => {
      setFinalSeconds(seconds);
      setStatus("done");
      beep(660, 600);
      wakeLock.current?.release().catch(() => {});
      wakeLock.current = null;
    },
    [beep],
  );

  const finish = () => stop(elapsed);

  // A warm-up hands over to the workout when it ends: the workout's own screen, waiting for Start.
  useEffect(() => {
    if (status === "done" && warmup) router.replace(warmup);
  }, [status, warmup, router]);

  // 3-2-1 before the clock starts. State changes happen in the timer callback.
  useEffect(() => {
    if (status !== "countdown") return;
    beep(880, 150);
    const id = window.setTimeout(() => {
      if (countdown <= 1) {
        beep(1320, 300);
        const t = performance.now();
        setStartedAt(t);
        setNow(t);
        setStatus("running");
      } else {
        setCountdown((c) => c - 1);
      }
    }, 1000);
    return () => window.clearTimeout(id);
  }, [status, countdown, beep]);

  // The running clock: redraws five times a second and handles caps, EMOM minutes,
  // Tabata intervals and the last-three-seconds beeps.
  useEffect(() => {
    if (status !== "running" || startedAt === null) return;
    const id = window.setInterval(() => {
      const t = performance.now();
      setNow(t);
      const el = (accumulated + t - startedAt) / 1000;
      if (capSeconds !== null && el >= capSeconds) {
        stop(capSeconds);
        return;
      }
      if (restEnds !== null) {
        const left = restEnds - el;
        if (left <= 0) {
          setRestEnds(null);
          beep(1320, 300);
        } else {
          const s = Math.ceil(left);
          if (s <= 3 && s !== lastRestBeep.current) beep(880, 120);
          lastRestBeep.current = s;
        }
      }
      const second = Math.floor(el);
      if (second === lastBeep.current) return;
      lastBeep.current = second;
      if (mode === "emom" && second > 0 && second % 60 === 0) beep(1320, 300);
      if (mode === "emom" && second % 60 >= 57) beep(880, 120);
      if (mode === "stations" && second > 0) {
        // A beep at every change: next station, rest, next round.
        const cycle = stationRound + stationRest;
        const within = second % cycle;
        if (stationBeep(times, stationGap, within)) beep(1320, 300);
      }
      if (mode === "tabata") {
        const phase = second % (TABATA_WORK + TABATA_REST);
        if (second > 0 && (phase === 0 || phase === TABATA_WORK)) beep(1320, 300);
      }
      if (capSeconds !== null && capSeconds - second <= 3 && capSeconds - second > 0) beep(880, 120);
    }, 200);
    return () => window.clearInterval(id);
  }, [status, startedAt, accumulated, capSeconds, mode, beep, stop, restEnds]);

  useEffect(
    () => () => {
      wakeLock.current?.release().catch(() => {});
      audio.current?.close().catch(() => {});
    },
    [],
  );

  async function start() {
    // Audio and wake lock need a tap to begin on phones.
    try {
      // iPhones mute website sounds when the silent switch is on unless the page asks to
      // play like a media app.
      const nav = navigator as Navigator & { audioSession?: { type: string } };
      if (nav.audioSession) nav.audioSession.type = "playback";
    } catch {
      // Older browsers: sound follows the silent switch.
    }
    try {
      audio.current ??= new AudioContext();
      await audio.current.resume();
    } catch {
      // No sound on this device.
    }
    try {
      const nav = navigator as Navigator & { wakeLock?: { request: (t: "screen") => Promise<{ release: () => Promise<void> }> } };
      wakeLock.current = (await nav.wakeLock?.request("screen")) ?? null;
    } catch {
      // The screen may dim; the timer keeps time either way.
    }
    setCountdown(3);
    setStatus("countdown");
  }

  function pause() {
    if (status === "running" && startedAt !== null) {
      setAccumulated((a) => a + performance.now() - startedAt);
      setStartedAt(null);
      setStatus("paused");
    } else if (status === "paused") {
      setStartedAt(performance.now());
      setNow(performance.now());
      setStatus("running");
    }
  }

  // Next and Back are for workouts you move through yourself; EMOM and Tabata move on by the clock.
  // Their buttons use touch-action: none (Rob, Dec 13 2026: on an Android tablet a tap sometimes
  // didn't count). A finger that slides a little while tapping can be read as the start of a
  // scroll, which cancels the tap; with no scrolling allowed from the button, every tap counts.
  const manualSteps = mode === "fortime" || mode === "circuit" || mode === "amrap";
  // A warm-up moves on by itself, but Back and Next can skip a stretch or start one over (Rob, Dec 18).
  const warmSteps = !!warmup && mode === "stations";
  const stepButtons = manualSteps || warmSteps;

  /** Warm-ups: put the clock at a number of seconds in, running or paused as it was. */
  function jumpTo(seconds: number) {
    const t = performance.now();
    setAccumulated(seconds * 1000);
    if (status === "running") {
      setStartedAt(t);
      setNow(t);
    }
    lastBeep.current = Math.floor(seconds);
    beep(1320, 200);
  }
  const warmIndex = stationAt(times, elapsed);

  /** True when a step is allowed now; starts the guard against repeat taps. */
  function takeStep() {
    const t = performance.now();
    if (t - lastStep.current < STEP_GUARD_MS) return false;
    lastStep.current = t;
    setStep((s) => s + 1);
    return true;
  }

  function next() {
    if (warmSteps) {
      if ((status !== "running" && status !== "paused") || !takeStep()) return;
      if (warmIndex >= rows.length - 1) return finish();
      return jumpTo(times.starts[warmIndex + 1]);
    }
    if (status !== "running" || !manualSteps || !takeStep()) return;
    // Resting: Next ends the rest early.
    if (restEnds !== null) {
      setRestEnds(null);
      beep(1320, 300);
      return;
    }
    if (index < rows.length - 1) {
      setIndex(index + 1);
      return;
    }
    if (rounds !== null && round >= rounds && (mode === "fortime" || mode === "circuit")) {
      setFinishedByNextAt(performance.now());
      finish();
      return;
    }
    setIndex(0);
    setRound(round + 1);
    beep(1100, 150);
    if (circuitRest) {
      lastRestBeep.current = -1;
      setRestEnds(elapsed + circuitRest);
    }
  }

  const atFirstStep = index === 0 && round === 1;

  // Next and Back act when the finger lifts, not on the browser's click (Rob, Dec 20 2026: on his
  // Android tablet Next still missed taps after touch-action: none). Android turns a press held a
  // little long into "touch and hold" and sends no click at all, and mid-workout presses are often
  // slow ones. Lifting the finger always counts; the click that may follow is ignored. Mouse and
  // keyboard still use the click.
  function stepLift(e: React.PointerEvent<HTMLButtonElement>, action: () => void) {
    if (e.pointerType === "mouse") return;
    lastTouchStep.current = performance.now();
    action();
  }
  function stepClick(action: () => void) {
    if (performance.now() - lastTouchStep.current < 1500) return;
    action();
  }

  /** One movement back. The clock keeps running. */
  function back() {
    if (warmSteps) {
      if ((status !== "running" && status !== "paused") || !takeStep()) return;
      // Like a music player: a few seconds in, Back starts this one over; right at the start, the one before.
      const into = elapsed - times.starts[warmIndex];
      return jumpTo(times.starts[into > 3 || warmIndex === 0 ? warmIndex : warmIndex - 1]);
    }
    if ((status !== "running" && status !== "paused") || !manualSteps || atFirstStep || !takeStep()) return;
    setRestEnds(null);
    if (index > 0) {
      setIndex(index - 1);
    } else {
      setIndex(rows.length - 1);
      setRound(round - 1);
    }
  }

  /** Undo a Next that finished the workout: back on the last movement, clock still counting. */
  function resumeAfterFinish() {
    const at = finishedByNextAt;
    if (at === null || finalSeconds === null) return;
    const t = performance.now();
    setFinishedByNextAt(null);
    lastStep.current = t;
    setAccumulated(finalSeconds * 1000 + (t - at));
    setStartedAt(t);
    setNow(t);
    setFinalSeconds(null);
    setStatus("running");
    setStep((s) => s + 1);
    const nav = navigator as Navigator & { wakeLock?: { request: (t: "screen") => Promise<{ release: () => Promise<void> }> } };
    nav.wakeLock?.request("screen").then((l) => (wakeLock.current = l)).catch(() => {});
  }

  function toggleFullscreen() {
    const doc = document as FullscreenDoc;
    if (doc.fullscreenElement ?? doc.webkitFullscreenElement) {
      (doc.exitFullscreen?.bind(doc) ?? doc.webkitExitFullscreen?.bind(doc))?.()?.catch(() => {});
    } else {
      const el = document.documentElement as FullscreenEl;
      (el.requestFullscreen?.bind(el) ?? el.webkitRequestFullscreen?.bind(el))?.()?.catch(() => {});
    }
  }

  // Keyboard on a laptop: Space or → for Next, ← for Back, P to pause, F for full screen.
  // The latest handlers are read through a ref so the listener is added once.
  const keys = useRef({ next, back, pause, toggleFullscreen });
  useEffect(() => {
    keys.current = { next, back, pause, toggleFullscreen };
  });
  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (e.metaKey || e.ctrlKey || e.altKey || e.repeat) return;
      const target = e.target instanceof Element ? e.target : null;
      // A focused button already answers Space and Enter itself.
      if (target?.closest("button, a, input, textarea, select, [contenteditable]")) {
        if (e.key === " " || e.key === "Enter") return;
      }
      if (e.key === " " || e.key === "ArrowRight") keys.current.next();
      else if (e.key === "ArrowLeft") keys.current.back();
      else if (e.key === "p" || e.key === "P") keys.current.pause();
      else if (e.key === "f" || e.key === "F") keys.current.toggleFullscreen();
      else return;
      e.preventDefault();
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  // What is happening right now.
  let current: (typeof rows)[number] | undefined = rows[index];
  let upNext: (typeof rows)[number] | undefined = rows[index + 1] ?? rows[0];
  let clockLabel = "Elapsed";
  let clockValue = clock(elapsed);
  let phaseNote: string | null = null;
  // EMOM minutes with two movements: everything due this minute, and the next minute's names.
  let nowGroup: (typeof rows)[number][] | null = null;
  let upNextName: string | undefined;
  const resting = restEnds !== null && status !== "done";
  if (resting) {
    // No "Now" card while resting; what's first when the next round starts.
    current = undefined;
    upNext = rows[0];
    clockLabel = `Rest · round ${round}${rounds ? ` of ${rounds}` : ""} next`;
    clockValue = clock(Math.ceil(restEnds - elapsed));
    phaseNote = `Total ${clock(elapsed)} · Next skips the rest`;
  } else if (mode === "amrap" && capSeconds) {
    clockLabel = "Remaining";
    clockValue = clock(capSeconds - elapsed);
  } else if (mode === "emom") {
    const minute = Math.floor(elapsed / 60);
    const groups = emomGroups(rows);
    const g = groups[minute % groups.length];
    const n = groups[(minute + 1) % groups.length];
    current = g[0];
    upNext = n[0];
    if (g.length > 1) nowGroup = g;
    if (n.length > 1) upNextName = n.map((r) => r.name).join(" + ");
    clockLabel = `Minute ${Math.min(minute + 1, session.minutes ?? minute + 1)} of ${session.minutes ?? "?"}`;
    clockValue = clock(60 - (elapsed % 60));
  } else if (mode === "stations") {
    const cycle = stationRound + stationRest;
    const roundIdx = Math.min(stationRounds - 1, Math.floor(elapsed / cycle));
    const within = elapsed - roundIdx * cycle;
    const st = stationAt(times, within);
    const into = within - times.starts[st];
    if (within < stationRound && into >= times.lengths[st]) {
      // The short rest between two stations: what's next, counting down.
      current = undefined;
      upNext = rows[st + 1];
      clockLabel = `Rest · ${st + 2} of ${rows.length} next`;
      clockValue = clock(times.lengths[st] + stationGap - into);
      phaseNote = "Rest";
    } else if (within < stationRound) {
      current = rows[st];
      upNext = rows[st + 1] ?? (roundIdx < stationRounds - 1 ? rows[0] : undefined);
      // One station is a plain interval timer (/timer/interval): talk about work, not stations.
      clockLabel = warmup ? `Warm-up · ${st + 1} of ${rows.length}` : rows.length === 1 ? `Work · round ${roundIdx + 1} of ${stationRounds}` : `Station ${st + 1} of ${rows.length} · round ${roundIdx + 1} of ${stationRounds}`;
      clockValue = clock(times.lengths[st] - into);
      if (rows[st + 1] && stationGap) phaseNote = `Then rest ${clock(stationGap)}`;
      else if (!rows[st + 1]) phaseNote = warmup ? "Then the workout" : roundIdx < stationRounds - 1 ? (stationRest ? `Then rest ${clock(stationRest)}` : null) : rows.length === 1 ? "Last round" : "Last station";
    } else {
      // Resting: no "Now" card, just what's first when the next round starts.
      current = undefined;
      upNext = rows[0];
      clockLabel = `Rest · round ${roundIdx + 2} of ${stationRounds} next`;
      clockValue = clock(cycle - within);
      phaseNote = "Rest";
    }
  } else if (mode === "tabata") {
    const interval = TABATA_WORK + TABATA_REST;
    const block = Math.floor(elapsed / interval);
    const within = elapsed % interval;
    const working = within < TABATA_WORK;
    current = rows[Math.floor(block / TABATA_ROUNDS)] ?? rows[rows.length - 1];
    upNext = working ? current : rows[Math.floor((block + 1) / TABATA_ROUNDS)] ?? current;
    clockLabel = `${working ? "Work" : "Rest"} · round ${(block % TABATA_ROUNDS) + 1} of ${TABATA_ROUNDS}`;
    clockValue = clock(working ? TABATA_WORK - within : interval - within);
    phaseNote = working ? null : "Rest";
  } else if (capSeconds) {
    phaseNote = `Time cap ${clock(capSeconds)}`;
  }
  // For Time and circuits end after the last round: nothing comes after its last movement
  // (Rob, Dec 9: the Dec 8 timer showed KB swings as next on the final set of jump squats).
  const finalMove = !resting && rounds !== null && round >= rounds && index === rows.length - 1 && (mode === "fortime" || mode === "circuit");
  if (finalMove) {
    upNext = undefined;
    phaseNote = phaseNote ? `Last movement · ${phaseNote}` : "Last movement";
  }

  const readyGroups = mode === "emom" ? emomGroups(rows) : [];
  const repsNow = current ? repsForRound(current, round) : "";
  const roundsDone = round - 1;
  const repsIntoRound = rows.slice(0, index).reduce((sum, r) => sum + (Number(repsForRound(r, round)) || 0), 0);

  return (
    <div className="workout-mode fixed inset-0 z-50 flex flex-col overflow-y-auto bg-ground text-ink">
      <div className="mx-auto flex w-full max-w-xl flex-1 flex-col gap-5 px-4 pt-4 pb-[max(24px,env(safe-area-inset-bottom))] big:max-w-6xl big:gap-4 big:px-8 short:max-w-none short:gap-2 short:px-[max(16px,env(safe-area-inset-left),env(safe-area-inset-right))] short:pt-2 short:pb-[max(8px,env(safe-area-inset-bottom))]">
        <div className="flex items-center justify-between">
          <Link href={session.backHref} aria-label="Close workout mode" className="flex h-11 w-11 items-center justify-center rounded-xl bg-surface text-ink">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
              <path d="M6 6l12 12M18 6 6 18" />
            </svg>
          </Link>
          <div className="flex flex-col items-center text-center">
            <span className="text-lg font-extrabold big:text-2xl">{session.name}</span>
            <span className="text-[13px] text-ink-3 big:text-base">{session.subtitle}</span>
          </div>
          <div className="flex gap-2">
            {canFullscreen ? (
              <button
                type="button"
                onClick={toggleFullscreen}
                aria-label={isFullscreen ? "Leave full screen" : "Full screen"}
                title={isFullscreen ? "Leave full screen (F)" : "Full screen (F)"}
                className="hidden h-11 w-11 items-center justify-center rounded-xl bg-surface text-ink sm:flex"
              >
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  {isFullscreen ? <path d="M9 4v5H4M15 4v5h5M9 20v-5H4M15 20v-5h5" /> : <path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5" />}
                </svg>
              </button>
            ) : null}
            <button
              type="button"
              onClick={() => setSound((s) => !s)}
              aria-label={sound ? "Turn sound off" : "Turn sound on"}
              aria-pressed={sound}
              className="flex h-11 w-11 items-center justify-center rounded-xl bg-surface text-ink"
            >
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M11 5 6 9H3v6h3l5 4V5Z" />
                {sound ? <path d="M15.5 8.5a5 5 0 0 1 0 7M18.5 5.5a9 9 0 0 1 0 13" /> : <path d="m16 9 5 6M21 9l-5 6" />}
              </svg>
            </button>
          </div>
        </div>

        {status === "done" && warmup ? (
          <div className="flex flex-1 flex-col items-center justify-center gap-3 text-center" aria-live="polite">
            <span className="text-[13px] font-semibold tracking-[2px] text-ink-3 uppercase">Warm-up done</span>
            <span className="text-2xl font-extrabold">Opening the workout…</span>
          </div>
        ) : status === "done" ? (
          <div className="flex flex-1 flex-col items-center justify-center gap-4 text-center">
            <span className="text-[13px] font-semibold tracking-[2px] text-ink-3 uppercase">Finished</span>
            {savedScore ? (
              <span className="font-mono text-5xl font-extrabold">{savedScore}</span>
            ) : mode === "amrap" ? (
              <span className="font-mono text-5xl font-extrabold">
                {roundsDone} {roundsDone === 1 ? "round" : "rounds"}{repsIntoRound ? ` + ${repsIntoRound} reps` : ""}
              </span>
            ) : (
              <span className="font-mono text-7xl font-extrabold tracking-tighter">{clock(finalSeconds ?? elapsed)}</span>
            )}
            {session.log ? (
              <div className={`w-full text-left ${mode === "emom" || mode === "tabata" || mode === "stations" ? "max-w-sm sm:max-w-3xl" : "max-w-sm"}`}>
                <LogPanel
                  target={session.log}
                  grid={repGrid(mode, rows.map((r) => ({ name: r.name, reps: r.reps.join("-"), minute: r.minute })), session.minutes, session.scoring, { rounds, seconds: session.stationSeconds })}
                  heading="Log this workout"
                  next={session.backHref}
                  scoreless={session.scoreless}
                  onSaved={setSavedScore}
                  prefill={
                    session.log.score === "time"
                      ? { seconds: finalSeconds ?? elapsed }
                      : session.log.score === "rounds"
                        ? { rounds: roundsDone, reps: repsIntoRound }
                        : undefined
                  }
                />
              </div>
            ) : (
              <p className="m-0 max-w-sm text-ink-2">Write it down, so you know what to beat next time.</p>
            )}
            {finishedByNextAt !== null ? (
              <button
                type="button"
                onClick={resumeAfterFinish}
                className="h-12 w-full max-w-sm touch-manipulation rounded-[14px] border border-line bg-transparent font-semibold text-ink active:scale-[0.98]"
              >
                Not done? Go back to the last movement
              </button>
            ) : null}
            <Link href={session.backHref} className="flex h-14 w-full max-w-sm items-center justify-center rounded-2xl bg-accent text-lg font-bold text-accent-ink no-underline">
              Back to the workout
            </Link>
          </div>
        ) : (
          // Sideways phone: clock and movement on the left, what's next and the buttons on the right.
          <div className="flex flex-1 flex-col gap-5 big:gap-4 short:grid short:grid-cols-2 short:grid-rows-[auto_1fr] short:gap-x-4 short:gap-y-2">
            <div className="flex flex-col items-center gap-1 pt-3 big:pt-0 short:col-start-1 short:row-start-1 short:pt-0" aria-live="polite">
              <span className="text-[13px] font-semibold tracking-[2px] text-ink-3 uppercase big:text-xl">
                {status === "countdown" ? "Get ready" : status === "paused" ? "Paused" : status === "ready" ? `Ready · ${clockLabel}` : clockLabel}
              </span>
              <span className={`font-mono text-[88px] leading-none font-extrabold tracking-[-3px] tabular-nums sm:text-[112px] big:tracking-[-0.04em] short:text-[min(72px,20vh)] ${status === "ready" ? "big:text-[min(12vw,15vh)]" : "big:text-[min(18vw,23vh)]"}`}>
                {status === "countdown" ? countdown : clockValue}
              </span>
              {rounds && rounds <= 12 && manualSteps ? (
                <div className="mt-2.5 flex gap-1.5" aria-hidden="true">
                  {Array.from({ length: rounds }, (_, i) => (
                    <span key={i} className={`h-1.5 w-10 rounded-full ${i < round - 1 ? "bg-accent" : i === round - 1 ? "bg-accent opacity-55" : "bg-line"}`} />
                  ))}
                </div>
              ) : null}
              {manualSteps ? (
                <span className="mt-1 text-sm text-ink-2 big:text-xl">
                  Round {round}
                  {rounds ? ` of ${rounds}` : ""}
                  {rows.length > 1 ? ` · Movement ${index + 1} of ${rows.length}` : ""}
                </span>
              ) : null}
              {phaseNote ? <span className="text-sm text-ink-2 big:text-xl">{phaseNote}</span> : null}
            </div>

            {/* Big screens: the movement and what's next side by side, so it all fits a laptop. */}
            <div className="flex flex-col gap-5 big:grid big:grid-cols-[minmax(0,3fr)_minmax(0,1fr)] big:gap-4 short:contents">
            {nowGroup && status !== "ready" ? (
              <div className="flex flex-col gap-3 rounded-[20px] bg-surface px-5 py-5 big:gap-4 big:px-8 big:py-6 short:col-start-1 short:row-start-2 short:gap-1.5 short:self-start short:py-3">
                <span className="text-[13px] font-semibold tracking-[2px] text-accent-text uppercase big:text-lg">Now · both, back to back</span>
                {nowGroup.map((r) => {
                  const reps = repsForRound(r, round);
                  return (
                    <div key={r.name} className="flex flex-col gap-0.5">
                      <span className="text-[26px] leading-tight font-extrabold big:text-[min(4vw,6vh)] short:text-[22px]">
                        {reps ? <span className="mr-2.5 font-mono">{reps.replace(/\s*reps$/, "")}</span> : null}
                        {r.name}
                      </span>
                      {r.load ? <span className="font-mono text-[15px] text-ink-2 big:text-2xl"><Weight text={r.load} hint={r.name} /></span> : null}
                      {r.scale ? <span className="text-sm text-ink-2 big:text-xl">{r.scale}</span> : null}
                      {r.swap ? <span className="text-sm text-ink-2 big:text-xl">{r.swap}</span> : null}
                    </div>
                  );
                })}
              </div>
            ) : current && status !== "ready" ? (
              // Keyed on the step so the card flashes each time Next or Back lands.
              <div key={step} className="step-flash flex flex-col gap-1.5 rounded-[20px] bg-surface px-5 py-5 big:gap-2 big:px-8 big:py-6 short:col-start-1 short:row-start-2 short:gap-1 short:self-start short:py-3">
                <span className="text-[13px] font-semibold tracking-[2px] text-accent-text uppercase big:text-lg">Now</span>
                <div className="flex items-baseline gap-3.5 big:gap-6">
                  {repsNow && /^\d+$/.test(repsNow) ? (
                    <>
                      <span className="font-mono text-[60px] leading-none font-extrabold big:text-[min(9vw,11vh)] short:text-[44px]">{repsNow}</span>
                      <span className="text-[28px] leading-tight font-extrabold big:text-[min(4.5vw,7vh)]">{current.name}</span>
                    </>
                  ) : (
                    <span className="text-[28px] leading-tight font-extrabold big:text-[min(4.5vw,7vh)]">
                      {repsNow ? <span className="mr-2 font-mono">{repsNow}</span> : null}
                      {current.name}
                    </span>
                  )}
                </div>
                {current.load ? <span className="font-mono text-[15px] text-ink-2 big:text-2xl"><Weight text={current.load} hint={current.name} /></span> : null}
                {current.scale ? <span className="text-[15px] text-ink-2 big:text-2xl">{current.scale}</span> : null}
                {current.swap ? <span className="text-[15px] text-ink-2 big:text-2xl">{current.swap}</span> : null}
              </div>
            ) : null}

            {status !== "ready" && upNext && rows.length > 1 && mode !== "tabata" ? (
              <div className="flex items-center justify-between rounded-2xl border border-line px-4 py-3.5 big:flex-col big:items-start big:justify-center big:gap-2 big:px-6 short:col-start-2 short:row-start-1 short:self-start short:py-2.5">
                <span className="text-sm text-ink-3 big:text-xl">Up next</span>
                <span className="font-bold big:text-3xl">{upNextName ?? upNext.name}</span>
              </div>
            ) : null}
            </div>

            {status === "ready" ? (
              // Before the start: the whole workout, big enough to read from across the room.
              <div className="flex flex-col gap-3 short:col-start-2 short:row-span-2 short:row-start-1">
                <ol className="m-0 flex list-none flex-col gap-1 p-0 big:grid big:grid-cols-2 big:gap-2">
                  {rows.map((r, i) => (
                    <li key={`${r.name}-${i}`} className={`relative flex flex-col rounded-2xl px-4 py-2.5 sm:flex-row sm:items-baseline sm:justify-between sm:gap-3 big:px-8 big:py-4 ${r.videoId ? "pr-24 big:pr-32" : ""} ${i === 0 ? "bg-surface" : "big:bg-surface/40"}`}>
                      {r.videoId ? (
                        <button
                          type="button"
                          onClick={() => setDemo({ id: r.videoId!, name: r.name })}
                          aria-label={`Watch the ${r.name} demo`}
                          className="absolute top-2.5 right-3 flex h-9 items-center gap-1.5 rounded-full border border-line bg-ground px-3 text-sm font-semibold text-ink big:top-4 big:right-5 big:h-11 big:px-4 big:text-base"
                        >
                          <svg width="12" height="12" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M7 4.5v15l13-7.5z" /></svg>
                          Demo
                        </button>
                      ) : null}
                      <span className="flex flex-col">
                        {mode === "emom" && r.minute && readyGroups.findIndex((g) => g[0] === r) >= 0 ? (
                          <span className="text-xs font-bold tracking-wider text-ink-2 uppercase big:text-base">
                            {emomGroupLabel(readyGroups.findIndex((g) => g[0] === r), readyGroups.length)}
                          </span>
                        ) : null}
                        <span className="text-xl font-bold big:text-4xl">
                          <span className="mr-2.5 font-mono text-accent-text">{r.reps.join("-")}</span>
                          {r.name}
                        </span>
                        {r.scale ? <span className="text-sm text-ink-2 big:text-xl">{r.scale}</span> : null}
                        {r.swap ? <span className="text-sm text-ink-2 big:text-xl">{r.swap}</span> : null}
                      </span>
                      {r.load ? <span className="font-mono text-[15px] text-ink-2 sm:shrink-0 big:text-2xl"><Weight text={r.load} hint={r.name} /></span> : null}
                    </li>
                  ))}
                </ol>
                {demo ? <DemoDialog id={demo.id} name={demo.name} onClose={() => setDemo(null)} /> : null}
                <p className="m-0 text-center text-sm text-ink-2 big:text-lg">
                  {mode === "amrap" && `As many rounds as possible in ${session.minutes} minutes. Tap Next as you finish each movement.`}
                  {mode === "emom" && (readyGroups.some((g) => g.length > 1) ? `Every minute on the minute for ${session.minutes} minutes. Do both movements in that minute back to back, then rest. The screen moves on by itself.` : `Every minute on the minute for ${session.minutes} minutes. The screen moves on by itself.`)}
                  {mode === "tabata" && "20 seconds of work, 10 seconds of rest, 8 rounds per movement."}
                  {mode === "stations" && rows.length === 1 &&
                    `${stationSecs} seconds of work${stationRest && stationRounds > 1 ? `, ${stationRest} seconds of rest` : ""}, ${stationRounds} ${stationRounds === 1 ? "round" : "rounds"}. A beep marks every change.`}
                  {warmup && `${rows.length} moves, ${stationSecs} seconds each${times.lengths.some((s) => s > stationSecs) ? " (a minute for the longer ones)" : ""}, back to back. The screen moves on by itself. When it ends, the workout timer opens and waits for you.`}
                  {mode === "stations" && rows.length > 1 && !warmup && stationGap > 0 &&
                    `${stationSecs} seconds of work, ${stationGap} seconds of rest, then the next move. ${stationRounds} ${stationRounds === 1 ? "round" : "rounds"}. Go at your own pace; the screen moves on by itself.`}
                  {mode === "stations" && rows.length > 1 && !warmup && !stationGap &&
                    `${stationSecs === 60 ? "1 minute" : `${stationSecs} seconds`} at each station for max reps, then the next on the beep.${stationRest && stationRounds > 1 ? ` Rest ${stationRest % 60 === 0 ? `${stationRest / 60} minute${stationRest === 60 ? "" : "s"}` : `${stationRest} seconds`} between rounds.` : ""} ${stationRounds} ${stationRounds === 1 ? "round" : "rounds"}. The screen moves on by itself.`}
                  {mode === "fortime" && "Tap Next as you finish each movement. The clock stops after the last one."}
                  {mode === "circuit" &&
                    (circuitRest
                      ? `Tap Next as you finish each movement. After each round the screen counts down ${circuitRest === 60 ? "a minute" : `${circuitRest} seconds`} of rest and beeps when it's time to go. The clock stops after the last one.`
                      : "Tap Next as you finish each movement. The clock stops after the last one.")}
                </p>
              </div>
            ) : null}

            {status === "ready" ? (
              // Stays in reach on a small phone even when the list runs long.
              <div className="sticky bottom-0 mt-auto flex gap-2.5 bg-ground pt-2 short:static short:col-start-1 short:row-start-2 short:self-end">
                {/* Every workout can start with its matched warm-up (Rob, Dec 9 2026). */}
                {session.warmupHref ? (
                  <Link
                    href={session.warmupHref}
                    className="flex h-16 shrink-0 touch-manipulation items-center justify-center rounded-2xl border-[1.5px] border-ink px-5 text-lg font-bold text-ink no-underline big:h-20 big:text-2xl"
                  >
                    Warm up first
                  </Link>
                ) : null}
                <button
                  type="button"
                  onClick={start}
                  autoFocus
                  className="h-16 w-full min-w-0 flex-1 touch-manipulation rounded-2xl bg-accent text-xl font-bold text-accent-ink transition-transform active:scale-[0.97] big:h-20 big:text-2xl"
                >
                  Start
                </button>
              </div>
            ) : (
            <div className={`mt-auto flex flex-col gap-2.5 short:col-start-2 short:row-start-2 short:gap-2 short:self-end ${stepButtons ? "big:grid big:grid-cols-[1fr_2fr_1fr_1fr]" : ""}`}>
              {stepButtons ? (
                <div className="grid grid-cols-[1fr_2fr] gap-2.5 big:contents">
                  <button
                    type="button"
                    onPointerUp={(e) => stepLift(e, back)}
                    onClick={() => stepClick(back)}
                    onContextMenu={(e) => e.preventDefault()}
                    disabled={(status !== "running" && status !== "paused") || (!warmSteps && atFirstStep)}
                    title={warmSteps ? "Start this one over, or tap again for the one before (←)" : "Back one movement (←)"}
                    className="h-16 touch-none select-none rounded-2xl bg-surface text-lg font-bold text-ink transition-transform active:scale-[0.97] active:brightness-125 disabled:opacity-50 big:h-20 big:text-xl short:h-14"
                  >
                    Back
                  </button>
                  <button
                    type="button"
                    onPointerUp={(e) => stepLift(e, next)}
                    onClick={() => stepClick(next)}
                    onContextMenu={(e) => e.preventDefault()}
                    disabled={warmSteps ? status !== "running" && status !== "paused" : status !== "running"}
                    title={warmSteps ? "Skip to the next one (Space or →)" : finalMove ? "Finish the workout (Space or →)" : "Next movement (Space or →)"}
                    className="h-16 touch-none select-none rounded-2xl bg-accent text-lg font-bold text-accent-ink transition-transform active:scale-[0.97] active:brightness-90 disabled:opacity-50 big:h-20 big:text-2xl short:h-14"
                  >
                    {warmSteps ? (warmIndex >= rows.length - 1 ? "Done" : "Next") : resting ? "Skip rest" : finalMove ? "Done" : "Next movement"}
                  </button>
                </div>
              ) : null}
              <div className={`grid grid-cols-2 gap-2.5 ${stepButtons ? "big:contents" : ""}`}>
                <button
                  type="button"
                  onClick={pause}
                  disabled={status === "countdown"}
                  title="Pause (P)"
                  className="h-14 touch-manipulation rounded-2xl bg-surface text-lg font-bold text-ink transition-transform active:scale-[0.97] disabled:opacity-50 big:h-20 big:text-xl short:h-12"
                >
                  {status === "paused" ? "Resume" : "Pause"}
                </button>
                <button
                  type="button"
                  onClick={finish}
                  disabled={status === "countdown"}
                  className="h-14 touch-manipulation rounded-2xl border border-line bg-transparent font-semibold text-ink transition-transform active:scale-[0.97] disabled:opacity-50 big:h-20 big:text-xl short:h-12"
                >
                  {warmup ? "Skip to workout" : "Finish"}
                </button>
              </div>
              {stepButtons ? (
                <p className="m-0 hidden text-center text-sm text-ink-3 big:col-span-4 [@media(min-width:1100px)_and_(min-height:780px)]:block">
                  Keys: Space or → next, ← back, P pause{canFullscreen ? ", F full screen" : ""}
                </p>
              ) : null}
            </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

/** A movement's demo video over the Ready screen. Closing it (×, Esc or the backdrop) changes nothing else. */
function DemoDialog({ id, name, onClose }: { id: string; name: string; onClose: () => void }) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const d = ref.current;
    if (d && !d.open) d.showModal();
    return () => d?.close();
  }, []);
  return (
    <dialog
      ref={ref}
      aria-label={`${name} demo`}
      onClose={onClose}
      onClick={(e) => {
        if (e.target === e.currentTarget) e.currentTarget.close();
      }}
      className="m-auto w-[min(56rem,calc(100%-2rem))] rounded-2xl bg-surface p-0 text-ink backdrop:bg-black/75"
    >
      <div className="flex items-center justify-between gap-3 px-4 py-3">
        <span className="text-lg font-bold">{name}</span>
        <button
          type="button"
          onClick={() => ref.current?.close()}
          aria-label="Close the demo"
          className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-ground text-ink"
        >
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
            <path d="M6 6l12 12M18 6 6 18" />
          </svg>
        </button>
      </div>
      <div className="aspect-video w-full bg-black">
        <iframe
          src={youtubeEmbed(id, quickStart(id))}
          title={`${name} demo video`}
          allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
          allowFullScreen
          className="h-full w-full border-0"
        />
      </div>
    </dialog>
  );
}
