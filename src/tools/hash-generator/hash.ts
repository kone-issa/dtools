export type HashAlgorithm = 'SHA-256' | 'SHA-384' | 'SHA-512';

export const HASH_ALGORITHMS: Array<{ id: HashAlgorithm; bits: number }> = [
  { id: 'SHA-256', bits: 256 },
  { id: 'SHA-384', bits: 384 },
  { id: 'SHA-512', bits: 512 },
];

const encoder = new TextEncoder();

/** crypto.subtle only exists in secure contexts (HTTPS or localhost). */
export function isWebCryptoAvailable(): boolean {
  return typeof crypto !== 'undefined' && typeof crypto.subtle?.digest === 'function';
}

export async function hashText(text: string, algorithm: HashAlgorithm): Promise<ArrayBuffer> {
  return crypto.subtle.digest(algorithm, encoder.encode(text));
}

export function toHex(buffer: ArrayBuffer, uppercase = false): string {
  const hex = Array.from(new Uint8Array(buffer), (b) => b.toString(16).padStart(2, '0')).join('');
  return uppercase ? hex.toUpperCase() : hex;
}

export function toBase64(buffer: ArrayBuffer): string {
  return btoa(String.fromCharCode(...new Uint8Array(buffer)));
}

/** Normalizes a pasted hash for comparison: trims, drops whitespace, lowercases hex. */
export function normalizeHash(value: string): string {
  const compact = value.replace(/\s+/g, '');
  return /^[0-9a-fA-F]+$/.test(compact) ? compact.toLowerCase() : compact;
}
