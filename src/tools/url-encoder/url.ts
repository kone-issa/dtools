export type UrlScope = 'component' | 'full';
export type UrlResult = { ok: true; value: string } | { ok: false; error: string };

/**
 * Percent-encodes text. "component" escapes everything except A–Z a–z 0–9 - _ . ! ~ * ' ( )
 * (encodeURIComponent); "full" keeps URL syntax such as : / ? # & = intact (encodeURI).
 */
export function encodeUrl(text: string, options: { scope: UrlScope; spaceAsPlus?: boolean }): UrlResult {
  try {
    const encoded = options.scope === 'component' ? encodeURIComponent(text) : encodeURI(text);
    return { ok: true, value: options.spaceAsPlus ? encoded.replace(/%20/g, '+') : encoded };
  } catch {
    return { ok: false, error: 'The text contains an unpaired surrogate character (broken emoji or invalid Unicode), which cannot be encoded.' };
  }
}

/** Finds the first "%" that is not followed by two hex digits. */
function findMalformedEscape(text: string): number {
  const match = /%(?![0-9A-Fa-f]{2})/.exec(text);
  return match ? match.index : -1;
}

/** Finds the start of the first run of %XX escapes that is not valid UTF-8. */
function findInvalidUtf8Run(text: string): number {
  const runs = /(?:%[0-9A-Fa-f]{2})+/g;
  for (let match = runs.exec(text); match; match = runs.exec(text)) {
    try {
      decodeURIComponent(match[0]);
    } catch {
      return match.index;
    }
  }
  return -1;
}

/** Decodes percent-encoded text, explaining exactly where malformed input is. */
export function decodeUrl(text: string, options: { scope: UrlScope; plusAsSpace?: boolean }): UrlResult {
  const source = options.plusAsSpace ? text.replace(/\+/g, ' ') : text;
  const malformed = findMalformedEscape(source);
  if (malformed !== -1) {
    const sample = source.slice(malformed, malformed + 3);
    return {
      ok: false,
      error: `“${sample}” at position ${malformed + 1} is not a valid escape: “%” must be followed by two hexadecimal digits (e.g. %20). Encode a literal percent sign as %25.`,
    };
  }
  try {
    return { ok: true, value: options.scope === 'component' ? decodeURIComponent(source) : decodeURI(source) };
  } catch {
    const position = findInvalidUtf8Run(source);
    const where = position === -1 ? '' : ` at position ${position + 1}`;
    return { ok: false, error: `The percent-encoded bytes${where} do not form valid UTF-8 text.` };
  }
}

export interface QueryParam {
  key: string;
  value: string;
}

/**
 * Extracts query parameters from a full URL or a bare query string. Values are
 * decoded with form rules (+ means space). Returns null when there is no query.
 */
export function parseQueryParams(text: string): QueryParam[] | null {
  const trimmed = text.trim();
  if (!trimmed) return null;
  let query: string;
  const questionMark = trimmed.indexOf('?');
  if (questionMark !== -1) {
    query = trimmed.slice(questionMark + 1);
  } else if (trimmed.includes('=') && !/\s/.test(trimmed)) {
    query = trimmed;
  } else {
    return null;
  }
  query = query.split('#')[0];
  if (!query) return null;
  try {
    const params = [...new URLSearchParams(query)].map(([key, value]) => ({ key, value }));
    return params.length ? params : null;
  } catch {
    return null;
  }
}
