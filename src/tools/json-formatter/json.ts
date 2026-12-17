import type { JsonIndent } from '@/types';

export interface JsonErrorDetails {
  message: string;
  /** 0-based character offset of the problem, when known. */
  position?: number;
  /** 1-based line and column, when known. */
  line?: number;
  column?: number;
  /** The offending line (possibly trimmed) and the 0-based caret offset within it. */
  snippet?: { text: string; caret: number };
}

export type JsonParseResult = { ok: true; value: unknown } | { ok: false; error: JsonErrorDetails };

class JsonSyntaxError extends Error {
  readonly position: number;

  constructor(message: string, position: number) {
    super(message);
    this.position = position;
  }
}

const LITERAL_HINTS: Record<string, string> = {
  True: "JSON booleans are lowercase - use 'true'",
  False: "JSON booleans are lowercase - use 'false'",
  None: "Use 'null' instead of 'None'",
  NULL: "JSON null is lowercase - use 'null'",
  Null: "JSON null is lowercase - use 'null'",
  undefined: "'undefined' is not valid JSON - use 'null'",
  NaN: "'NaN' is not valid JSON",
  Infinity: "'Infinity' is not valid JSON",
};

/**
 * Strict JSON scanner used only to produce a precise, browser-independent error
 * message and location when JSON.parse fails. Native messages differ between
 * engines and V8 often omits the position.
 */
function diagnose(text: string): { message: string; position: number } | null {
  let i = 0;
  const n = text.length;
  const describe = (index: number) => (index >= n ? 'end of input' : `'${text[index]}'`);
  const fail = (message: string, position = i): never => {
    throw new JsonSyntaxError(message, Math.min(position, n));
  };

  const skipWhitespace = () => {
    while (i < n) {
      const c = text[i];
      if (c === ' ' || c === '\t' || c === '\n' || c === '\r') i += 1;
      else if (c === '/' && (text[i + 1] === '/' || text[i + 1] === '*'))
        fail('Comments are not allowed in JSON');
      else break;
    }
  };

  const parseString = () => {
    const start = i;
    i += 1;
    while (i < n) {
      const c = text[i];
      if (c === '"') {
        i += 1;
        return;
      }
      if (c === '\\') {
        const next = text[i + 1];
        if (next !== undefined && '"\\/bfnrt'.includes(next)) {
          i += 2;
        } else if (next === 'u') {
          if (!/^[0-9a-fA-F]{4}$/.test(text.slice(i + 2, i + 6)))
            fail('Invalid Unicode escape - expected \\u followed by 4 hex digits');
          i += 6;
        } else {
          fail(`Invalid escape sequence '\\${next ?? ''}'`);
        }
        continue;
      }
      if (c.charCodeAt(0) < 0x20) {
        fail(
          c === '\n' || c === '\r'
            ? 'Unterminated string - line breaks inside strings must be escaped as \\n'
            : 'Control characters inside strings must be escaped'
        );
      }
      i += 1;
    }
    fail('Unterminated string - missing closing quote', start);
  };

  const parseNumber = () => {
    const start = i;
    const pattern = /-?(?:0|[1-9]\d*)(?:\.\d+)?(?:[eE][+-]?\d+)?/y;
    pattern.lastIndex = i;
    const match = pattern.exec(text);
    if (!match) fail('Invalid number', start);
    i += match![0].length;
    if (i < n && /[0-9.eE+\-a-zA-Z_]/.test(text[i])) {
      fail(
        text[start] === '0' || text.slice(start, start + 2) === '-0'
          ? 'Invalid number - leading zeros are not allowed'
          : 'Invalid number',
        start
      );
    }
  };

  const parseValue = (): void => {
    skipWhitespace();
    if (i >= n) fail('Unexpected end of input - expected a value');
    const c = text[i];
    if (c === '{') return parseObject();
    if (c === '[') return parseArray();
    if (c === '"') return parseString();
    if (c === '-' || (c >= '0' && c <= '9')) return parseNumber();
    for (const literal of ['true', 'false', 'null']) {
      if (text.startsWith(literal, i)) {
        i += literal.length;
        return;
      }
    }
    if (c === "'") fail('Strings must use double quotes, not single quotes');
    for (const [word, hint] of Object.entries(LITERAL_HINTS)) {
      if (text.startsWith(word, i)) fail(hint);
    }
    if (c === '}' || c === ']') fail(`Unexpected ${describe(i)} - expected a value`);
    fail(`Unexpected character ${describe(i)} - expected a value`);
  };

  const parseObject = () => {
    i += 1;
    skipWhitespace();
    if (text[i] === '}') {
      i += 1;
      return;
    }
    for (;;) {
      skipWhitespace();
      if (text[i] !== '"') {
        if (i >= n) fail("Unexpected end of input - expected a property name or '}'");
        if (text[i] === "'") fail('Property names must use double quotes, not single quotes');
        if (text[i] === '}') fail("Trailing comma is not allowed before '}'");
        if (/[A-Za-z_$]/.test(text[i])) fail('Property names must be wrapped in double quotes');
        fail(`Expected a property name in double quotes, found ${describe(i)}`);
      }
      parseString();
      skipWhitespace();
      if (text[i] !== ':') fail(`Expected ':' after property name, found ${describe(i)}`);
      i += 1;
      parseValue();
      skipWhitespace();
      if (text[i] === ',') {
        i += 1;
        continue;
      }
      if (text[i] === '}') {
        i += 1;
        return;
      }
      if (i >= n) fail("Unexpected end of input - expected ',' or '}'");
      fail(
        text[i] === '"'
          ? "Missing ',' between properties"
          : `Expected ',' or '}' after property value, found ${describe(i)}`
      );
    }
  };

  const parseArray = () => {
    i += 1;
    skipWhitespace();
    if (text[i] === ']') {
      i += 1;
      return;
    }
    for (;;) {
      skipWhitespace();
      if (text[i] === ']') fail("Trailing comma is not allowed before ']'");
      parseValue();
      skipWhitespace();
      if (text[i] === ',') {
        i += 1;
        continue;
      }
      if (text[i] === ']') {
        i += 1;
        return;
      }
      if (i >= n) fail("Unexpected end of input - expected ',' or ']'");
      fail(`Expected ',' or ']' after array item, found ${describe(i)}`);
    }
  };

  try {
    parseValue();
    skipWhitespace();
    if (i < n) fail(`Unexpected ${describe(i)} after the end of the JSON value`);
    return null;
  } catch (error) {
    if (error instanceof JsonSyntaxError)
      return { message: error.message, position: error.position };
    return null; // e.g. stack overflow on extremely deep nesting
  }
}

function locate(
  text: string,
  position: number
): Pick<JsonErrorDetails, 'line' | 'column' | 'snippet'> {
  let line = 1;
  let lineStart = 0;
  for (let k = 0; k < position && k < text.length; k += 1) {
    if (text[k] === '\n') {
      line += 1;
      lineStart = k + 1;
    }
  }
  const lineEndIndex = text.indexOf('\n', lineStart);
  const fullLine = text
    .slice(lineStart, lineEndIndex === -1 ? text.length : lineEndIndex)
    .replace(/\r$/, '')
    .replace(/\t/g, ' ');
  const column = position - lineStart + 1;

  // Keep long (e.g. minified) lines readable by windowing around the caret.
  const WINDOW = 36;
  const caretIndex = column - 1;
  const from = Math.max(0, caretIndex - WINDOW);
  const to = Math.min(fullLine.length, caretIndex + WINDOW);
  const prefix = from > 0 ? '…' : '';
  const suffix = to < fullLine.length ? '…' : '';
  return {
    line,
    column,
    snippet: {
      text: prefix + fullLine.slice(from, to) + suffix,
      caret: caretIndex - from + prefix.length,
    },
  };
}

function cleanNativeMessage(message: string): string {
  return message
    .replace(/^JSON\.parse: /, '')
    .replace(/, ".*" is not valid JSON$/s, '')
    .replace(/ (in JSON )?at position \d+.*$/s, '')
    .replace(/ at line \d+ column \d+ of the JSON data$/, '');
}

export function parseJson(input: string): JsonParseResult {
  const text = input.replace(/^﻿/, '');
  try {
    return { ok: true, value: JSON.parse(text) };
  } catch (error) {
    const diagnosis = diagnose(text);
    if (diagnosis) {
      return {
        ok: false,
        error: {
          message: diagnosis.message,
          position: diagnosis.position,
          ...locate(text, diagnosis.position),
        },
      };
    }
    const fallback = error instanceof Error ? cleanNativeMessage(error.message) : 'Invalid JSON';
    return { ok: false, error: { message: fallback.charAt(0).toUpperCase() + fallback.slice(1) } };
  }
}

export function indentValue(indent: JsonIndent): number | string {
  return indent === 'tab' ? '\t' : Number(indent);
}

export function stringifyJson(value: unknown, indent: JsonIndent): string {
  return JSON.stringify(value, null, indentValue(indent));
}

export function minifyJson(value: unknown): string {
  return JSON.stringify(value);
}

/** Short structural description, e.g. "Object · 4 keys". */
export function describeJson(value: unknown): string {
  if (Array.isArray(value))
    return `Array · ${value.length} ${value.length === 1 ? 'item' : 'items'}`;
  if (value === null) return 'null';
  if (typeof value === 'object') {
    const keys = Object.keys(value as object).length;
    return `Object · ${keys} ${keys === 1 ? 'key' : 'keys'}`;
  }
  return typeof value === 'string' ? 'String' : typeof value === 'number' ? 'Number' : 'Boolean';
}

export const SAMPLE_JSON = `{"name":"dtools","version":"0.1.0","private":true,"description":"Everyday tools for developers","tools":["json-formatter","uuid-generator","base64","color-converter","hash-generator","timestamp"],"settings":{"indent":2,"theme":"light","telemetry":null},"stats":{"users":1280,"uptime":99.98}}`;
