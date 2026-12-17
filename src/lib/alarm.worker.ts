/**
 * Background alarm clock for the Time Tools. Browsers heavily throttle timers
 * on the main thread of a hidden tab (down to once a minute), but not in a
 * dedicated worker, so deadlines and the once-a-second tick are kept here.
 */
type Message = { type: 'set'; id: string; at: number } | { type: 'clear'; id: string } | { type: 'tick'; on: boolean };

const scope = self as unknown as {
  onmessage: ((event: MessageEvent<Message>) => void) | null;
  postMessage: (message: unknown) => void;
};

const alarms = new Map<string, ReturnType<typeof setTimeout>>();
let ticker: ReturnType<typeof setInterval> | null = null;

function arm(id: string, at: number) {
  const delay = at - Date.now();
  if (delay <= 0) {
    alarms.delete(id);
    scope.postMessage({ type: 'due', id });
    return;
  }
  // Re-check at least every minute so a system sleep or clock change is caught.
  alarms.set(id, setTimeout(() => arm(id, at), Math.min(delay, 60_000)));
}

scope.onmessage = (event) => {
  const message = event.data;
  if (message.type === 'tick') {
    if (message.on && ticker === null) ticker = setInterval(() => scope.postMessage({ type: 'tick' }), 1000);
    if (!message.on && ticker !== null) {
      clearInterval(ticker);
      ticker = null;
    }
    return;
  }
  const existing = alarms.get(message.id);
  if (existing !== undefined) clearTimeout(existing);
  alarms.delete(message.id);
  if (message.type === 'set') arm(message.id, message.at);
};
