export const MAX_UUIDS = 1000;

const hasRandomUUID = () => typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function';

/** Whether the native crypto.randomUUID() is used (it requires a secure context). */
export function usesNativeRandomUUID(): boolean {
  return hasRandomUUID();
}

/**
 * RFC 4122 version 4 UUID. Uses crypto.randomUUID() when available, otherwise
 * builds one from crypto.getRandomValues() (still cryptographically secure).
 */
export function uuidv4(): string {
  if (hasRandomUUID()) return crypto.randomUUID();

  if (typeof crypto === 'undefined' || typeof crypto.getRandomValues !== 'function') {
    throw new Error('Secure random number generation is not available in this browser.');
  }
  const bytes = crypto.getRandomValues(new Uint8Array(16));
  bytes[6] = (bytes[6] & 0x0f) | 0x40; // version 4
  bytes[8] = (bytes[8] & 0x3f) | 0x80; // RFC 4122 variant
  const hex = Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join('');
  return `${hex.slice(0, 8)}-${hex.slice(8, 12)}-${hex.slice(12, 16)}-${hex.slice(16, 20)}-${hex.slice(20)}`;
}

export function clampQuantity(quantity: number): number {
  if (!Number.isFinite(quantity)) return 1;
  return Math.min(MAX_UUIDS, Math.max(1, Math.round(quantity)));
}

export function generateUuids(quantity: number): string[] {
  return Array.from({ length: clampQuantity(quantity) }, uuidv4);
}

export function formatUuid(uuid: string, options: { uppercase: boolean; hyphens: boolean }): string {
  let result = options.hyphens ? uuid : uuid.replace(/-/g, '');
  if (options.uppercase) result = result.toUpperCase();
  return result;
}
