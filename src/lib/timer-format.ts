/** Shared time helpers for the Time Tools (countdown, stopwatch, focus timer). */

export const SECOND = 1000;
export const MINUTE = 60 * SECOND;
export const HOUR = 60 * MINUTE;

export interface DurationParts {
  hours: number;
  minutes: number;
  seconds: number;
}

const pad = (value: number, length = 2) => String(value).padStart(length, '0');

/** Splits a duration in ms into whole hours, minutes and seconds (rounded down). */
export function splitDuration(ms: number): DurationParts {
  const totalSeconds = Math.max(0, Math.floor(ms / SECOND));
  return {
    hours: Math.floor(totalSeconds / 3600),
    minutes: Math.floor((totalSeconds % 3600) / 60),
    seconds: totalSeconds % 60,
  };
}

export function joinDuration({ hours, minutes, seconds }: DurationParts): number {
  return hours * HOUR + minutes * MINUTE + seconds * SECOND;
}

/**
 * Clock text for a countdown: `MM:SS`, or `H:MM:SS` from one hour. Seconds are
 * rounded up so the display only reads 00:00 once the time is really over.
 */
export function formatCountdown(ms: number, forceHours = false): string {
  const { hours, minutes, seconds } = splitDuration(Math.ceil(Math.max(0, ms) / SECOND) * SECOND);
  return hours > 0 || forceHours ? `${hours}:${pad(minutes)}:${pad(seconds)}` : `${pad(minutes)}:${pad(seconds)}`;
}

/** Stopwatch text split in two parts, e.g. `{ main: "01:02:03", fraction: "456" }`. */
export function formatStopwatch(ms: number): { main: string; fraction: string } {
  const safe = Math.max(0, Math.floor(ms));
  const { hours, minutes, seconds } = splitDuration(safe);
  return { main: `${pad(hours)}:${pad(minutes)}:${pad(seconds)}`, fraction: pad(safe % SECOND, 3) };
}

/** Compact stopwatch text for lists, e.g. `1:02.456` or `1:01:02.456`. */
export function formatLapTime(ms: number): string {
  const safe = Math.max(0, Math.floor(ms));
  const { hours, minutes, seconds } = splitDuration(safe);
  const fraction = pad(safe % SECOND, 3);
  return hours > 0 ? `${hours}:${pad(minutes)}:${pad(seconds)}.${fraction}` : `${pad(minutes)}:${pad(seconds)}.${fraction}`;
}

/** Human-readable duration, e.g. "5 min", "1 h 30 min", "45 s", "1 min 30 s". */
export function formatDurationWords(ms: number): string {
  const { hours, minutes, seconds } = splitDuration(Math.round(Math.max(0, ms) / SECOND) * SECOND);
  const parts: string[] = [];
  if (hours) parts.push(`${hours} h`);
  if (minutes) parts.push(`${minutes} min`);
  if (seconds || !parts.length) parts.push(`${seconds} s`);
  return parts.join(' ');
}

/** Local calendar day as `YYYY-MM-DD`, used to group focus statistics per day. */
export function localDayKey(timestamp: number): string {
  const date = new Date(timestamp);
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

export function isFiniteNumber(value: unknown): value is number {
  return typeof value === 'number' && Number.isFinite(value);
}

export function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}

const clockTimeFormat = new Intl.DateTimeFormat(undefined, { hour: '2-digit', minute: '2-digit' });

/** Local wall-clock time, e.g. "14:32" or "2:32 PM" depending on the user's locale. */
export function formatClockTime(timestamp: number): string {
  return clockTimeFormat.format(timestamp);
}

/** Compact elapsed time rounded down: `MM:SS`, or `H:MM:SS` from one hour. */
export function formatElapsed(ms: number): string {
  const { hours, minutes, seconds } = splitDuration(ms);
  return hours > 0 ? `${hours}:${pad(minutes)}:${pad(seconds)}` : `${pad(minutes)}:${pad(seconds)}`;
}
