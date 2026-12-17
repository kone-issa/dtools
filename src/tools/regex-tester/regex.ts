export const REGEX_FLAGS = [
  { flag: 'g', name: 'global', description: 'Find all matches, not just the first' },
  { flag: 'i', name: 'ignore case', description: 'Case-insensitive matching' },
  { flag: 'm', name: 'multiline', description: '^ and $ match at line breaks' },
  { flag: 's', name: 'dotAll', description: '. also matches line breaks' },
  { flag: 'u', name: 'unicode', description: 'Unicode code points and \\u{…} escapes' },
] as const;

export type RegexFlag = (typeof REGEX_FLAGS)[number]['flag'];

/** Upper bound on reported matches, to keep the UI responsive on huge inputs. */
export const MAX_MATCHES = 1000;

export interface RegexGroup {
  /** 1-based group number. */
  number: number;
  name?: string;
  value: string | undefined;
  start?: number;
  end?: number;
}

export interface RegexMatch {
  index: number;
  end: number;
  text: string;
  groups: RegexGroup[];
}

export type CompileResult = { ok: true; regex: RegExp } | { ok: false; error: string };

export type RegexRunResult =
  | { ok: true; matches: RegexMatch[]; truncated: boolean; elapsedMs: number }
  | { ok: false; error: string };

/** Normalizes a flag string to the supported flags, in canonical order. */
export function normalizeFlags(flags: string): string {
  return REGEX_FLAGS.map(({ flag }) => flag)
    .filter((flag) => flags.includes(flag))
    .join('');
}

export function compileRegex(pattern: string, flags: string): CompileResult {
  if (!pattern) return { ok: false, error: 'Enter a regular expression.' };
  try {
    return { ok: true, regex: new RegExp(pattern, normalizeFlags(flags)) };
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    // Engines prefix the reason with "Invalid regular expression: /…/flags: " - keep just the reason.
    const reason = message.replace(/^Invalid regular expression:\s*\/[\s\S]*\/[a-z]*:\s*/i, '');
    return { ok: false, error: reason.charAt(0).toUpperCase() + reason.slice(1) };
  }
}

function supportsIndices(): boolean {
  try {
    new RegExp('', 'd');
    return true;
  } catch {
    return false;
  }
}

const HAS_INDICES = supportsIndices();

/**
 * Runs the pattern over `text`. Without the g flag only the first match is
 * returned, exactly like String.prototype.match.
 */
export function runRegex(pattern: string, flags: string, text: string, maxMatches = MAX_MATCHES): RegexRunResult {
  const compiled = compileRegex(pattern, flags);
  if (!compiled.ok) return compiled;
  const normalized = normalizeFlags(flags);
  const global = normalized.includes('g');
  const unicode = normalized.includes('u');
  // The internal "d" flag gives group positions; "g" lets us iterate with lastIndex.
  const regex = new RegExp(pattern, `${normalized.includes('g') ? normalized : `${normalized}g`}${HAS_INDICES ? 'd' : ''}`);

  const started = performance.now();
  const matches: RegexMatch[] = [];
  let truncated = false;

  while (true) {
    const match = regex.exec(text);
    if (!match) break;
    const indices = (match as RegExpExecArray & { indices?: Array<[number, number] | undefined> & { groups?: Record<string, [number, number] | undefined> } }).indices;

    const groups: RegexGroup[] = [];
    for (let number = 1; number < match.length; number += 1) {
      const range = indices?.[number];
      groups.push({ number, value: match[number], start: range?.[0], end: range?.[1] });
    }
    // Attach names to numbered groups by matching their ranges and values.
    if (match.groups) {
      for (const [name, value] of Object.entries(match.groups)) {
        const range = indices?.groups?.[name];
        const target = groups.find(
          (group) => group.name === undefined && group.value === value && group.start === range?.[0] && group.end === range?.[1],
        );
        if (target) target.name = name;
      }
    }

    matches.push({ index: match.index, end: match.index + match[0].length, text: match[0], groups });
    if (!global) break;
    if (matches.length >= maxMatches) {
      truncated = regex.exec(text) !== null;
      break;
    }
    // Avoid infinite loops on empty matches: step past one character (or code point with u).
    if (match[0] === '') {
      const code = text.codePointAt(regex.lastIndex);
      regex.lastIndex += unicode && code !== undefined && code > 0xffff ? 2 : 1;
    }
  }

  return { ok: true, matches, truncated, elapsedMs: performance.now() - started };
}

/** Splits text into plain and matched segments for highlighting (matches never overlap). */
export function segmentText(text: string, matches: RegexMatch[]): Array<{ text: string; match?: number }> {
  const segments: Array<{ text: string; match?: number }> = [];
  let cursor = 0;
  matches.forEach((match, index) => {
    if (match.index > cursor) segments.push({ text: text.slice(cursor, match.index) });
    segments.push({ text: text.slice(match.index, match.end), match: index });
    cursor = Math.max(cursor, match.end);
  });
  if (cursor < text.length) segments.push({ text: text.slice(cursor) });
  return segments;
}

/** The pattern as a JavaScript literal, e.g. /\d+/gi. */
export function toRegexLiteral(pattern: string, flags: string): string {
  const escaped = pattern.replace(/(^|[^\\])\//g, '$1\\/').replace(/\n/g, '\\n');
  return `/${escaped}/${normalizeFlags(flags)}`;
}
