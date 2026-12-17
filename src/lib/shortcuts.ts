import { modKeyLabel } from '@/components/common/Kbd';

export interface ShortcutInfo {
  keys: string[];
  description: string;
  /** Where the shortcut applies. */
  scope: 'Global' | 'Command palette' | 'Tools';
}

/**
 * Single source of truth for the shortcuts shown in the UI. Ctrl/⌘ F is left to
 * the browser's find-in-page on purpose: overriding it would break a core browser feature.
 */
export const SHORTCUTS: ShortcutInfo[] = [
  { keys: [modKeyLabel, 'K'], description: 'Open the command palette', scope: 'Global' },
  { keys: ['/'], description: 'Open the command palette (when not typing)', scope: 'Global' },
  { keys: ['?'], description: 'Show keyboard shortcuts (when not typing)', scope: 'Global' },
  { keys: ['Esc'], description: 'Close the palette, dialog or menu', scope: 'Global' },
  { keys: ['↑', '↓'], description: 'Move through results', scope: 'Command palette' },
  { keys: ['↵'], description: 'Open the selected result', scope: 'Command palette' },
  { keys: [modKeyLabel, '↵'], description: 'Format JSON (JSON Formatter) · Generate (UUID Generator)', scope: 'Tools' },
];
