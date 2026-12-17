import { Button } from '@/components/common/Button';
import { Callout } from '@/components/common/Callout';
import { CopyButton } from '@/components/common/CopyButton';
import { DownloadButton } from '@/components/common/DownloadButton';
import { Kbd, modKeyLabel } from '@/components/common/Kbd';
import { SegmentedControl } from '@/components/common/SegmentedControl';
import { InputArea, OutputArea } from '@/components/tools/CodeArea';
import { useAppState } from '@/context/AppStateContext';
import { useToast } from '@/context/ToastContext';
import { byteLength, countLines, formatBytes, pluralize } from '@/lib/format';
import type { JsonIndent } from '@/types';
import { CircleCheck, FileCode2, Minimize2, Trash2, WandSparkles } from 'lucide-react';
import { useRef, useState, type KeyboardEvent } from 'react';
import {
  describeJson,
  minifyJson,
  parseJson,
  SAMPLE_JSON,
  stringifyJson,
  type JsonErrorDetails,
} from './json';

type Action = 'format' | 'minify' | 'validate';

type Status =
  | { kind: 'idle' }
  | { kind: 'empty' }
  | { kind: 'success'; title: string; detail: string }
  | { kind: 'error'; error: JsonErrorDetails };

const INDENT_OPTIONS = [
  { value: '2' as const, label: '2 spaces' },
  { value: '4' as const, label: '4 spaces' },
  { value: 'tab' as const, label: 'Tab' },
];

function sizeMeta(text: string): string {
  if (!text) return '';
  return `${pluralize(countLines(text), 'line')} · ${formatBytes(byteLength(text))}`;
}

function ErrorSnippet({ error }: { error: JsonErrorDetails }) {
  if (!error.snippet || error.line === undefined) return null;
  const gutter = `${error.line} │ `;
  return (
    <pre className="mt-2.5 overflow-x-auto rounded-md bg-page px-3 py-2 font-mono text-xs leading-5 text-zinc-800">
      <span className="text-zinc-400 select-none">{gutter}</span>
      {error.snippet.text}
      {'\n'}
      <span className="font-bold text-red-600 select-none">
        {' '.repeat(gutter.length + error.snippet.caret)}^
      </span>
    </pre>
  );
}

export default function JsonFormatter() {
  const { preferences } = useAppState();
  const { toast } = useToast();
  const [input, setInput] = useState('');
  const [output, setOutput] = useState('');
  const [indent, setIndent] = useState<JsonIndent>(preferences.jsonIndent);
  const [status, setStatus] = useState<Status>({ kind: 'idle' });
  const [lastAction, setLastAction] = useState<Action | null>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  const run = (action: Action, source = input, indentation = indent) => {
    setLastAction(action);
    if (!source.trim()) {
      setOutput('');
      setStatus({ kind: 'empty' });
      return;
    }

    const result = parseJson(source);
    if (!result.ok) {
      setOutput('');
      setStatus({ kind: 'error', error: result.error });
      return;
    }

    const summary = describeJson(result.value);
    if (action === 'format') {
      const formatted = stringifyJson(result.value, indentation);
      setOutput(formatted);
      setStatus({
        kind: 'success',
        title: 'Formatted',
        detail: `${summary} · ${sizeMeta(formatted)}`,
      });
    } else if (action === 'minify') {
      const minified = minifyJson(result.value);
      const before = byteLength(source);
      const after = byteLength(minified);
      const saved = before > 0 ? Math.max(0, Math.round((1 - after / before) * 100)) : 0;
      setOutput(minified);
      setStatus({
        kind: 'success',
        title: 'Minified',
        detail: `${summary} · ${formatBytes(before)} ==> ${formatBytes(after)} (${saved}% smaller)`,
      });
    } else {
      setStatus({ kind: 'success', title: 'Valid JSON', detail: summary });
    }
  };

  const changeIndent = (value: JsonIndent) => {
    setIndent(value);
    if (lastAction === 'format' && output) run('format', input, value);
  };

  const loadSample = () => {
    setInput(SAMPLE_JSON);
    run('format', SAMPLE_JSON);
  };

  const clear = () => {
    setInput('');
    setOutput('');
    setStatus({ kind: 'idle' });
    setLastAction(null);
    toast('Input and output cleared', 'info');
    textareaRef.current?.focus();
  };

  const jumpToError = (position: number) => {
    const textarea = textareaRef.current;
    if (!textarea) return;
    textarea.focus();
    textarea.setSelectionRange(position, Math.min(position + 1, textarea.value.length));
    const line = textarea.value.slice(0, position).split('\n').length;
    const lineHeight = parseFloat(getComputedStyle(textarea).lineHeight) || 24;
    textarea.scrollTop = Math.max(0, (line - 3) * lineHeight);
  };

  const onKeyDown = (event: KeyboardEvent<HTMLTextAreaElement>) => {
    if (event.key === 'Enter' && (event.ctrlKey || event.metaKey)) {
      event.preventDefault();
      run('format');
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          <Button variant="primary" icon={WandSparkles} onClick={() => run('format')}>
            Format
          </Button>
          <Button icon={Minimize2} onClick={() => run('minify')}>
            Minify
          </Button>
          <Button icon={CircleCheck} onClick={() => run('validate')}>
            Validate
          </Button>
          <span className="mx-1 hidden h-6 w-px bg-surface-strong sm:block" aria-hidden="true" />
          <div className="flex items-center gap-2">
            <span className="text-xs font-medium text-zinc-500">Indent</span>
            <SegmentedControl
              label="Indentation"
              options={INDENT_OPTIONS}
              value={indent}
              onChange={changeIndent}
            />
          </div>
        </div>
        <div className="flex items-center gap-1">
          <Button variant="ghost" icon={FileCode2} onClick={loadSample}>
            Sample
          </Button>
          <Button
            variant="ghost"
            icon={Trash2}
            onClick={clear}
            disabled={!input && !output && status.kind === 'idle'}
          >
            Clear
          </Button>
        </div>
      </div>

      {status.kind === 'empty' && (
        <Callout variant="info" title="Nothing to process yet">
          Paste or type some JSON in the input panel, or load the sample to try it out.
        </Callout>
      )}
      {status.kind === 'success' && (
        <Callout variant="success" title={status.title}>
          {status.detail}
        </Callout>
      )}
      {status.kind === 'error' && (
        <Callout
          variant="error"
          title={
            status.error.line !== undefined
              ? `Invalid JSON at line ${status.error.line}, column ${status.error.column}`
              : 'Invalid JSON'
          }
          action={
            status.error.position !== undefined ? (
              <Button size="sm" onClick={() => jumpToError(status.error.position!)}>
                Show in input
              </Button>
            ) : undefined
          }
        >
          {status.error.message}.
          <ErrorSnippet error={status.error} />
        </Callout>
      )}

      <div className="grid gap-4 lg:grid-cols-2">
        <InputArea
          id="json-input"
          label="Input"
          value={input}
          onChange={setInput}
          onKeyDown={onKeyDown}
          textareaRef={textareaRef}
          invalid={status.kind === 'error'}
          placeholder={'Paste JSON here, e.g. {"hello": "world"}'}
          meta={sizeMeta(input)}
          minHeightClass="min-h-80 lg:min-h-[460px]"
        />
        <OutputArea
          id="json-output"
          label="Output"
          value={output}
          emptyText="Formatted or minified JSON will appear here."
          meta={sizeMeta(output)}
          minHeightClass="min-h-80 lg:min-h-[460px]"
          actions={
            <>
              <DownloadButton content={output} filename="formatted.json" mimeType="application/json">
                .json
              </DownloadButton>
              <CopyButton value={output} label="JSON output" showText />
            </>
          }
        />
      </div>

      <p className="text-xs text-zinc-400">
        Tip: press <Kbd>{modKeyLabel}</Kbd> <Kbd>Enter</Kbd> in the input to format.
      </p>
    </div>
  );
}
