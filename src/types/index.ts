import type { LucideIcon } from 'lucide-react';

export type ToolId =
  | 'json-formatter'
  | 'uuid-generator'
  | 'base64'
  | 'color-converter'
  | 'hash-generator'
  | 'timestamp'
  | 'jwt-decoder'
  | 'url-encoder'
  | 'regex-tester'
  | 'json-diff'
  | 'markdown-preview'
  | 'cron-generator'
  | 'countdown-timer'
  | 'stopwatch'
  | 'focus-timer';

export type ToolCategory = 'Formatters' | 'Generators' | 'Encoders' | 'Converters' | 'Security' | 'Text' | 'Time Tools';

export interface ToolDefinition {
  id: ToolId;
  name: string;
  /** One-line summary used on cards and in search results. */
  description: string;
  /** Longer explanation shown at the top of the tool page. */
  longDescription: string;
  category: ToolCategory;
  icon: LucideIcon;
  /** Extra search terms. */
  keywords: string[];
  featured: boolean;
  /** Short mono label shown on cards, e.g. `json.format`. */
  command: string;
  highlights: string[];
}

export interface RecentEntry {
  id: ToolId;
  usedAt: number;
}

export type JsonIndent = '2' | '4' | 'tab';
export type TimestampUnit = 'auto' | 's' | 'ms';
export type ThemePreference = 'light' | 'dark' | 'system';

export interface Preferences {
  jsonIndent: JsonIndent;
  uuidQuantity: number;
  uuidUppercase: boolean;
  uuidHyphens: boolean;
  timestampUnit: TimestampUnit;
  hashUppercase: boolean;
  trackRecent: boolean;
  theme: ThemePreference;
}

export type Route =
  | { name: 'dashboard' }
  | { name: 'tools' }
  | { name: 'favorites' }
  | { name: 'recent' }
  | { name: 'settings' }
  | { name: 'tool'; id: ToolId }
  | { name: 'not-found' };

export type ToastVariant = 'success' | 'error' | 'info';
