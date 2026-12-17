import { decodeBase64, encodeBase64 } from '@/tools/base64/base64';

export type JwtSegment = 'header' | 'payload' | 'signature';

export type JwtClaims = Record<string, unknown>;

export type JwtDecodeResult =
  | {
      ok: true;
      header: JwtClaims;
      payload: JwtClaims;
      /** Raw Base64URL segments, in order. */
      parts: [string, string, string];
    }
  | { ok: false; error: string; segment?: JwtSegment };

export type TimeClaimName = 'exp' | 'iat' | 'nbf';

export type TimeClaim =
  | { name: TimeClaimName; present: false }
  | { name: TimeClaimName; present: true; valid: true; seconds: number; date: Date }
  | { name: TimeClaimName; present: true; valid: false; raw: unknown };

export type TokenStatus =
  | { kind: 'expired'; at: Date }
  | { kind: 'not-yet-valid'; at: Date }
  | { kind: 'valid'; until: Date }
  | { kind: 'no-expiry' };

const SEGMENT_LABELS: Record<JwtSegment, string> = { header: 'header', payload: 'payload', signature: 'signature' };
const BASE64URL_CHAR = /[^A-Za-z0-9_-]/;

function decodeJsonSegment(raw: string, segment: 'header' | 'payload'): { ok: true; value: JwtClaims } | { ok: false; error: string; segment: JwtSegment } {
  const name = SEGMENT_LABELS[segment];
  if (!raw) return { ok: false, error: `The ${name} segment is empty.`, segment };
  const decoded = decodeBase64(raw);
  if (!decoded.ok) return { ok: false, error: `The ${name} segment is not valid Base64URL: ${decoded.error}`, segment };
  let value: unknown;
  try {
    value = JSON.parse(decoded.value);
  } catch {
    const preview = decoded.value.length > 60 ? `${decoded.value.slice(0, 60)}…` : decoded.value;
    return { ok: false, error: `The ${name} decodes to text that is not valid JSON: “${preview}”.`, segment };
  }
  if (typeof value !== 'object' || value === null || Array.isArray(value)) {
    return { ok: false, error: `The ${name} must be a JSON object, but it decodes to ${Array.isArray(value) ? 'an array' : JSON.stringify(value)}.`, segment };
  }
  return { ok: true, value: value as JwtClaims };
}

/**
 * Decodes a JWS-compact JWT (header.payload.signature). This only reads the
 * token: it never verifies the signature, so the claims must not be trusted.
 */
export function decodeJwt(input: string): JwtDecodeResult {
  // Tolerate copy-paste artefacts: surrounding whitespace, line breaks and a "Bearer " prefix.
  const token = input.trim().replace(/^bearer\s+/i, '').replace(/\s+/g, '');
  if (!token) return { ok: false, error: 'Paste a token to decode it.' };

  const parts = token.split('.');
  if (parts.length === 5) {
    return { ok: false, error: 'This looks like an encrypted token (JWE, 5 parts). Its contents cannot be read without the decryption key.' };
  }
  if (parts.length !== 3) {
    return {
      ok: false,
      error: `A JWT has 3 parts separated by dots (header.payload.signature), but this token has ${parts.length} ${parts.length === 1 ? 'part' : 'parts'}.`,
    };
  }

  const segments: JwtSegment[] = ['header', 'payload', 'signature'];
  for (let index = 0; index < 3; index += 1) {
    const match = BASE64URL_CHAR.exec(parts[index]);
    if (match) {
      const segment = segments[index];
      return {
        ok: false,
        segment,
        error: `The ${SEGMENT_LABELS[segment]} contains “${match[0]}” at position ${match.index + 1}, which is not a Base64URL character (A–Z, a–z, 0–9, - and _).`,
      };
    }
  }

  const header = decodeJsonSegment(parts[0], 'header');
  if (!header.ok) return header;
  const payload = decodeJsonSegment(parts[1], 'payload');
  if (!payload.ok) return payload;

  return { ok: true, header: header.value, payload: payload.value, parts: [parts[0], parts[1], parts[2]] };
}

/** Reads a NumericDate claim (seconds since the epoch). */
export function readTimeClaim(payload: JwtClaims, name: TimeClaimName): TimeClaim {
  if (!(name in payload)) return { name, present: false };
  const raw = payload[name];
  if (typeof raw !== 'number' || !Number.isFinite(raw)) return { name, present: true, valid: false, raw };
  const date = new Date(raw * 1000);
  if (Number.isNaN(date.getTime())) return { name, present: true, valid: false, raw };
  return { name, present: true, valid: true, seconds: raw, date };
}

export function tokenStatus(payload: JwtClaims, now = Date.now()): TokenStatus {
  const exp = readTimeClaim(payload, 'exp');
  const nbf = readTimeClaim(payload, 'nbf');
  if (exp.present && exp.valid && exp.date.getTime() <= now) return { kind: 'expired', at: exp.date };
  if (nbf.present && nbf.valid && nbf.date.getTime() > now) return { kind: 'not-yet-valid', at: nbf.date };
  if (exp.present && exp.valid) return { kind: 'valid', until: exp.date };
  return { kind: 'no-expiry' };
}

/** A realistic but unsigned example token (fake signature) valid for one hour from `now`. */
export function buildSampleToken(now = Date.now()): string {
  const seconds = Math.floor(now / 1000);
  const header = encodeBase64(JSON.stringify({ alg: 'HS256', typ: 'JWT' }), { urlSafe: true });
  const payload = encodeBase64(
    JSON.stringify({ sub: '1234567890', name: 'Ada Lovelace', role: 'admin', iat: seconds, nbf: seconds, exp: seconds + 3600 }),
    { urlSafe: true },
  );
  const signature = encodeBase64('dtools-sample-signature-not-real', { urlSafe: true });
  return `${header}.${payload}.${signature}`;
}
