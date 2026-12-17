import { useEffect, useRef } from 'react';
import { isTypingTarget } from '@/lib/ui-events';

/** Single-key shortcuts for a timer page, e.g. `{ ' ': toggle, r: reset }`. */
export type TimerShortcutMap = Partial<Record<' ' | 'r' | 'l' | 'f' | 's', () => void>>;

/**
 * Listens for single-key shortcuts on a timer page. Ignored while typing, with
 * a modifier key, inside an open dialog, and for Space on a focused control
 * (where Space already activates that control).
 */
export function useTimerShortcuts(shortcuts: TimerShortcutMap): void {
  const ref = useRef(shortcuts);
  useEffect(() => {
    ref.current = shortcuts;
  });

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.defaultPrevented || event.repeat || event.ctrlKey || event.metaKey || event.altKey) return;
      const target = event.target;
      if (isTypingTarget(target)) return;
      if (target instanceof Element && target.closest('[role=dialog]')) return;
      const key = event.key === ' ' ? ' ' : event.key.toLowerCase();
      if (key === ' ' && target instanceof Element && target.closest('button, a, [role=switch], [role=radio], summary')) return;
      const handler = ref.current[key as keyof TimerShortcutMap];
      if (!handler) return;
      event.preventDefault();
      handler();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);
}
