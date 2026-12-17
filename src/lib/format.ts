const encoder = new TextEncoder();

export function byteLength(text: string): number {
  return encoder.encode(text).length;
}

export function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  const units = ['KB', 'MB', 'GB'];
  let value = bytes / 1024;
  let unit = 0;
  while (value >= 1024 && unit < units.length - 1) {
    value /= 1024;
    unit += 1;
  }
  return `${value.toFixed(value >= 10 ? 0 : 1)} ${units[unit]}`;
}

export function formatNumber(value: number): string {
  return value.toLocaleString('en-US');
}

export function pluralize(count: number, singular: string, plural = `${singular}s`): string {
  return `${formatNumber(count)} ${count === 1 ? singular : plural}`;
}

export function countLines(text: string): number {
  if (!text) return 0;
  let lines = 1;
  for (let i = 0; i < text.length; i += 1) {
    if (text.charCodeAt(i) === 10) lines += 1;
  }
  return lines;
}

const RELATIVE_UNITS: Array<[Intl.RelativeTimeFormatUnit, number]> = [
  ['year', 365 * 24 * 60 * 60 * 1000],
  ['month', 30 * 24 * 60 * 60 * 1000],
  ['week', 7 * 24 * 60 * 60 * 1000],
  ['day', 24 * 60 * 60 * 1000],
  ['hour', 60 * 60 * 1000],
  ['minute', 60 * 1000],
  ['second', 1000],
];

const relativeFormatter = new Intl.RelativeTimeFormat('en', { numeric: 'auto' });

/** Human-friendly relative time, e.g. "5 minutes ago" or "in 2 years". */
export function formatRelativeTime(timestamp: number, now = Date.now()): string {
  const diff = timestamp - now;
  const abs = Math.abs(diff);
  if (abs < 10 * 1000) return 'just now';
  for (let index = 0; index < RELATIVE_UNITS.length; index++) {
    const [unit, ms] = RELATIVE_UNITS[index];
    const smaller = RELATIVE_UNITS[index + 1]?.[1];
    // Also pick this unit when rounding in the smaller one would reach it,
    // so 59.9 minutes reads "in 1 hour" rather than "in 60 minutes".
    const roundsUp = smaller !== undefined && Math.round(abs / smaller) * smaller >= ms;
    if (abs >= ms || roundsUp || unit === 'second') {
      return relativeFormatter.format(Math.round(diff / ms), unit);
    }
  }
  return 'just now';
}
