import { formatLapTime, isFiniteNumber } from '@/lib/timer-format';

/**
 * Stopwatch state. Elapsed time is `accumulated + (now - startedAt)` while
 * running: it is computed from timestamps, never by counting interval ticks.
 */
export type StopwatchStatus = 'idle' | 'running' | 'paused';

export interface Lap {
  /** 1-based lap number. */
  number: number;
  /** Duration of this lap alone. */
  split: number;
  /** Total elapsed time when the lap was recorded. */
  total: number;
}

export interface StopwatchState {
  status: StopwatchStatus;
  /** When the current running stretch started. */
  startedAt: number | null;
  /** Elapsed time banked before the current running stretch. */
  accumulated: number;
  /** Oldest first. */
  laps: Lap[];
}

export const MAX_LAPS = 999;

export const DEFAULT_STOPWATCH: StopwatchState = { status: 'idle', startedAt: null, accumulated: 0, laps: [] };

export function stopwatchElapsed(state: StopwatchState, now: number): number {
  const running = state.status === 'running' && state.startedAt !== null ? Math.max(0, now - state.startedAt) : 0;
  return state.accumulated + running;
}

/** Starts from zero or resumes after a pause. */
export function startStopwatch(state: StopwatchState, now: number): StopwatchState {
  if (state.status === 'running') return state;
  return { ...state, status: 'running', startedAt: now };
}

export function pauseStopwatch(state: StopwatchState, now: number): StopwatchState {
  if (state.status !== 'running') return state;
  return { ...state, status: 'paused', startedAt: null, accumulated: stopwatchElapsed(state, now) };
}

/** Back to zero; recorded laps are cleared too. */
export function resetStopwatch(): StopwatchState {
  return DEFAULT_STOPWATCH;
}

export function recordLap(state: StopwatchState, now: number): StopwatchState {
  if (state.status !== 'running' || state.laps.length >= MAX_LAPS) return state;
  const total = stopwatchElapsed(state, now);
  const previous = state.laps.at(-1)?.total ?? 0;
  return { ...state, laps: [...state.laps, { number: state.laps.length + 1, split: total - previous, total }] };
}

export function clearLaps(state: StopwatchState): StopwatchState {
  return { ...state, laps: [] };
}

/** Time spent in the lap currently in progress. */
export function currentLapTime(state: StopwatchState, now: number): number {
  return stopwatchElapsed(state, now) - (state.laps.at(-1)?.total ?? 0);
}

/** Lap numbers of the fastest and slowest laps; only meaningful with at least two laps. */
export function lapExtremes(laps: Lap[]): { fastest: number | null; slowest: number | null } {
  if (laps.length < 2) return { fastest: null, slowest: null };
  let fastest = laps[0];
  let slowest = laps[0];
  for (const lap of laps) {
    if (lap.split < fastest.split) fastest = lap;
    if (lap.split > slowest.split) slowest = lap;
  }
  return fastest.split === slowest.split ? { fastest: null, slowest: null } : { fastest: fastest.number, slowest: slowest.number };
}

/** Plain-text table of the laps, for copying. */
export function lapsToText(laps: Lap[]): string {
  const rows = laps.map((lap) => `${lap.number}\t${formatLapTime(lap.split)}\t${formatLapTime(lap.total)}`);
  return ['Lap\tLap time\tTotal', ...rows].join('\n');
}

export function sanitizeStopwatch(raw: unknown): StopwatchState {
  if (typeof raw !== 'object' || raw === null) return DEFAULT_STOPWATCH;
  const source = raw as Record<string, unknown>;
  const accumulated = isFiniteNumber(source.accumulated) && source.accumulated >= 0 ? source.accumulated : 0;
  const laps: Lap[] = [];
  if (Array.isArray(source.laps)) {
    let previous = 0;
    for (const item of source.laps.slice(0, MAX_LAPS)) {
      const total = typeof item === 'object' && item !== null ? (item as Record<string, unknown>).total : undefined;
      if (!isFiniteNumber(total) || total < previous) break;
      laps.push({ number: laps.length + 1, split: total - previous, total });
      previous = total;
    }
  }
  if (source.status === 'running' && isFiniteNumber(source.startedAt)) {
    return { status: 'running', startedAt: source.startedAt, accumulated, laps };
  }
  return accumulated > 0 ? { status: 'paused', startedAt: null, accumulated, laps } : DEFAULT_STOPWATCH;
}
