import { runRegex, type RegexRunResult } from './regex';

export interface RegexWorkerRequest {
  id: number;
  pattern: string;
  flags: string;
  text: string;
}

// The app compiles with the DOM lib, so describe the worker scope's API explicitly.
const scope = self as unknown as {
  onmessage: ((event: MessageEvent<RegexWorkerRequest>) => void) | null;
  postMessage: (message: { id: number; result: RegexRunResult }) => void;
};

/** Runs matching off the main thread so a catastrophic pattern cannot freeze the page. */
scope.onmessage = (event) => {
  const { id, pattern, flags, text } = event.data;
  let result: RegexRunResult;
  try {
    result = runRegex(pattern, flags, text);
  } catch (error) {
    result = { ok: false, error: error instanceof Error ? error.message : 'Unexpected error while matching.' };
  }
  scope.postMessage({ id, result });
};
