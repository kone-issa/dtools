import { Button } from '@/components/common/Button';
import { Callout } from '@/components/common/Callout';
import { CopyButton } from '@/components/common/CopyButton';
import { EmptyState } from '@/components/common/EmptyState';
import { FieldHint, Label, TextInput } from '@/components/common/Field';
import { Panel } from '@/components/common/Panel';
import { SegmentedControl } from '@/components/common/SegmentedControl';
import { Switch } from '@/components/common/Switch';
import { InputArea } from '@/components/tools/CodeArea';
import { ResultRow } from '@/components/tools/ResultRow';
import { useAppState } from '@/context/AppStateContext';
import { useToast } from '@/context/ToastContext';
import { byteLength, formatBytes, formatNumber } from '@/lib/format';
import { Hash, Trash2 } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import {
  HASH_ALGORITHMS,
  hashText,
  isWebCryptoAvailable,
  normalizeHash,
  toBase64,
  toHex,
  type HashAlgorithm,
} from './hash';

type Encoding = 'hex' | 'base64';
type Digests = Partial<Record<HashAlgorithm, ArrayBuffer>>;

const ENCODING_OPTIONS = [
  { value: 'hex' as const, label: 'Hex' },
  { value: 'base64' as const, label: 'Base64' },
];

const DEBOUNCE_MS = 150;

export default function HashGenerator() {
  const { preferences } = useAppState();
  const { toast } = useToast();
  const [input, setInput] = useState('');
  const [encoding, setEncoding] = useState<Encoding>('hex');
  const [uppercase, setUppercase] = useState(preferences.hashUppercase);
  const [digests, setDigests] = useState<Digests>({});
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [expected, setExpected] = useState('');
  const supported = isWebCryptoAvailable();

  useEffect(() => {
    if (!supported) return;
    if (!input) {
      setDigests({});
      setLoading(false);
      setError(null);
      return;
    }

    let cancelled = false;
    setLoading(true);
    const timer = window.setTimeout(async () => {
      try {
        const entries = await Promise.all(
          HASH_ALGORITHMS.map(async ({ id }) => [id, await hashText(input, id)] as const)
        );
        if (cancelled) return;
        setDigests(Object.fromEntries(entries));
        setError(null);
      } catch (err) {
        if (cancelled) return;
        setDigests({});
        setError(err instanceof Error ? err.message : 'The browser could not compute the hash.');
      } finally {
        if (!cancelled) setLoading(false);
      }
    }, DEBOUNCE_MS);

    return () => {
      cancelled = true;
      window.clearTimeout(timer);
    };
  }, [input, supported]);

  const encode = (buffer: ArrayBuffer | undefined) =>
    buffer ? (encoding === 'hex' ? toHex(buffer, uppercase) : toBase64(buffer)) : '';

  const match = useMemo(() => {
    const target = normalizeHash(expected);
    if (!target || loading) return null;
    for (const { id } of HASH_ALGORITHMS) {
      const buffer = digests[id];
      if (buffer && (toHex(buffer) === target || toBase64(buffer) === target)) return id;
    }
    return 'none' as const;
  }, [expected, digests, loading]);

  const clear = () => {
    setInput('');
    setExpected('');
    toast('Input cleared', 'info');
  };

  return (
    <div className="space-y-4">
      <Callout variant="info" title="Hashing is one-way">
        This tool generates SHA-2 hashes of your text. A hash cannot be decrypted or reversed to
        recover the original input - to check a value, hash it again and compare. Everything runs
        locally with the Web Crypto API.
      </Callout>

      {!supported && (
        <Callout variant="error" title="Web Crypto API unavailable">
          Your browser does not expose <code className="font-mono">crypto.subtle</code> on this
          page. It is only available in secure contexts - open Dtools over HTTPS or on localhost.
        </Callout>
      )}

      <div className="grid items-start gap-4 lg:grid-cols-2">
        <InputArea
          id="hash-input"
          label="Text to hash"
          value={input}
          onChange={setInput}
          placeholder="Type or paste the text you want to hash…"
          meta={
            input
              ? `${formatNumber(input.length)} chars · ${formatBytes(byteLength(input))} UTF-8`
              : ''
          }
          minHeightClass="min-h-56 lg:min-h-[328px]"
          actions={
            <Button
              size="sm"
              variant="ghost"
              icon={Trash2}
              onClick={clear}
              disabled={!input && !expected}
            >
              Clear
            </Button>
          }
        />

        <Panel
          title="Hashes"
          description={loading ? 'Computing…' : 'Updates as you type'}
          actions={
            <>
              {encoding === 'hex' && (
                <Switch label="Uppercase" checked={uppercase} onChange={setUppercase} />
              )}
              <SegmentedControl
                label="Output encoding"
                options={ENCODING_OPTIONS}
                value={encoding}
                onChange={setEncoding}
              />
            </>
          }
          bodyClassName="space-y-2"
        >
          {error && (
            <Callout variant="error" title="Hashing failed">
              {error}
            </Callout>
          )}
          {!input ? (
            <EmptyState
              compact
              icon={Hash}
              title="No input yet"
              description="Enter some text to generate its SHA-256, SHA-384 and SHA-512 hashes."
            />
          ) : (
            HASH_ALGORITHMS.map(({ id, bits }) => (
              <ResultRow
                key={id}
                label={id}
                hint={`${bits}-bit`}
                value={encode(digests[id])}
                copyLabel={`${id} hash`}
                loading={loading && supported}
                placeholder={supported ? '-' : 'Unavailable'}
              />
            ))
          )}
          {input && !loading && HASH_ALGORITHMS.every(({ id }) => digests[id]) && (
            <div className="flex justify-end pt-1">
              <CopyButton
                value={HASH_ALGORITHMS.map(({ id }) => `${id}: ${encode(digests[id])}`).join('\n')}
                label="All hashes"
                showText
                text="Copy all"
              />
            </div>
          )}
        </Panel>
      </div>

      <Panel
        title="Verify a hash"
        description="Paste a known hash (hex or Base64) to check it against the generated values."
      >
        <Label htmlFor="hash-expected">Expected hash</Label>
        <TextInput
          id="hash-expected"
          value={expected}
          onChange={(event) => setExpected(event.target.value)}
          placeholder="e.g. 2cf24dba5fb0a30e26e83b2ac5b9e29e1b161e5c1fa7425e73043362938b9824"
          spellCheck={false}
          autoComplete="off"
          className="font-mono"
          invalid={match === 'none'}
        />
        {match === null && (
          <FieldHint>
            {expected ? 'Waiting for hashes…' : 'Comparison is case-insensitive for hex values.'}
          </FieldHint>
        )}
        {match === 'none' && (
          <FieldHint error>
            {input
              ? 'No match - this hash differs from all generated hashes.'
              : 'Enter the text to hash above to compare.'}
          </FieldHint>
        )}
        {match && match !== 'none' && (
          <p className="mt-1.5 text-xs font-medium text-emerald-700">
            ✓ Match - identical to the {match} hash of your input.
          </p>
        )}
      </Panel>
    </div>
  );
}
