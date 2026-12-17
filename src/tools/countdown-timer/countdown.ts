import { HOUR, MINUTE, SECOND, clamp, isFiniteNumber } from '@/lib/timer-format';

/**
 * Countdown state. Time is never counted tick by tick: a running countdown
 * stores the absolute timestamp it ends at, and the remaining time is always
 * `endsAt - now`. This keeps it exact when the tab is in the background, the
 * browser throttles timers, or the page is reloaded.
 */
export type CountdownStatus = 'idle' | 'running' | 'paused' | 'finished';

export interface CountdownState {
  /** Selected duration in ms; Reset returns to it. */
  duration: number;
  /** Length of the current run: the duration plus any time added with "+1 min". */
  total: number;
  status: CountdownStatus;
  /** Absolute end time while running. */
  endsAt: number | null;
  /** Remaining ms while idle or paused (0 once finished). */
  remaining: number;
  /** When the countdown reached zero. */
  finishedAt: number | null;
}

export const COUNTDOWN_PRESETS = [1, 3, 5, 10, 15, 20, 30, 60].map((minutes) => minutes * MINUTE);
export const MIN_COUNTDOWN = SECOND;
export const MAX_COUNTDOWN = 99 * HOUR + 59 * MINUTE + 59 * SECOND;

export const DEFAULT_COUNTDOWN: CountdownState = {
  duration: 5 * MINUTE,
  total: 5 * MINUTE,
  status: 'idle',
  endsAt: null,
  remaining: 5 * MINUTE,
  finishedAt: null,
};

export function countdownRemaining(state: CountdownState, now: number): number {
  if (state.status === 'running' && state.endsAt !== null) return Math.max(0, state.endsAt - now);
  return state.status === 'finished' ? 0 : state.remaining;
}

/** Fraction of the current run still left, from 1 (full) to 0. */
export function countdownFraction(state: CountdownState, now: number): number {
  return state.total > 0 ? clamp(countdownRemaining(state, now) / state.total, 0, 1) : 0;
}

/** Sets a new duration and stops the countdown. */
export function setCountdownDuration(state: CountdownState, duration: number): CountdownState {
  const safe = clamp(Math.round(duration / SECOND) * SECOND, MIN_COUNTDOWN, MAX_COUNTDOWN);
  return { ...state, duration: safe, total: safe, status: 'idle', endsAt: null, remaining: safe, finishedAt: null };
}

/** Starts (from the full duration), resumes (from the paused time) or restarts after it finished. */
export function startCountdown(state: CountdownState, now: number): CountdownState {
  if (state.status === 'running') return state;
  if (state.status === 'paused') return { ...state, status: 'running', endsAt: now + state.remaining, finishedAt: null };
  return { ...state, status: 'running', total: state.duration, endsAt: now + state.duration, remaining: state.duration, finishedAt: null };
}

export function pauseCountdown(state: CountdownState, now: number): CountdownState {
  if (state.status !== 'running' || state.endsAt === null) return state;
  return { ...state, status: 'paused', endsAt: null, remaining: Math.max(0, state.endsAt - now) };
}

/** Stops the countdown and returns to the full selected duration. */
export function resetCountdown(state: CountdownState): CountdownState {
  return { ...state, total: state.duration, status: 'idle', endsAt: null, remaining: state.duration, finishedAt: null };
}

/** Adds time to the current run of a running or paused countdown ("+1 min"). The selected duration is kept. */
export function addCountdownTime(state: CountdownState, amount: number): CountdownState {
  const added = Math.max(0, Math.min(amount, MAX_COUNTDOWN - state.total));
  if (state.status === 'running' && state.endsAt !== null) return { ...state, total: state.total + added, endsAt: state.endsAt + added };
  if (state.status === 'paused') return { ...state, total: state.total + added, remaining: state.remaining + added };
  return state;
}

/** Marks a running countdown as finished once its end time has passed. */
export function settleCountdown(state: CountdownState, now: number): { state: CountdownState; finished: boolean } {
  if (state.status !== 'running' || state.endsAt === null || now < state.endsAt) return { state, finished: false };
  return {
    state: { ...state, status: 'finished', remaining: 0, finishedAt: state.endsAt, endsAt: null },
    finished: true,
  };
}

/** Turns stored (possibly corrupted or outdated) data into a valid state. */
export function sanitizeCountdown(raw: unknown): CountdownState {
  if (typeof raw !== 'object' || raw === null) return DEFAULT_COUNTDOWN;
  const source = raw as Record<string, unknown>;
  const duration = isFiniteNumber(source.duration) ? clamp(Math.round(source.duration), MIN_COUNTDOWN, MAX_COUNTDOWN) : DEFAULT_COUNTDOWN.duration;
  const total = isFiniteNumber(source.total) ? clamp(Math.round(source.total), duration, MAX_COUNTDOWN) : duration;
  const base: CountdownState = { duration, total: duration, status: 'idle', endsAt: null, remaining: duration, finishedAt: null };
  switch (source.status) {
    case 'running':
      return isFiniteNumber(source.endsAt) ? { ...base, total, status: 'running', endsAt: source.endsAt, remaining: 0 } : base;
    case 'paused':
      return isFiniteNumber(source.remaining) ? { ...base, total, status: 'paused', remaining: clamp(source.remaining, 0, total) } : base;
    case 'finished':
      return { ...base, total, status: 'finished', remaining: 0, finishedAt: isFiniteNumber(source.finishedAt) ? source.finishedAt : null };
    default:
      return base;
  }
}
