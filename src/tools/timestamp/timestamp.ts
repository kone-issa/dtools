import type { TimestampUnit } from '@/types';

/** JavaScript dates are valid within ±8.64e15 ms of the epoch. */
const MAX_DATE_MS = 8.64e15;

export type ParseResult =
  | { ok: true; date: Date; unit: 's' | 'ms' }
  | { ok: false; reason: 'empty' | 'invalid'; error: string };

/** Values at or above this magnitude are treated as milliseconds in auto mode (≈ year 5138 in seconds). */
const AUTO_MS_THRESHOLD = 1e11;

export function parseTimestamp(input: string, unit: TimestampUnit): ParseResult {
  const trimmed = input.trim();
  if (!trimmed) return { ok: false, reason: 'empty', error: 'Enter a Unix timestamp to convert.' };
  if (!/^[-+]?\d+(\.\d+)?$/.test(trimmed)) {
    return { ok: false, reason: 'invalid', error: 'A Unix timestamp must be a number, such as 1700000000 or 1700000000000.' };
  }

  const value = Number(trimmed);
  const resolved: 's' | 'ms' = unit === 'auto' ? (Math.abs(value) >= AUTO_MS_THRESHOLD ? 'ms' : 's') : unit;
  const ms = resolved === 's' ? value * 1000 : value;
  if (!Number.isFinite(ms) || Math.abs(ms) > MAX_DATE_MS) {
    return { ok: false, reason: 'invalid', error: 'This timestamp is outside the range supported by JavaScript dates (about ±275,000 years from 1970).' };
  }
  return { ok: true, date: new Date(Math.trunc(ms)), unit: resolved };
}

const pad = (value: number, length = 2) => String(Math.abs(value)).padStart(length, '0');

/** Formats a date as the value of an `<input type="datetime-local" step="1">`. */
export function toDateTimeInputValue(date: Date, zone: 'local' | 'utc'): string {
  const utc = zone === 'utc';
  const year = utc ? date.getUTCFullYear() : date.getFullYear();
  const month = (utc ? date.getUTCMonth() : date.getMonth()) + 1;
  const day = utc ? date.getUTCDate() : date.getDate();
  const hours = utc ? date.getUTCHours() : date.getHours();
  const minutes = utc ? date.getUTCMinutes() : date.getMinutes();
  const seconds = utc ? date.getUTCSeconds() : date.getSeconds();
  return `${pad(year, 4)}-${pad(month)}-${pad(day)}T${pad(hours)}:${pad(minutes)}:${pad(seconds)}`;
}

/** Parses a `datetime-local` value, interpreting it in the local time zone or UTC. */
export function parseDateTimeInput(value: string, zone: 'local' | 'utc'): ParseResult {
  if (!value.trim()) return { ok: false, reason: 'empty', error: 'Pick a date and time to convert.' };
  const match = /^(\d{4,6})-(\d{2})-(\d{2})T(\d{2}):(\d{2})(?::(\d{2})(?:\.(\d{1,3}))?)?$/.exec(value.trim());
  if (!match) return { ok: false, reason: 'invalid', error: 'Enter a complete date and time.' };

  const [, y, mo, d, h, mi, s = '0', frac = '0'] = match;
  const year = Number(y);
  const month = Number(mo);
  const day = Number(d);
  const hours = Number(h);
  const minutes = Number(mi);
  const seconds = Number(s);
  const millis = Number(frac.padEnd(3, '0'));

  const daysInMonth = new Date(Date.UTC(2000, month, 0)).getUTCDate();
  const leapAdjusted = month === 2 ? (year % 4 === 0 && (year % 100 !== 0 || year % 400 === 0) ? 29 : 28) : daysInMonth;
  if (month < 1 || month > 12 || day < 1 || day > leapAdjusted || hours > 23 || minutes > 59 || seconds > 59) {
    return { ok: false, reason: 'invalid', error: 'That date does not exist. Check the day, month and time values.' };
  }

  const date = new Date(0);
  if (zone === 'utc') {
    date.setUTCFullYear(year, month - 1, day);
    date.setUTCHours(hours, minutes, seconds, millis);
  } else {
    date.setFullYear(year, month - 1, day);
    date.setHours(hours, minutes, seconds, millis);
  }
  if (Number.isNaN(date.getTime())) {
    return { ok: false, reason: 'invalid', error: 'This date is outside the range supported by JavaScript dates.' };
  }
  return { ok: true, date, unit: 'ms' };
}

export function formatUtc(date: Date): string {
  return date.toUTCString();
}

export function formatLocal(date: Date): string {
  return new Intl.DateTimeFormat(undefined, { dateStyle: 'full', timeStyle: 'long' }).format(date);
}

export function formatIso(date: Date): string {
  return date.toISOString();
}

export function toUnixSeconds(date: Date): number {
  return Math.floor(date.getTime() / 1000);
}

export function getTimeZoneInfo(date = new Date()): { name: string; offset: string } {
  const name = Intl.DateTimeFormat().resolvedOptions().timeZone || 'Local time';
  const minutes = -date.getTimezoneOffset();
  const sign = minutes >= 0 ? '+' : '-';
  const offset = `UTC${sign}${pad(Math.floor(Math.abs(minutes) / 60))}:${pad(Math.abs(minutes) % 60)}`;
  return { name, offset };
}
