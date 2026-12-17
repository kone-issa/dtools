import { useEffect, useMemo, useRef, useState } from 'react';
import { Fingerprint, RefreshCw, Trash2 } from 'lucide-react';
import { useAppState } from '@/context/AppStateContext';
import { useToast } from '@/context/ToastContext';
import { cn } from '@/lib/cn';
import { formatNumber } from '@/lib/format';
import { Badge } from '@/components/common/Badge';
import { Button } from '@/components/common/Button';
import { Callout } from '@/components/common/Callout';
import { CopyButton } from '@/components/common/CopyButton';
import { DownloadButton } from '@/components/common/DownloadButton';
import { Kbd, modKeyLabel } from '@/components/common/Kbd';
import { EmptyState } from '@/components/common/EmptyState';
import { NumberField } from '@/components/common/Field';
import { Panel } from '@/components/common/Panel';
import { Switch } from '@/components/common/Switch';
import { formatUuid, generateUuids, MAX_UUIDS, usesNativeRandomUUID } from './uuid';

const PRESETS = [1, 5, 10, 25, 100];

export default function UuidGenerator() {
  const { preferences } = useAppState();
  const { toast } = useToast();
  const [quantity, setQuantity] = useState(preferences.uuidQuantity);
  const [uppercase, setUppercase] = useState(preferences.uuidUppercase);
  const [hyphens, setHyphens] = useState(preferences.uuidHyphens);
  const [uuids, setUuids] = useState<string[]>([]);
  const [error, setError] = useState<string | null>(null);

  const formatted = useMemo(() => uuids.map((uuid) => formatUuid(uuid, { uppercase, hyphens })), [uuids, uppercase, hyphens]);

  const generate = () => {
    try {
      setUuids(generateUuids(quantity));
      setError(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not generate UUIDs.');
    }
  };

  const clear = () => {
    setUuids([]);
    toast('Generated UUIDs cleared', 'info');
  };

  // Ctrl/⌘ + Enter generates from anywhere on this tool page.
  const generateRef = useRef(generate);
  generateRef.current = generate;
  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Enter' && (event.ctrlKey || event.metaKey) && !event.repeat) {
        event.preventDefault();
        generateRef.current();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  return (
    <div className="grid items-start gap-4 lg:grid-cols-[300px_minmax(0,1fr)]">
      <Panel title="Options" bodyClassName="space-y-5">
        <div>
          <NumberField id="uuid-quantity" label={`Quantity (1–${formatNumber(MAX_UUIDS)})`} value={quantity} min={1} max={MAX_UUIDS} onChange={setQuantity} />
          <div className="mt-2 flex flex-wrap gap-1.5" role="group" aria-label="Quantity presets">
            {PRESETS.map((preset) => (
              <button
                key={preset}
                type="button"
                onClick={() => setQuantity(preset)}
                aria-pressed={quantity === preset}
                className={cn(
                  'h-7 rounded-md px-2.5 font-mono text-xs transition-colors focus-visible:outline-2 focus-visible:outline-primary-500',
                  quantity === preset
                    ? 'bg-primary-500 text-white'
                    : 'bg-field text-zinc-600 hover:text-zinc-900',
                )}
              >
                {preset}
              </button>
            ))}
          </div>
        </div>

        <div className="space-y-3">
          <p className="text-xs font-medium text-zinc-600">Format</p>
          <Switch label="Uppercase" checked={uppercase} onChange={setUppercase} className="flex" />
          <Switch label="Include hyphens" checked={hyphens} onChange={setHyphens} className="flex" />
        </div>

        <div className="space-y-2.5 pt-1">
          <Button variant="primary" icon={uuids.length ? RefreshCw : Fingerprint} onClick={generate} className="w-full">
            {uuids.length ? 'Regenerate' : 'Generate'} {quantity === 1 ? 'UUID' : `${formatNumber(quantity)} UUIDs`}
          </Button>
          <p className="text-center text-xs text-zinc-400">
            Source: <code className="font-mono">{usesNativeRandomUUID() ? 'crypto.randomUUID()' : 'crypto.getRandomValues()'}</code> · <Kbd>{modKeyLabel}</Kbd>{' '}
            <Kbd>↵</Kbd>
          </p>
        </div>
      </Panel>

      <Panel
        title={
          <span className="flex items-center gap-2">
            Generated UUIDs {uuids.length > 0 && <Badge variant="accent">{formatNumber(uuids.length)}</Badge>}
          </span>
        }
        description="Version 4 (random) · RFC 9562"
        bodyClassName="p-0"
        actions={
          <>
            <CopyButton value={formatted.join('\n')} label={uuids.length === 1 ? 'UUID' : 'All UUIDs'} showText text="Copy all" />
            <DownloadButton content={formatted.length ? `${formatted.join('\n')}\n` : ''} filename="uuids.txt">
              TXT
            </DownloadButton>
            <DownloadButton content={formatted.length ? JSON.stringify(formatted, null, 2) : ''} filename="uuids.json" mimeType="application/json">
              JSON
            </DownloadButton>
            <Button size="sm" variant="ghost" icon={Trash2} onClick={clear} disabled={!uuids.length}>
              Clear
            </Button>
          </>
        }
      >
        {error && <Callout variant="error" title="Generation failed" className="m-4">{error}</Callout>}
        {formatted.length === 0 ? (
          <EmptyState
            icon={Fingerprint}
            title="No UUIDs yet"
            description="Choose how many you need, then press Generate. Each UUID can be copied individually."
          />
        ) : (
          <ol className="max-h-[560px] divide-y divide-page overflow-y-auto">
            {formatted.map((uuid, index) => (
              <li key={`${index}-${uuids[index]}`} className="group flex items-center gap-3 py-1.5 pr-2 pl-4 hover:bg-surface-hover">
                <span className="w-8 shrink-0 text-right font-mono text-xs text-zinc-400 tabular-nums select-none">{index + 1}</span>
                <code className="min-w-0 flex-1 truncate font-mono text-[13px] text-zinc-800 select-all">{uuid}</code>
                <CopyButton value={uuid} label="UUID" className="opacity-60 group-hover:opacity-100 focus-visible:opacity-100" />
              </li>
            ))}
          </ol>
        )}
      </Panel>
    </div>
  );
}
