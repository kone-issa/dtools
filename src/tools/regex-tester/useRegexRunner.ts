import { useEffect, useRef, useState } from 'react';
import { runRegex, type RegexRunResult } from './regex';
import type { RegexWorkerRequest } from './regex.worker';

/** How long a single run may take before it is stopped. */
export const REGEX_TIMEOUT_MS = 1500;
const DEBOUNCE_MS = 150;
const MAIN_THREAD_LIMIT = 20000;

export type RunnerState =
  | { status: 'idle' }
  | { status: 'running' }
  | { status: 'timeout' }
  | { status: 'done'; result: RegexRunResult };

function createWorker(): Worker | null {
  if (typeof Worker === 'undefined') return null;
  try {
    return new Worker(new URL('./regex.worker.ts', import.meta.url), { type: 'module' });
  } catch {
    return null;
  }
}

/**
 * Debounced regex execution in a Web Worker. A run that exceeds the time limit
 * (e.g. catastrophic backtracking) is cancelled by terminating the worker, and a
 * new run cancels a busy one. Without Worker support it falls back to the main
 * thread with an input size limit.
 */
export function useRegexRunner(pattern: string, flags: string, text: string): RunnerState {
  const [state, setState] = useState<RunnerState>({ status: 'idle' });
  const workerRef = useRef<Worker | null>(null);
  const busyRef = useRef(false);
  const requestId = useRef(0);

  useEffect(() => () => workerRef.current?.terminate(), []);

  useEffect(() => {
    if (!pattern) {
      if (busyRef.current && workerRef.current) {
        workerRef.current.terminate();
        workerRef.current = null;
        busyRef.current = false;
      }
      requestId.current += 1;
      setState({ status: 'idle' });
      return;
    }
    const id = ++requestId.current;
    let timeout: number | undefined;

    const debounce = window.setTimeout(() => {
      setState({ status: 'running' });
      // A busy worker may be stuck on a previous pattern: replace it rather than queueing behind it.
      if (busyRef.current && workerRef.current) {
        workerRef.current.terminate();
        workerRef.current = null;
      }
      if (!workerRef.current) workerRef.current = createWorker();
      const worker = workerRef.current;

      if (!worker) {
        setState({
          status: 'done',
          result:
            text.length > MAIN_THREAD_LIMIT
              ? { ok: false, error: 'Background matching is unavailable in this browser; shorten the test text to under 20,000 characters.' }
              : runRegex(pattern, flags, text),
        });
        return;
      }

      worker.onmessage = (event: MessageEvent<{ id: number; result: RegexRunResult }>) => {
        if (event.data.id !== requestId.current) return;
        busyRef.current = false;
        window.clearTimeout(timeout);
        setState({ status: 'done', result: event.data.result });
      };
      worker.onerror = (event) => {
        event.preventDefault();
        busyRef.current = false;
        window.clearTimeout(timeout);
        setState({ status: 'done', result: { ok: false, error: 'The regex engine failed unexpectedly.' } });
      };
      busyRef.current = true;
      const request: RegexWorkerRequest = { id, pattern, flags, text };
      worker.postMessage(request);

      timeout = window.setTimeout(() => {
        // The only way to interrupt a busy worker is to terminate it.
        worker.terminate();
        if (workerRef.current === worker) workerRef.current = null;
        busyRef.current = false;
        if (id === requestId.current) setState({ status: 'timeout' });
      }, REGEX_TIMEOUT_MS);
    }, DEBOUNCE_MS);

    return () => {
      window.clearTimeout(debounce);
      window.clearTimeout(timeout);
    };
  }, [pattern, flags, text]);

  return state;
}
