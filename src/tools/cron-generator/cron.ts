/**
 * Standard 5-field cron (Vixie cron / crontab(5)):
 *   minute hour day-of-month month day-of-week
 * Supports *, lists (,), ranges (-), steps (/), month and weekday names,
 * 0 or 7 for Sunday, and the @yearly/@annually/@monthly/@weekly/@daily/
 * @midnight/@hourly shortcuts. Quartz extensions (seconds, year, ?, L, W, #)
 * are rejected rather than silently misread.
 */

export interface FieldSpec {
  key: 'minute' | 'hour' | 'dayOfMonth' | 'month' | 'dayOfWeek';
  label: string;
  min: number;
  max: number;
  names?: string[];
  /** Allowed values, for hints. */
  allowed: string;
}

const MONTH_NAMES = ['JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN', 'JUL', 'AUG', 'SEP', 'OCT', 'NOV', 'DEC'];
const DAY_NAMES = ['SUN', 'MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT'];

export const MONTH_LABELS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
export const DAY_LABELS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

export const FIELDS: FieldSpec[] = [
  { key: 'minute', label: 'Minute', min: 0, max: 59, allowed: '0–59' },
  { key: 'hour', label: 'Hour', min: 0, max: 23, allowed: '0–23' },
  { key: 'dayOfMonth', label: 'Day of month', min: 1, max: 31, allowed: '1–31' },
  { key: 'month', label: 'Month', min: 1, max: 12, names: MONTH_NAMES, allowed: '1–12 or JAN–DEC' },
  { key: 'dayOfWeek', label: 'Day of week', min: 0, max: 7, names: DAY_NAMES, allowed: '0–7 or SUN–SAT (0 and 7 = Sunday)' },
];

export const MACROS: Record<string, string> = {
  '@yearly': '0 0 1 1 *',
  '@annually': '0 0 1 1 *',
  '@monthly': '0 0 1 * *',
  '@weekly': '0 0 * * 0',
  '@daily': '0 0 * * *',
  '@midnight': '0 0 * * *',
  '@hourly': '0 * * * *',
};

/** One comma-separated item of a field, e.g. `*`, `5`, `1-5`, `*\/15`, `10-50/10`. */
export interface FieldItem {
  start: number;
  end: number;
  step: number;
  /** `*` or `*\/n` */
  wildcard: boolean;
  /** A single value without range or step. */
  single: boolean;
}

export interface ParsedField {
  raw: string;
  items: FieldItem[];
  values: number[];
  /** Field starts with `*` (affects the day-of-month / day-of-week rule). */
  star: boolean;
  /** Matches every possible value. */
  every: boolean;
}

export type CronParseResult =
  | { ok: true; fields: ParsedField[]; expression: string; macro?: string }
  | { ok: false; error: string; field?: number };

function parseNumber(token: string, spec: FieldSpec): number | null {
  if (/^\d+$/.test(token)) return Number(token);
  if (spec.names) {
    const index = spec.names.indexOf(token.toUpperCase());
    if (index !== -1) return spec.key === 'month' ? index + 1 : index;
  }
  return null;
}

function parseField(raw: string, spec: FieldSpec): { ok: true; field: ParsedField } | { ok: false; error: string } {
  const where = `${spec.label} “${raw}”`;
  const items: FieldItem[] = [];
  for (const part of raw.split(',')) {
    if (part === '') return { ok: false, error: `${where}: empty list item - remove the extra comma.` };
    const [rangePart, stepPart, extra] = part.split('/');
    if (extra !== undefined) return { ok: false, error: `${where}: “${part}” has more than one “/”.` };

    let step = 1;
    if (stepPart !== undefined) {
      if (!/^\d+$/.test(stepPart) || Number(stepPart) === 0) {
        return { ok: false, error: `${where}: the step after “/” must be a positive whole number, got “${stepPart}”.` };
      }
      step = Number(stepPart);
    }

    let start: number;
    let end: number;
    let wildcard = false;
    if (rangePart === '*') {
      start = spec.min;
      end = spec.max;
      wildcard = true;
    } else if (rangePart.includes('-')) {
      const [from, to, more] = rangePart.split('-');
      if (more !== undefined) return { ok: false, error: `${where}: “${rangePart}” is not a valid range.` };
      const a = parseNumber(from, spec);
      const b = parseNumber(to, spec);
      if (a === null || b === null) return { ok: false, error: `${where}: “${rangePart}” is not a valid range. Allowed values: ${spec.allowed}.` };
      if (a > b) return { ok: false, error: `${where}: the range ${rangePart} goes backwards. Write it in increasing order (wrap-around ranges are not supported).` };
      start = a;
      end = b;
    } else {
      const value = parseNumber(rangePart, spec);
      if (value === null) {
        if (/^[?LW#]|[LW#]/i.test(rangePart)) {
          return { ok: false, error: `${where}: “${rangePart}” uses Quartz syntax (?, L, W or #), which standard cron does not support.` };
        }
        return { ok: false, error: `${where}: “${rangePart}” is not a valid value. Allowed values: ${spec.allowed}.` };
      }
      start = value;
      // Vixie cron: "a/n" means "from a to the maximum, every n".
      end = stepPart !== undefined ? spec.max : value;
    }

    for (const value of [start, end]) {
      if (value < spec.min || value > spec.max) {
        return { ok: false, error: `${where}: ${value} is out of range. Allowed values: ${spec.allowed}.` };
      }
    }
    items.push({ start, end, step, wildcard, single: !wildcard && start === end && stepPart === undefined });
  }

  const set = new Set<number>();
  for (const item of items) {
    for (let value = item.start; value <= item.end; value += item.step) set.add(spec.key === 'dayOfWeek' && value === 7 ? 0 : value);
  }
  const values = [...set].sort((a, b) => a - b);
  const total = spec.key === 'dayOfWeek' ? 7 : spec.max - spec.min + 1;
  return { ok: true, field: { raw, items, values, star: raw.startsWith('*'), every: values.length === total } };
}

export function parseCron(input: string): CronParseResult {
  const trimmed = input.trim().replace(/\s+/g, ' ');
  if (!trimmed) return { ok: false, error: 'Enter a cron expression, e.g. */15 * * * *.' };

  let expression = trimmed;
  let macro: string | undefined;
  if (trimmed.startsWith('@')) {
    const key = trimmed.toLowerCase();
    if (key === '@reboot') return { ok: false, error: '@reboot runs once at startup and has no schedule, so it cannot be explained or previewed here.' };
    if (!MACROS[key]) return { ok: false, error: `Unknown shortcut “${trimmed}”. Supported: ${Object.keys(MACROS).join(', ')}.` };
    macro = key;
    expression = MACROS[key];
  }

  const parts = expression.split(' ');
  if (parts.length === 6 || parts.length === 7) {
    return {
      ok: false,
      error: `This expression has ${parts.length} fields. It looks like a Quartz/Spring cron with seconds${parts.length === 7 ? ' and a year' : ''}; this tool supports standard 5-field cron (minute hour day-of-month month day-of-week).`,
    };
  }
  if (parts.length !== 5) {
    return { ok: false, error: `A cron expression needs exactly 5 fields (minute hour day-of-month month day-of-week), but this one has ${parts.length}.` };
  }

  const fields: ParsedField[] = [];
  for (let index = 0; index < 5; index += 1) {
    const result = parseField(parts[index], FIELDS[index]);
    if (!result.ok) return { ok: false, error: result.error, field: index };
    fields.push(result.field);
  }
  return { ok: true, fields, expression, macro };
}

/** Day matching follows cron: if both day fields are restricted, either may match. */
function dayMatches(fields: ParsedField[], date: Date): boolean {
  const dom = fields[2];
  const dow = fields[4];
  const domMatch = dom.values.includes(date.getDate());
  const dowMatch = dow.values.includes(date.getDay());
  if (dom.star || dow.star) return domMatch && dowMatch;
  return domMatch || dowMatch;
}

/** Next run times in the local time zone, strictly after `from`. */
export function nextRuns(fields: ParsedField[], from: Date, count = 5): Date[] {
  const runs: Date[] = [];
  const start = new Date(from.getTime());
  start.setSeconds(0, 0);
  start.setMinutes(start.getMinutes() + 1);
  const day = new Date(start.getFullYear(), start.getMonth(), start.getDate());
  const [minutes, hours, , months] = fields.map((field) => field.values);

  // Eight years covers schedules such as "Feb 29" that occur only in leap years.
  for (let i = 0; i < 366 * 8 && runs.length < count; i += 1, day.setDate(day.getDate() + 1)) {
    if (!months.includes(day.getMonth() + 1) || !dayMatches(fields, day)) continue;
    for (const hour of hours) {
      for (const minute of minutes) {
        const run = new Date(day.getFullYear(), day.getMonth(), day.getDate(), hour, minute);
        // Skip times before the start and wall-clock times that do not exist (DST gaps).
        if (run < start || run.getHours() !== hour || run.getMinutes() !== minute) continue;
        runs.push(run);
        if (runs.length === count) return runs;
      }
    }
  }
  return runs;
}

// ---------- Plain-English description ----------

const pad = (value: number) => String(value).padStart(2, '0');

function joinList(items: string[]): string {
  if (items.length <= 1) return items[0] ?? '';
  return `${items.slice(0, -1).join(', ')} and ${items[items.length - 1]}`;
}

type Unit = 'minute' | 'hour' | 'day-of-month' | 'month' | 'day-of-week';

function valueName(unit: Unit, value: number): string {
  if (unit === 'month') return MONTH_LABELS[value - 1];
  if (unit === 'day-of-week') return DAY_LABELS[value % 7];
  return String(value);
}

function describeItem(item: FieldItem, unit: Unit, spec: FieldSpec): string {
  const plural = unit === 'day-of-month' ? 'days' : unit === 'day-of-week' ? 'days of the week' : `${unit}s`;
  const name = (value: number) => valueName(unit, value);
  if (item.wildcard) return item.step === 1 ? `every ${unit}` : `every ${item.step} ${plural}`;
  if (item.single) return name(item.start);
  const range = `${name(item.start)} through ${name(item.end)}`;
  if (item.step === 1) return range;
  if (item.end === spec.max && item.start !== spec.min) return `every ${item.step} ${plural} starting at ${name(item.start)}`;
  return `every ${item.step} ${plural} from ${range}`;
}

function describeField(field: ParsedField, unit: Unit, spec: FieldSpec): string {
  return joinList(field.items.map((item) => describeItem(item, unit, spec)));
}

function describeTime(minute: ParsedField, hour: ParsedField): string {
  const minuteSingles = minute.items.every((item) => item.single);
  const hourSingles = hour.items.every((item) => item.single);

  if (minuteSingles && hourSingles && minute.values.length * hour.values.length <= 6) {
    const times = hour.values.flatMap((h) => minute.values.map((m) => `${pad(h)}:${pad(m)}`));
    return `At ${joinList(times)}`;
  }
  if (minute.every && hour.every) return 'Every minute';

  let minutePart: string;
  if (minute.every) minutePart = 'Every minute';
  else if (minuteSingles) minutePart = `At minute ${joinList(minute.values.map(String))}`;
  else minutePart = describeField(minute, 'minute', FIELDS[0]).replace(/^./, (c) => c.toUpperCase());

  if (hour.every) return minuteSingles && !minute.every ? `${minutePart} past every hour` : minutePart;
  if (hourSingles) return `${minutePart} past hour ${joinList(hour.values.map(String))}`;
  const [onlyItem] = hour.items;
  if (hour.items.length === 1 && !onlyItem.wildcard && onlyItem.step === 1) {
    return `${minutePart}, between ${pad(onlyItem.start)}:00 and ${pad(onlyItem.end)}:59`;
  }
  const hourText = describeField(hour, 'hour', FIELDS[1]);
  return `${minutePart} past ${hourText.startsWith('every') ? hourText : `hours ${hourText}`}`;
}

/** Human-readable explanation, e.g. "At 09:00, Monday through Friday". */
export function describeCron(fields: ParsedField[]): string {
  const [minute, hour, dom, month, dow] = fields;
  const parts = [describeTime(minute, hour)];

  const domText = dom.every ? '' : `on ${dom.items.every((item) => item.single) ? `day ${joinList(dom.values.map(String))} of the month` : `${describeField(dom, 'day-of-month', FIELDS[2])} of the month`}`;
  const dowText = dow.every ? '' : dow.items.every((item) => item.single) ? `on ${joinList(dow.values.map((v) => DAY_LABELS[v]))}` : describeField(dow, 'day-of-week', FIELDS[4]).replace(/^every/, 'on every');
  if (domText && dowText) parts.push(dom.star || dow.star ? `${domText}, if it is also ${dowText.replace(/^on /, 'a ')}` : `${domText} or ${dowText}`);
  else if (domText) parts.push(domText);
  else if (dowText) parts.push(dowText);

  if (!month.every) {
    const monthText = month.items.every((item) => item.single) ? joinList(month.values.map((v) => MONTH_LABELS[v - 1])) : describeField(month, 'month', FIELDS[3]);
    parts.push(monthText.startsWith('every') ? monthText : `in ${monthText}`);
  }
  return `${parts.join(', ')}.`;
}

// ---------- Generator ----------

export type Preset = 'every-minute' | 'every-n-minutes' | 'hourly' | 'every-n-hours' | 'daily' | 'weekly' | 'monthly' | 'custom';

export interface GeneratorState {
  preset: Preset;
  intervalMinutes: number;
  intervalHours: number;
  minute: number;
  hour: number;
  weekdays: number[];
  dayOfMonth: number;
  /** The five raw fields, used by the custom preset. */
  custom: [string, string, string, string, string];
}

export const DEFAULT_GENERATOR: GeneratorState = {
  preset: 'daily',
  intervalMinutes: 15,
  intervalHours: 2,
  minute: 0,
  hour: 9,
  weekdays: [1, 2, 3, 4, 5],
  dayOfMonth: 1,
  custom: ['0', '9', '*', '*', '*'],
};

function weekdayField(days: number[]): string {
  if (days.length === 0) return '*';
  const sorted = [...new Set(days)].sort((a, b) => a - b);
  // Collapse consecutive days into ranges, e.g. 1,2,3,4,5 → 1-5.
  const ranges: string[] = [];
  for (let i = 0; i < sorted.length; ) {
    let j = i;
    while (j + 1 < sorted.length && sorted[j + 1] === sorted[j] + 1) j += 1;
    ranges.push(j - i >= 2 ? `${sorted[i]}-${sorted[j]}` : sorted.slice(i, j + 1).join(','));
    i = j + 1;
  }
  return ranges.join(',');
}

/** Builds the five fields for a generator state. */
export function buildFields(state: GeneratorState): [string, string, string, string, string] {
  const m = String(state.minute);
  const h = String(state.hour);
  switch (state.preset) {
    case 'every-minute':
      return ['*', '*', '*', '*', '*'];
    case 'every-n-minutes':
      return [state.intervalMinutes === 1 ? '*' : `*/${state.intervalMinutes}`, '*', '*', '*', '*'];
    case 'hourly':
      return [m, '*', '*', '*', '*'];
    case 'every-n-hours':
      return [m, state.intervalHours === 1 ? '*' : `*/${state.intervalHours}`, '*', '*', '*'];
    case 'daily':
      return [m, h, '*', '*', '*'];
    case 'weekly':
      return [m, h, '*', '*', weekdayField(state.weekdays)];
    case 'monthly':
      return [m, h, String(state.dayOfMonth), '*', '*'];
    case 'custom':
      return state.custom;
  }
}

export const EXAMPLES: Array<{ expression: string; label: string }> = [
  { expression: '*/5 * * * *', label: 'Every 5 minutes' },
  { expression: '0 * * * *', label: 'Every hour' },
  { expression: '0 9 * * 1-5', label: 'Weekdays at 09:00' },
  { expression: '30 2 * * 0', label: 'Sundays at 02:30' },
  { expression: '0 0 1 * *', label: 'First of the month' },
  { expression: '0 */6 * * *', label: 'Every 6 hours' },
  { expression: '15 14 1 */3 *', label: 'Quarterly' },
  { expression: '@daily', label: 'Daily shortcut' },
];
