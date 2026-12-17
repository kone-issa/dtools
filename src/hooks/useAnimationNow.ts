import { useEffect, useState } from 'react';

/**
 * Current time refreshed on every animation frame while `active`. It only
 * drives the display: timers compute their values from timestamps, so a
 * delayed or skipped frame (e.g. in a background tab) never affects accuracy.
 */
export function useAnimationNow(active: boolean): number {
  const [now, setNow] = useState(() => Date.now());

  useEffect(() => {
    if (!active) {
      setNow(Date.now());
      return;
    }
    let frame = 0;
    const loop = () => {
      setNow(Date.now());
      frame = window.requestAnimationFrame(loop);
    };
    frame = window.requestAnimationFrame(loop);
    // Frames stop in hidden tabs; repaint immediately when the tab is shown again.
    const onVisible = () => {
      if (!document.hidden) setNow(Date.now());
    };
    document.addEventListener('visibilitychange', onVisible);
    return () => {
      window.cancelAnimationFrame(frame);
      document.removeEventListener('visibilitychange', onVisible);
    };
  }, [active]);

  return now;
}
