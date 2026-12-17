import { useMemo, useState } from 'react';
import { ArrowDownUp, ArrowLeftRight, Lock, LockOpen, Trash2 } from 'lucide-react';
import { Button } from '@/components/common/Button';
import { Callout } from '@/components/common/Callout';
import { CopyButton } from '@/components/common/CopyButton';
import { Panel } from '@/components/common/Panel';
import { SegmentedControl } from '@/components/common/SegmentedControl';
import { Switch } from '@/components/common/Switch';
import { InputArea, OutputArea } from '@/components/tools/CodeArea';
import { useToast } from '@/context/ToastContext';
import { formatNumber, pluralize } from '@/lib/format';
import { decodeUrl, encodeUrl, parseQueryParams, type UrlResult, type UrlScope } from './url';

type Mode = 'encode' | 'decode';

const MODE_OPTIONS = [
  { value: 'encode' as const, label: 'Encode', icon: Lock },
  { value: 'decode' as const, label: 'Decode', icon: LockOpen },
];

const SCOPE_OPTIONS = [
  { value: 'component' as const, label: 'Component' },
  { value: 'full' as const, label: 'Full URL' },
];

const SCOPE_HINTS: Record<UrlScope, string> = {
  component: 'For a single value (query param, path segment): escapes every reserved character, including / ? & = #.',
  full: 'For a whole URL: keeps : / ? # & = intact and only escapes spaces, Unicode and unsafe characters.',
};

export default function UrlEncoder() {
  const { toast } = useToast();
  const [mode, setMode] = useState<Mode>('encode');
  const [scope, setScope] = useState<UrlScope>('component');
  const [plus, setPlus] = useState(false);
  const [input, setInput] = useState('');
  const encoding = mode === 'encode';

  const result = useMemo<UrlResult>(
    () => (encoding ? encodeUrl(input, { scope, spaceAsPlus: plus }) : decodeUrl(input, { scope, plusAsSpace: plus })),
    [encoding, input, scope, plus],
  );
  const output = result.ok ? result.value : '';

  // Show parameters of whichever side holds the readable (decoded) URL.
  const params = useMemo(() => parseQueryParams(encoding ? input : output || input), [encoding, input, output]);
  const paramsJson = params ? JSON.stringify(Object.fromEntries(params.map(({ key, value }) => [key, value])), null, 2) : '';

  const swap = () => {
    setInput(output);
    setMode(encoding ? 'decode' : 'encode');
    toast(`Output moved to input · switched to ${encoding ? 'decode' : 'encode'}`, 'info');
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-4">
          <SegmentedControl label="Mode" options={MODE_OPTIONS} value={mode} onChange={setMode} />
          <SegmentedControl label="Scope" options={SCOPE_OPTIONS} value={scope} onChange={setScope} />
          <Switch label={encoding ? 'Spaces as +' : 'Treat + as space'} checked={plus} onChange={setPlus} />
        </div>
        <Button
          variant="ghost"
          icon={Trash2}
          disabled={!input}
          onClick={() => {
            setInput('');
            toast('Fields cleared', 'info');
          }}
        >
          Clear
        </Button>
      </div>
      <p className="text-xs text-zinc-500">{SCOPE_HINTS[scope]}</p>

      <div className="grid items-stretch gap-3 lg:grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)]">
        <InputArea
          id="url-input"
          label={encoding ? 'Text' : 'Encoded'}
          value={input}
          onChange={setInput}
          invalid={!result.ok}
          mono={!encoding}
          placeholder={encoding ? 'Type text or a URL to encode, e.g. café & crème?' : 'Paste percent-encoded text, e.g. caf%C3%A9%20%26%20cr%C3%A8me'}
          meta={input ? `${formatNumber(input.length)} chars` : ''}
          minHeightClass="min-h-48 lg:min-h-72"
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
          <Button icon={ArrowDownUp} onClick={swap} disabled={!output} size="sm" className="lg:hidden">
            Use output as input
          </Button>
        </div>
        <OutputArea
          id="url-output"
          label={encoding ? 'Encoded' : 'Decoded'}
          value={output}
          emptyText={encoding ? 'The encoded result will appear here as you type.' : 'The decoded text will appear here as you type.'}
          meta={output ? `${formatNumber(output.length)} chars` : ''}
          minHeightClass="min-h-48 lg:min-h-72"
          actions={<CopyButton value={output} label={encoding ? 'Encoded URL' : 'Decoded text'} showText />}
        />
      </div>

      {!result.ok && (
        <Callout variant="error" title={encoding ? 'Unable to encode' : 'Unable to decode'}>
          {result.error}
        </Callout>
      )}

      {params && (
        <Panel
          title="Query parameters"
          description={`${pluralize(params.length, 'parameter')} found · values decoded`}
          actions={<CopyButton value={paramsJson} label="Parameters as JSON" showText />}
          bodyClassName="p-0"
        >
          <div className="overflow-x-auto px-4 pb-4">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="text-xs text-zinc-500">
                  <th scope="col" className="py-1.5 pr-4 font-medium">Key</th>
                  <th scope="col" className="py-1.5 pr-4 font-medium">Value</th>
                  <th scope="col" className="w-10 py-1.5"><span className="sr-only">Copy</span></th>
                </tr>
              </thead>
              <tbody className="divide-y divide-page">
                {params.map(({ key, value }, index) => (
                  <tr key={`${index}-${key}`}>
                    <td className="py-2 pr-4 align-top font-mono text-[13px] text-zinc-900">{key || <em className="text-zinc-400">(empty)</em>}</td>
                    <td className="py-2 pr-4 align-top font-mono text-[13px] [overflow-wrap:anywhere] text-zinc-700">
                      {value || <em className="font-sans text-zinc-400">(empty)</em>}
                    </td>
                    <td className="py-1 text-right align-top">
                      <CopyButton value={value} label={`Value of ${key || 'parameter'}`} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Panel>
      )}
    </div>
  );
}
