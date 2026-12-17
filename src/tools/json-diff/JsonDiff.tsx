import { useDeferredValue, useMemo, useState } from 'react';
import { ArrowLeftRight, Equal, FileCode2, GitCompareArrows, Minus, PenLine, Plus, Trash2, WandSparkles, type LucideIcon } from 'lucide-react';
import { Badge } from '@/components/common/Badge';
import { Button } from '@/components/common/Button';
import { Callout } from '@/components/common/Callout';
import { CopyButton } from '@/components/common/CopyButton';
import { DownloadButton } from '@/components/common/DownloadButton';
import { EmptyState } from '@/components/common/EmptyState';
import { Panel } from '@/components/common/Panel';
import { Switch } from '@/components/common/Switch';
import { InputArea } from '@/components/tools/CodeArea';
import { useToast } from '@/context/ToastContext';
import { formatNumber } from '@/lib/format';
import { parseJson, stringifyJson, type JsonParseResult } from '@/tools/json-formatter/json';
import { diffJson, previewValue, SAMPLE_MODIFIED, SAMPLE_ORIGINAL, summarize, toJsonReport, toTextReport, type DiffEntry, type DiffKind } from './diff';

const KIND_STYLES: Record<DiffKind, { label: string; icon: LucideIcon; badge: 'success' | 'danger' | 'warning' | 'neutral' }> = {
  added: { label: 'Added', icon: Plus, badge: 'success' },
  removed: { label: 'Removed', icon: Minus, badge: 'danger' },
  changed: { label: 'Changed', icon: PenLine, badge: 'warning' },
  unchanged: { label: 'Unchanged', icon: Equal, badge: 'neutral' },
};

/** Shows the parse error of one editor, independently of the other. */
function ParseError({ label, result }: { label: string; result: JsonParseResult }) {
  if (result.ok) return null;
  const { message, line, column } = result.error;
  return (
    <Callout variant="error" title={`${label} is not valid JSON`}>
      {line !== undefined ? `Line ${line}, column ${column}: ` : ''}
      {message}
    </Callout>
  );
}

function DiffRow({ entry }: { entry: DiffEntry }) {
  const style = KIND_STYLES[entry.kind];
  const Icon = style.icon;
  return (
    <li className="flex flex-col gap-1.5 rounded-md bg-field px-3 py-2.5 sm:flex-row sm:items-start sm:gap-3">
      <Badge variant={style.badge} className="w-fit shrink-0">
        <Icon className="size-3" aria-hidden="true" />
        {style.label}
      </Badge>
      <div className="min-w-0 flex-1">
        <p className="font-mono text-[13px] font-medium [overflow-wrap:anywhere] text-zinc-900">{entry.path}</p>
        <div className="mt-0.5 font-mono text-xs leading-5 [overflow-wrap:anywhere]">
          {entry.kind === 'added' && <span className="text-emerald-700">{previewValue(entry.after)}</span>}
          {entry.kind === 'removed' && <span className="text-red-700 line-through decoration-red-700/50">{previewValue(entry.before)}</span>}
          {entry.kind === 'unchanged' && <span className="text-zinc-500">{previewValue(entry.after)}</span>}
          {entry.kind === 'changed' && (
            <>
              <span className="text-red-700 line-through decoration-red-700/50" title="Original value">{previewValue(entry.before)}</span>
              <span className="mx-1.5 font-sans text-zinc-400" aria-label="changed to">→</span>
              <span className="text-emerald-700" title="Modified value">{previewValue(entry.after)}</span>
            </>
          )}
        </div>
      </div>
    </li>
  );
}

export default function JsonDiff() {
  const { toast } = useToast();
  const [original, setOriginal] = useState('');
  const [modified, setModified] = useState('');
  const [showUnchanged, setShowUnchanged] = useState(false);

  // Deferred so typing stays smooth on large documents.
  const deferredOriginal = useDeferredValue(original);
  const deferredModified = useDeferredValue(modified);
  const left = useMemo(() => (deferredOriginal.trim() ? parseJson(deferredOriginal) : null), [deferredOriginal]);
  const right = useMemo(() => (deferredModified.trim() ? parseJson(deferredModified) : null), [deferredModified]);

  const entries = useMemo(() => (left?.ok && right?.ok ? diffJson(left.value, right.value) : null), [left, right]);
  const summary = entries ? summarize(entries) : null;
  const visibleEntries = entries ? (showUnchanged ? entries : entries.filter((entry) => entry.kind !== 'unchanged')) : [];
  const identical = summary !== null && summary.added + summary.removed + summary.changed === 0;
  const textReport = entries ? toTextReport(entries) : '';
  const jsonReport = entries ? toJsonReport(entries) : '';

  const formatBoth = () => {
    const a = parseJson(original);
    const b = parseJson(modified);
    if (a.ok) setOriginal(stringifyJson(a.value, '2'));
    if (b.ok) setModified(stringifyJson(b.value, '2'));
    if (!original.trim() && !modified.trim()) toast('Nothing to format yet', 'info');
    else if (a.ok && b.ok) toast('Both documents formatted', 'success');
    else toast('Only valid JSON was formatted - fix the errors shown below the editors', 'error');
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-2">
        <Button icon={WandSparkles} onClick={formatBoth} disabled={!original.trim() && !modified.trim()}>
          Format both
        </Button>
        <Button
          icon={ArrowLeftRight}
          disabled={!original && !modified}
          onClick={() => {
            setOriginal(modified);
            setModified(original);
            toast('Original and modified swapped', 'info');
          }}
        >
          Swap
        </Button>
        <div className="ml-auto flex items-center gap-1">
          <Button
            variant="ghost"
            icon={FileCode2}
            onClick={() => {
              setOriginal(SAMPLE_ORIGINAL);
              setModified(SAMPLE_MODIFIED);
            }}
          >
            Sample
          </Button>
          <Button
            variant="ghost"
            icon={Trash2}
            disabled={!original && !modified}
            onClick={() => {
              setOriginal('');
              setModified('');
              toast('Both documents cleared', 'info');
            }}
          >
            Clear both
          </Button>
        </div>
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <div className="space-y-3">
          <InputArea
            id="diff-original"
            label="Original JSON"
            value={original}
            onChange={setOriginal}
            invalid={left !== null && !left.ok}
            placeholder='{ "name": "before" }'
            meta={original ? `${formatNumber(original.length)} chars` : ''}
            minHeightClass="min-h-56 lg:min-h-72"
            actions={<CopyButton value={original} label="Original JSON" />}
          />
          {left && <ParseError label="Original JSON" result={left} />}
        </div>
        <div className="space-y-3">
          <InputArea
            id="diff-modified"
            label="Modified JSON"
            value={modified}
            onChange={setModified}
            invalid={right !== null && !right.ok}
            placeholder='{ "name": "after" }'
            meta={modified ? `${formatNumber(modified.length)} chars` : ''}
            minHeightClass="min-h-56 lg:min-h-72"
            actions={<CopyButton value={modified} label="Modified JSON" />}
          />
          {right && <ParseError label="Modified JSON" result={right} />}
        </div>
      </div>

      <Panel
        title="Comparison"
        description={summary ? 'Objects are compared by key, arrays by position.' : undefined}
        actions={
          entries && (
            <>
              <Switch label="Show unchanged" checked={showUnchanged} onChange={setShowUnchanged} className="mr-2" />
              <CopyButton value={textReport} label="Diff report" showText />
              <DownloadButton content={jsonReport} filename="json-diff.json" mimeType="application/json">
                JSON
              </DownloadButton>
            </>
          )
        }
      >
        {!entries ? (
          <EmptyState
            compact
            icon={GitCompareArrows}
            title={left && right ? 'Fix the invalid JSON to compare' : 'Paste two JSON documents'}
            description={left && right ? 'Each editor is validated on its own; the errors are shown below it.' : 'The comparison appears here as soon as both documents are valid JSON.'}
          />
        ) : (
          <div className="space-y-3">
            <ul className="flex flex-wrap gap-2 text-xs" aria-label="Summary">
              {(['added', 'removed', 'changed', 'unchanged'] as const).map((kind) => {
                const Icon = KIND_STYLES[kind].icon;
                return (
                  <li key={kind}>
                    <Badge variant={KIND_STYLES[kind].badge} className="px-2 py-0.5 text-xs">
                      <Icon className="size-3" aria-hidden="true" />
                      {summary![kind]} {KIND_STYLES[kind].label.toLowerCase()}
                    </Badge>
                  </li>
                );
              })}
            </ul>
            {identical ? (
              <Callout variant="success" title="The documents are identical">
                Both JSON documents have the same structure and values{original !== modified ? ' (only formatting differs)' : ''}.
              </Callout>
            ) : (
              <ul className="space-y-1.5" aria-label="Differences">
                {visibleEntries.map((entry, index) => (
                  <DiffRow key={`${entry.path}-${index}`} entry={entry} />
                ))}
              </ul>
            )}
          </div>
        )}
      </Panel>
    </div>
  );
}
