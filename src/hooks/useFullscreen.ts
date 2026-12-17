import { useCallback, useEffect, useRef, useState, type RefObject } from 'react';

export interface FullscreenControls<T extends HTMLElement> {
  ref: RefObject<T | null>;
  /** Whether this element is the one currently shown fullscreen. */
  active: boolean;
  /** False when the browser has no element Fullscreen API (e.g. iPhone Safari). */
  supported: boolean;
  toggle: () => void;
  exit: () => void;
}

/** Shows one element fullscreen with the browser Fullscreen API. */
export function useFullscreen<T extends HTMLElement>(): FullscreenControls<T> {
  const ref = useRef<T>(null);
  const [active, setActive] = useState(false);
  const supported = typeof document !== 'undefined' && document.fullscreenEnabled === true && typeof HTMLElement.prototype.requestFullscreen === 'function';

  useEffect(() => {
    if (!supported) return;
    const onChange = () => setActive(ref.current !== null && document.fullscreenElement === ref.current);
    document.addEventListener('fullscreenchange', onChange);
    return () => {
      document.removeEventListener('fullscreenchange', onChange);
      // Leaving the page while fullscreen would otherwise keep an empty fullscreen view.
      if (ref.current && document.fullscreenElement === ref.current) void document.exitFullscreen().catch(() => {});
    };
  }, [supported]);

  const exit = useCallback(() => {
    if (document.fullscreenElement) void document.exitFullscreen().catch(() => {});
  }, []);

  const toggle = useCallback(() => {
    const element = ref.current;
    if (!element || !supported) return;
    if (document.fullscreenElement === element) exit();
    else void element.requestFullscreen().catch(() => {});
  }, [supported, exit]);

  return { ref, active, supported, toggle, exit };
}
