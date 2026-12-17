export type DiffKind = 'added' | 'removed' | 'changed' | 'unchanged';

export interface DiffEntry {
  kind: DiffKind;
  /** Readable path, e.g. `user.tags[2]` or `(root)`. */
  path: string;
  before?: unknown;
  after?: unknown;
}

export interface DiffSummary {
  added: number;
  removed: number;
  changed: number;
  unchanged: number;
}

type Segment = string | number;

const IDENTIFIER = /^[A-Za-z_$][\w$]*$/;

export function formatPath(segments: Segment[]): string {
  if (segments.length === 0) return '(root)';
  return segments
    .map((segment, index) => {
      if (typeof segment === 'number') return `[${segment}]`;
      if (IDENTIFIER.test(segment)) return index === 0 ? segment : `.${segment}`;
      return `[${JSON.stringify(segment)}]`;
    })
    .join('');
}

function isPlainObject(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function isContainer(value: unknown): value is Record<string, unknown> | unknown[] {
  return typeof value === 'object' && value !== null;
}

function deepEqual(a: unknown, b: unknown): boolean {
  if (a === b) return true;
  if (Array.isArray(a) && Array.isArray(b)) return a.length === b.length && a.every((item, index) => deepEqual(item, b[index]));
  if (isPlainObject(a) && isPlainObject(b)) {
    const keys = Object.keys(a);
    return keys.length === Object.keys(b).length && keys.every((key) => Object.prototype.hasOwnProperty.call(b, key) && deepEqual(a[key], b[key]));
  }
  return false;
}

/**
 * Structural diff of two JSON values. Objects are compared key by key and
 * arrays index by index (no move detection). A value whose type changes, e.g.
 * object → array, is reported as a single change.
 */
export function diffJson(before: unknown, after: unknown): DiffEntry[] {
  const entries: DiffEntry[] = [];

  const walk = (a: unknown, b: unknown, path: Segment[]) => {
    if (isPlainObject(a) && isPlainObject(b)) {
      const keys = [...Object.keys(a), ...Object.keys(b).filter((key) => !Object.prototype.hasOwnProperty.call(a, key))];
      if (keys.length === 0) entries.push({ kind: 'unchanged', path: formatPath(path), before: a, after: b });
      for (const key of keys) {
        const inA = Object.prototype.hasOwnProperty.call(a, key);
        const inB = Object.prototype.hasOwnProperty.call(b, key);
        if (inA && !inB) entries.push({ kind: 'removed', path: formatPath([...path, key]), before: a[key] });
        else if (!inA && inB) entries.push({ kind: 'added', path: formatPath([...path, key]), after: b[key] });
        else walk(a[key], b[key], [...path, key]);
      }
      return;
    }
    if (Array.isArray(a) && Array.isArray(b)) {
      if (a.length === 0 && b.length === 0) entries.push({ kind: 'unchanged', path: formatPath(path), before: a, after: b });
      const length = Math.max(a.length, b.length);
      for (let index = 0; index < length; index += 1) {
        if (index >= b.length) entries.push({ kind: 'removed', path: formatPath([...path, index]), before: a[index] });
        else if (index >= a.length) entries.push({ kind: 'added', path: formatPath([...path, index]), after: b[index] });
        else walk(a[index], b[index], [...path, index]);
      }
      return;
    }
    const same = !isContainer(a) && !isContainer(b) ? a === b : deepEqual(a, b);
    entries.push({ kind: same ? 'unchanged' : 'changed', path: formatPath(path), before: a, after: b });
  };

  walk(before, after, []);
  return entries;
}

export function summarize(entries: DiffEntry[]): DiffSummary {
  const summary: DiffSummary = { added: 0, removed: 0, changed: 0, unchanged: 0 };
  for (const entry of entries) summary[entry.kind] += 1;
  return summary;
}

/** Compact JSON for display, truncated for very long values. */
export function previewValue(value: unknown, max = 120): string {
  const text = JSON.stringify(value) ?? 'undefined';
  return text.length > max ? `${text.slice(0, max - 1)}…` : text;
}

/** Plain-text report of the differences (unchanged values omitted). */
export function toTextReport(entries: DiffEntry[]): string {
  const summary = summarize(entries);
  const lines = [`JSON diff: ${summary.added} added, ${summary.removed} removed, ${summary.changed} changed, ${summary.unchanged} unchanged`, ''];
  for (const entry of entries) {
    if (entry.kind === 'added') lines.push(`+ ${entry.path}: ${JSON.stringify(entry.after)}`);
    else if (entry.kind === 'removed') lines.push(`- ${entry.path}: ${JSON.stringify(entry.before)}`);
    else if (entry.kind === 'changed') lines.push(`~ ${entry.path}: ${JSON.stringify(entry.before)} → ${JSON.stringify(entry.after)}`);
  }
  if (lines.length === 2) lines.push('No differences.');
  return lines.join('\n');
}

/** Machine-readable report (unchanged values omitted). */
export function toJsonReport(entries: DiffEntry[]): string {
  return JSON.stringify(
    {
      summary: summarize(entries),
      changes: entries
        .filter((entry) => entry.kind !== 'unchanged')
        .map(({ kind, path, before, after }) => ({ kind, path, ...(kind !== 'added' && { before }), ...(kind !== 'removed' && { after }) })),
    },
    null,
    2,
  );
}

export const SAMPLE_ORIGINAL = `{
  "name": "dtools",
  "version": "1.0.0",
  "private": true,
  "tools": ["json-formatter", "uuid-generator", "base64"],
  "settings": { "theme": "light", "indent": 2 },
  "maintainers": [{ "name": "Ada", "role": "owner" }]
}`;

export const SAMPLE_MODIFIED = `{
  "name": "dtools",
  "version": "2.0.0",
  "tools": ["json-formatter", "uuid-generator", "base64", "json-diff"],
  "settings": { "theme": "dark", "indent": 2, "shortcuts": true },
  "maintainers": [{ "name": "Ada", "role": "maintainer" }]
}`;
