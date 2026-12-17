/**
 * Schedules timer deadlines and a 1-second tick, in a Web Worker when possible
 * (not throttled in background tabs), with a main-thread fallback.
 */
export interface AlarmClock {
  /** Calls `onDue(id)` once `at` (an absolute timestamp) is reached. Replaces any alarm with the same id. */
  set: (id: string, at: number) => void;
  clear: (id: string) => void;
  /** Turns the once-a-second `onTick` callback on or off. */
  tick: (on: boolean) => void;
  dispose: () => void;
}

export function createAlarmClock(onDue: (id: string) => void, onTick: () => void): AlarmClock {
  let worker: Worker | null = null;
  try {
    worker = new Worker(new URL('./alarm.worker.ts', import.meta.url), { type: 'module' });
    worker.onmessage = (event: MessageEvent<{ type: 'due'; id: string } | { type: 'tick' }>) => {
      if (event.data.type === 'due') onDue(event.data.id);
      else onTick();
    };
  } catch {
    worker = null;
  }

  if (worker) {
    const w = worker;
    return {
      set: (id, at) => w.postMessage({ type: 'set', id, at }),
      clear: (id) => w.postMessage({ type: 'clear', id }),
      tick: (on) => w.postMessage({ type: 'tick', on }),
      dispose: () => w.terminate(),
    };
  }

  const alarms = new Map<string, number>();
  let ticker: number | null = null;
  const arm = (id: string, at: number) => {
    const delay = at - Date.now();
    if (delay <= 0) {
      alarms.delete(id);
      onDue(id);
      return;
    }
    alarms.set(id, window.setTimeout(() => arm(id, at), Math.min(delay, 60_000)));
  };
  const clear = (id: string) => {
    const existing = alarms.get(id);
    if (existing !== undefined) window.clearTimeout(existing);
    alarms.delete(id);
  };
  return {
    set: (id, at) => {
      clear(id);
      arm(id, at);
    },
    clear,
    tick: (on) => {
      if (on && ticker === null) ticker = window.setInterval(onTick, 1000);
      if (!on && ticker !== null) {
        window.clearInterval(ticker);
        ticker = null;
      }
    },
    dispose: () => {
      alarms.forEach((id) => window.clearTimeout(id));
      alarms.clear();
      if (ticker !== null) window.clearInterval(ticker);
    },
  };
}
