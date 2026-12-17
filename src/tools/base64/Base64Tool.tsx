import { Button } from '@/components/common/Button';
import { Callout } from '@/components/common/Callout';
import { CopyButton } from '@/components/common/CopyButton';
import { SegmentedControl } from '@/components/common/SegmentedControl';
import { Switch } from '@/components/common/Switch';
import { InputArea, OutputArea } from '@/components/tools/CodeArea';
import { useToast } from '@/context/ToastContext';
import { byteLength, formatBytes, formatNumber } from '@/lib/format';
import { ArrowDownUp, ArrowLeftRight, Lock, LockOpen, Trash2 } from 'lucide-react';
import { useMemo, useState } from 'react';
import { decodeBase64, encodeBase64, type Base64Result } from './base64';

type Mode = 'encode' | 'decode';

const MODE_OPTIONS = [
  { value: 'encode' as const, label: 'Encode', icon: Lock },
  { value: 'decode' as const, label: 'Decode', icon: LockOpen },
];

function meta(text: string): string {
  if (!text) return '';
  return `${formatNumber(text.length)} chars · ${formatBytes(byteLength(text))}`;
}

export default function Base64Tool() {
  const { toast } = useToast();
  const [mode, setMode] = useState<Mode>('encode');
  const [input, setInput] = useState('');
  const [urlSafe, setUrlSafe] = useState(false);

  const result = useMemo<Base64Result>(
    () =>
      mode === 'encode'
        ? { ok: true, value: encodeBase64(input, { urlSafe }) }
        : decodeBase64(input),
    [mode, input, urlSafe]
  );
  const output = result.ok ? result.value : '';
  const encoding = mode === 'encode';

  const swap = () => {
    setInput(output);
    setMode(encoding ? 'decode' : 'encode');
    toast(`Output moved to input · switched to ${encoding ? 'decode' : 'encode'}`, 'info');
  };

  const clear = () => {
    setInput('');
    toast('Fields cleared', 'info');
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-4">
          <SegmentedControl label="Mode" options={MODE_OPTIONS} value={mode} onChange={setMode} />
          {encoding ? (
            <Switch label="URL-safe output" checked={urlSafe} onChange={setUrlSafe} />
          ) : (
            <span className="text-xs text-zinc-500">
              Accepts standard and URL-safe Base64 · whitespace is ignored
            </span>
          )}
        </div>
        <Button variant="ghost" icon={Trash2} onClick={clear} disabled={!input}>
          Clear
        </Button>
      </div>

      <div className="grid items-stretch gap-3 lg:grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)]">
        <InputArea
          id="base64-input"
          label={encoding ? 'Text' : 'Base64'}
          value={input}
          onChange={setInput}
          invalid={!result.ok}
          mono={!encoding}
          placeholder={
            encoding
              ? 'Type or paste text to encode - emoji and accents are supported ✓'
              : 'Paste Base64 to decode, e.g. SGVsbG8sIHdvcmxkIQ=='
          }
          meta={meta(input)}
          minHeightClass="min-h-56 lg:min-h-[360px]"
        />

        <div className="flex items-center justify-center">
          <Button
            iconOnly
            icon={ArrowLeftRight}
            onClick={swap}
            disabled={!output}
            aria-label="Use output as input and switch mode"
            title="Use output as input and switch mode"
            className="hidden lg:inline-flex"
          />
          <Button
            icon={ArrowDownUp}
            onClick={swap}
            disabled={!output}
            size="sm"
            className="lg:hidden"
          >
            Use output as input
          </Button>
        </div>

        <OutputArea
          id="base64-output"
          label={encoding ? 'Base64' : 'Text'}
          value={output}
          emptyText={
            encoding
              ? 'The Base64 result will appear here as you type.'
              : 'The decoded text will appear here as you type.'
          }
          meta={meta(output)}
          minHeightClass="min-h-56 lg:min-h-[360px]"
          actions={
            <CopyButton value={output} label={encoding ? 'Base64' : 'Decoded text'} showText />
          }
        />
      </div>

      {!result.ok && (
        <Callout variant="error" title="Unable to decode">
          {result.error}
        </Callout>
      )}
    </div>
  );
}
