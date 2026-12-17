export type Base64Result = { ok: true; value: string } | { ok: false; error: string };

const encoder = new TextEncoder();

function bytesToBinary(bytes: Uint8Array): string {
  // Chunked to avoid call-stack limits with String.fromCharCode on large inputs.
  let binary = '';
  const CHUNK = 0x8000;
  for (let i = 0; i < bytes.length; i += CHUNK) {
    binary += String.fromCharCode(...bytes.subarray(i, i + CHUNK));
  }
  return binary;
}

/** Encodes text as UTF-8 and then Base64. */
export function encodeBase64(text: string, options: { urlSafe?: boolean } = {}): string {
  const base64 = btoa(bytesToBinary(encoder.encode(text)));
  if (!options.urlSafe) return base64;
  return base64.replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

/**
 * Decodes standard or URL-safe Base64 (padding optional, whitespace ignored)
 * into UTF-8 text, with descriptive errors for invalid input.
 */
export function decodeBase64(input: string): Base64Result {
  const compact = input.replace(/\s+/g, '');
  if (!compact) return { ok: true, value: '' };

  const invalidIndex = compact.search(/[^A-Za-z0-9+/\-_=]/);
  if (invalidIndex !== -1) {
    return {
      ok: false,
      error: `Invalid character "${compact[invalidIndex]}" at position ${invalidIndex + 1}. Base64 only contains A–Z, a–z, 0–9, +, / (or - and _ when URL-safe) and = padding.`,
    };
  }

  const firstPad = compact.indexOf('=');
  if (firstPad !== -1 && !/^=+$/.test(compact.slice(firstPad))) {
    return { ok: false, error: 'Padding characters (=) can only appear at the end of the input.' };
  }

  const body = compact.replace(/=+$/, '').replace(/-/g, '+').replace(/_/g, '/');
  if (body.length % 4 === 1) {
    return {
      ok: false,
      error:
        'The input length is not valid for Base64 - it looks truncated or has an extra character.',
    };
  }
  const padded = body + '='.repeat((4 - (body.length % 4)) % 4);

  let binary: string;
  try {
    binary = atob(padded);
  } catch {
    return { ok: false, error: 'The input is not valid Base64.' };
  }

  const bytes = Uint8Array.from(binary, (char) => char.charCodeAt(0));
  try {
    return { ok: true, value: new TextDecoder('utf-8', { fatal: true }).decode(bytes) };
  } catch {
    return {
      ok: false,
      error: `Decoded ${bytes.length} bytes, but they are not valid UTF-8 text (the data may be binary, such as an image or compressed file).`,
    };
  }
}
