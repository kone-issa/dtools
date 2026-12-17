/** Lets any part of the UI open global overlays without prop drilling. */
export const OPEN_PALETTE_EVENT = 'dtools:open-palette';
export const OPEN_SHORTCUTS_EVENT = 'dtools:open-shortcuts';

/** Opens the command palette (Ctrl/⌘ K). */
export function openSearch(): void {
  window.dispatchEvent(new Event(OPEN_PALETTE_EVENT));
}

/** Opens the keyboard shortcuts dialog (?). */
export function openShortcuts(): void {
  window.dispatchEvent(new Event(OPEN_SHORTCUTS_EVENT));
}

/** True when the event target is somewhere the user is typing, so single-key shortcuts must not fire. */
export function isTypingTarget(target: EventTarget | null): boolean {
  if (!(target instanceof HTMLElement)) return false;
  return target.isContentEditable || ['INPUT', 'TEXTAREA', 'SELECT'].includes(target.tagName);
}
