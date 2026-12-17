import { useMemo, useState } from 'react';
import { FileCode2, KeyRound, Trash2 } from 'lucide-react';
import { Badge } from '@/components/common/Badge';
import { Button } from '@/components/common/Button';
import { Callout } from '@/components/common/Callout';
import { CopyButton } from '@/components/common/CopyButton';
import { EmptyState } from '@/components/common/EmptyState';
import { Panel } from '@/components/common/Panel';
import { InputArea } from '@/components/tools/CodeArea';
import { CodeBlock } from '@/components/tools/CodeBlock';
import { useToast } from '@/context/ToastContext';
import { useNow } from '@/hooks/useNow';
import { formatNumber, formatRelativeTime } from '@/lib/format';
import { formatIso, formatLocal } from '@/tools/timestamp/timestamp';
import { buildSampleToken, decodeJwt, readTimeClaim, tokenStatus, type JwtClaims, type TimeClaim, type TokenStatus } from './jwt';

const TIME_CLAIMS: Array<{ name: 'exp' | 'iat' | 'nbf'; label: string }> = [
  { name: 'exp', label: 'Expires (exp)' },
  { name: 'iat', label: 'Issued at (iat)' },
  { name: 'nbf', label: 'Not before (nbf)' },
];

function StatusBadge({ status }: { status: TokenStatus }) {
  switch (status.kind) {
    case 'expired':
      return <Badge variant="danger">Expired</Badge>;
    case 'not-yet-valid':
      return <Badge variant="warning">Not yet valid</Badge>;
    case 'valid':
      return <Badge variant="success">Not expired</Badge>;
    case 'no-expiry':
      return <Badge variant="warning">No expiry</Badge>;
  }
}

function statusSentence(status: TokenStatus, now: number): string {
  switch (status.kind) {
    case 'expired':
      return `This token expired ${formatRelativeTime(status.at.getTime(), now)}.`;
    case 'not-yet-valid':
      return `This token becomes valid ${formatRelativeTime(status.at.getTime(), now)}.`;
    case 'valid':
      return `This token expires ${formatRelativeTime(status.until.getTime(), now)}.`;
    case 'no-expiry':
      return 'This token has no exp claim, so it never expires on its own.';
  }
}

function TimeClaimRow({ label, claim, now }: { label: string; claim: TimeClaim; now: number }) {
  if (!claim.present) return null;
  return (
    <div className="rounded-md bg-field px-3.5 py-2.5">
      <p className="text-xs font-medium text-zinc-600">{label}</p>
      {claim.valid ? (
        <>
          <p className="mt-1 text-sm text-zinc-900">{formatLocal(claim.date)}</p>
          <p className="mt-0.5 font-mono text-xs text-zinc-500">
            {formatIso(claim.date)} · {formatRelativeTime(claim.date.getTime(), now)} · {claim.seconds}
          </p>
        </>
      ) : (
        <p className="mt-1 text-sm text-red-600">Invalid value {JSON.stringify(claim.raw)} - a NumericDate must be a number of seconds.</p>
      )}
    </div>
  );
}

function claimText(value: unknown): string {
  return typeof value === 'string' ? value : JSON.stringify(value);
}

function TokenInfo({ header, payload, signature }: { header: JwtClaims; payload: JwtClaims; signature: string }) {
  const now = useNow(1000);
  const status = tokenStatus(payload, now);
  const alg = claimText(header.alg ?? '-');

  return (
    <Panel title="Token information" actions={<StatusBadge status={status} />} bodyClassName="space-y-2.5">
      <p className="text-sm text-zinc-700">{statusSentence(status, now)}</p>
      <dl className="grid grid-cols-2 gap-2.5 sm:grid-cols-3">
        {[
          ['Algorithm', alg],
          ['Type', claimText(header.typ ?? '-')],
          ['Signature', signature ? `${formatNumber(signature.length)} chars` : 'None'],
        ].map(([term, value]) => (
          <div key={term} className="rounded-md bg-field px-3.5 py-2.5">
            <dt className="text-xs font-medium text-zinc-600">{term}</dt>
            <dd className="mt-1 truncate font-mono text-sm text-zinc-900">{value}</dd>
          </div>
        ))}
      </dl>
      {TIME_CLAIMS.map(({ name, label }) => (
        <TimeClaimRow key={name} label={label} claim={readTimeClaim(payload, name)} now={now} />
      ))}
      {alg.toLowerCase() === 'none' && (
        <Callout variant="warning" title="Unsecured token">
          The header declares <code className="font-mono">alg: none</code>: this token carries no signature and anyone could have created it.
        </Callout>
      )}
    </Panel>
  );
}

export default function JwtDecoder() {
  const { toast } = useToast();
  // The token only lives in this component's memory: it is never persisted or recorded in history.
  const [token, setToken] = useState('');
  const result = useMemo(() => decodeJwt(token), [token]);
  const hasInput = token.trim().length > 0;
  const headerJson = result.ok ? JSON.stringify(result.header, null, 2) : '';
  const payloadJson = result.ok ? JSON.stringify(result.payload, null, 2) : '';

  return (
    <div className="space-y-4">
      <Callout variant="info" title="Decoding is not verification">
        Anyone can decode a JWT: this tool reads the header and payload but does <strong>not</strong> check the signature, so it cannot tell
        whether the token is authentic or untampered. Your token stays in this tab - it is never sent anywhere or saved.
      </Callout>

      <div className="grid gap-4 lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)]">
        <div className="space-y-4">
          <InputArea
            id="jwt-input"
            label="Encoded token"
            value={token}
            onChange={setToken}
            invalid={hasInput && !result.ok}
            placeholder="Paste a JWT, e.g. eyJhbGciOi…  (a leading “Bearer ” is ignored)"
            minHeightClass="min-h-40 lg:min-h-56"
            className="[&_textarea]:break-all"
            actions={
              <>
                <Button size="sm" variant="ghost" icon={FileCode2} onClick={() => setToken(buildSampleToken())}>
                  Sample
                </Button>
                <CopyButton value={token.trim()} label="Token" />
                <Button
                  size="sm"
                  variant="ghost"
                  iconOnly
                  icon={Trash2}
                  disabled={!token}
                  aria-label="Clear token"
                  title="Clear token"
                  onClick={() => {
                    setToken('');
                    toast('Token cleared', 'info');
                  }}
                />
              </>
            }
          />

          {result.ok && (
            <Panel title="Token parts" description="Header · payload · signature, separated by dots">
              <p className="font-mono text-xs leading-5 break-all" aria-label="Token split into its three parts">
                <span className="text-primary-600" title="Header">{result.parts[0]}</span>
                <span className="text-zinc-400">.</span>
                <span className="text-amber-600" title="Payload">{result.parts[1]}</span>
                <span className="text-zinc-400">.</span>
                <span className="text-emerald-600" title="Signature">{result.parts[2] || '(empty)'}</span>
              </p>
              <ul className="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-xs text-zinc-600">
                <li><span className="font-semibold text-primary-600">■</span> Header</li>
                <li><span className="font-semibold text-amber-600">■</span> Payload</li>
                <li><span className="font-semibold text-emerald-600">■</span> Signature (not verified)</li>
              </ul>
            </Panel>
          )}

          {hasInput && !result.ok && (
            <Callout variant="error" title="Unable to decode this token">
              {result.error}
            </Callout>
          )}
        </div>

        <div className="space-y-4">
          {result.ok ? (
            <>
              <TokenInfo header={result.header} payload={result.payload} signature={result.parts[2]} />
              <Panel title="Header" description="Algorithm and token type" actions={<CopyButton value={headerJson} label="Decoded header" showText />}>
                <CodeBlock code={headerJson} label="Decoded header JSON" />
              </Panel>
              <Panel title="Payload" description="Claims carried by the token" actions={<CopyButton value={payloadJson} label="Decoded payload" showText />}>
                <CodeBlock code={payloadJson} label="Decoded payload JSON" className="max-h-96" />
              </Panel>
            </>
          ) : (
            <div className="surface rounded-md">
              <EmptyState
                icon={KeyRound}
                title="Nothing decoded yet"
                description="Paste a token on the left, or load the sample, to see its header, payload and expiry."
              />
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
