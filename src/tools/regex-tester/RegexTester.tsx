import { useMemo, useState } from 'react';
import { FileCode2, LoaderCircle, RotateCcw, SearchX, TimerOff } from 'lucide-react';
import { Badge } from '@/components/common/Badge';
import { Button } from '@/components/common/Button';
import { Callout } from '@/components/common/Callout';
import { CopyButton } from '@/components/common/CopyButton';
import { EmptyState } from '@/components/common/EmptyState';
import { Label } from '@/components/common/Field';
import { Panel } from '@/components/common/Panel';
import { InputArea } from '@/components/tools/CodeArea';
import { useToast } from '@/context/ToastContext';
import { cn } from '@/lib/cn';
import { formatNumber, pluralize } from '@/lib/format';
import { MAX_MATCHES, REGEX_FLAGS, segmentText, toRegexLiteral, type RegexMatch } from './regex';
import { REGEX_TIMEOUT_MS, useRegexRunner } from './useRegexRunner';

const SAMPLE_PATTERN = '(?<user>[\\w.+-]+)@(?<domain>[\\w-]+(?:\\.[\\w-]+)+)';
const SAMPLE_TEXT = `Contact the team at hello@dtools.dev or support@example.com.
Invalid: not-an-email@, @missing-user.com
Billing: ada.lovelace+invoices@analytical-engine.co.uk`;
/** Rows rendered in the match list; the full set is still available to copy. */
const LIST_LIMIT = 200;

function visible(text: string): string {
  return text === '' ? '(empty match)' : text;
}

function MatchList({ matches }: { matches: RegexMatch[] }) {
  return (
    <ol className="divide-y divide-page">
      {matches.slice(0, LIST_LIMIT).map((match, index) => (
        <li key={`${match.index}-${index}`} className="py-2.5 first:pt-0 last:pb-0">
          <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
            <span className="w-8 shrink-0 font-mono text-xs text-zinc-400">#{index + 1}</span>
            <code className="rounded bg-field px-1.5 py-0.5 font-mono text-[13px] [overflow-wrap:anywhere] text-zinc-900">{visible(match.text)}</code>
            <span className="font-mono text-xs text-zinc-500">
              index {match.index}–{match.end}
            </span>
          </div>
          {match.groups.length > 0 && (
            <dl className="mt-1.5 ml-11 grid gap-1 text-xs sm:grid-cols-[auto_1fr]">
              {match.groups.map((group) => (
                <div key={group.number} className="contents">
                  <dt className="font-medium text-zinc-500">
                    Group {group.number}
                    {group.name && <span className="text-primary-600"> ‹{group.name}›</span>}
                  </dt>
                  <dd className="font-mono [overflow-wrap:anywhere] text-zinc-800">
                    {group.value === undefined ? <em className="font-sans text-zinc-400">not captured</em> : visible(group.value)}
                    {group.start !== undefined && <span className="ml-2 text-zinc-400">[{group.start}–{group.end}]</span>}
                  </dd>
                </div>
              ))}
            </dl>
          )}
        </li>
      ))}
    </ol>
  );
}

export default function RegexTester() {
  const { toast } = useToast();
  const [pattern, setPattern] = useState('');
  const [flags, setFlags] = useState('g');
  const [text, setText] = useState('');
  const state = useRegexRunner(pattern, flags, text);

  const result = state.status === 'done' ? state.result : null;
  const matches = result?.ok ? result.matches : [];
  const segments = useMemo(() => segmentText(text, matches), [text, matches]);
  const literal = pattern ? toRegexLiteral(pattern, flags) : '';
  const matchesJson = useMemo(
    () => (matches.length ? JSON.stringify(matches.map(({ text: value, index, end, groups }) => ({ match: value, index, end, groups })), null, 2) : ''),
    [matches],
  );

  const toggleFlag = (flag: string) => setFlags((current) => (current.includes(flag) ? current.replace(flag, '') : current + flag));

  return (
    <div className="space-y-4">
      <Panel
        title="Regular expression"
        description="JavaScript syntax · updates as you type"
        actions={
          <>
            <Button
              size="sm"
              variant="ghost"
              icon={FileCode2}
              onClick={() => {
                setPattern(SAMPLE_PATTERN);
                setFlags('g');
                setText(SAMPLE_TEXT);
              }}
            >
              Sample
            </Button>
            <CopyButton value={literal} label="Regex" showText />
            <Button
              size="sm"
              variant="ghost"
              icon={RotateCcw}
              disabled={!pattern && !text && flags === 'g'}
              onClick={() => {
                setPattern('');
                setText('');
                setFlags('g');
                toast('Regex tester reset', 'info');
              }}
            >
              Reset
            </Button>
          </>
        }
        bodyClassName="space-y-3"
      >
        <div>
          <Label htmlFor="regex-pattern" className="sr-only">
            Pattern
          </Label>
          <div
            className={cn(
              'flex h-10 items-center rounded-md bg-field font-mono text-sm focus-within:ring-2 focus-within:ring-primary-500/50',
              result && !result.ok && 'ring-1 ring-red-300',
            )}
          >
            <span className="pl-3 text-zinc-400" aria-hidden="true">/</span>
            <input
              id="regex-pattern"
              value={pattern}
              onChange={(event) => setPattern(event.target.value)}
              placeholder="[a-z]+@\w+\.com"
              spellCheck={false}
              autoComplete="off"
              aria-invalid={(result && !result.ok) || undefined}
              className="h-full min-w-0 flex-1 bg-transparent px-1 text-zinc-900 outline-none placeholder:text-zinc-400"
            />
            <span className="pr-3 text-zinc-400" aria-hidden="true">
              /<span className="text-primary-600">{flags ? REGEX_FLAGS.map(({ flag }) => flag).filter((flag) => flags.includes(flag)).join('') : ''}</span>
            </span>
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-1.5" role="group" aria-label="Flags">
          {REGEX_FLAGS.map(({ flag, name, description }) => {
            const active = flags.includes(flag);
            return (
              <button
                key={flag}
                type="button"
                aria-pressed={active}
                title={description}
                onClick={() => toggleFlag(flag)}
                className={cn(
                  'inline-flex h-7 items-center gap-1.5 rounded-md px-2.5 text-xs transition-colors focus-visible:outline-2 focus-visible:outline-primary-500',
                  active ? 'bg-primary-500 text-white' : 'bg-field text-zinc-600 hover:text-zinc-900',
                )}
              >
                <span className="font-mono font-semibold">{flag}</span>
                <span>{name}</span>
              </button>
            );
          })}
        </div>
      </Panel>

      {result && !result.ok && (
        <Callout variant="error" title="Invalid regular expression">
          {result.error}
        </Callout>
      )}
      {state.status === 'timeout' && (
        <Callout variant="warning" title={`Stopped after ${REGEX_TIMEOUT_MS / 1000} seconds`}>
          This pattern takes too long on this text - often a sign of catastrophic backtracking, such as nested quantifiers like{' '}
          <code className="font-mono">(a+)+</code>. Matching was cancelled so the page stays responsive.
        </Callout>
      )}

      <div className="grid gap-4 lg:grid-cols-2">
        <InputArea
          id="regex-text"
          label="Test text"
          value={text}
          onChange={setText}
          mono={false}
          placeholder="Paste or type the text to search…"
          meta={text ? `${formatNumber(text.length)} chars` : ''}
          minHeightClass="min-h-56 lg:min-h-80"
        />

        <Panel
          title="Highlighted matches"
          actions={
            state.status === 'running' ? (
              <span className="flex items-center gap-1.5 text-xs text-zinc-500" role="status">
                <LoaderCircle className="size-3.5 animate-spin" aria-hidden="true" /> Matching…
              </span>
            ) : result?.ok ? (
              <Badge variant={matches.length ? 'accent' : 'neutral'}>
                {result.truncated ? `First ${formatNumber(MAX_MATCHES)}` : pluralize(matches.length, 'match', 'matches')}
              </Badge>
            ) : null
          }
        >
          {!pattern || !text ? (
            <EmptyState compact icon={SearchX} title="Nothing to test yet" description="Enter a pattern and some test text to see matches here." />
          ) : state.status === 'timeout' ? (
            <EmptyState compact icon={TimerOff} title="Matching was stopped" description="Simplify the pattern or shorten the text, then try again." />
          ) : result?.ok && matches.length === 0 ? (
            <EmptyState compact icon={SearchX} title="No matches" description="The pattern does not match anywhere in the text. Check the flags, e.g. i for case-insensitive." />
          ) : (
            <pre
              className="max-h-96 overflow-auto rounded-md bg-field px-3.5 py-3 font-sans text-sm leading-7 whitespace-pre-wrap text-zinc-700 [overflow-wrap:anywhere]"
              aria-label="Test text with matches highlighted"
            >
              {segments.map((segment, index) =>
                segment.match === undefined ? (
                  <span key={index}>{segment.text}</span>
                ) : (
                  <mark
                    key={index}
                    title={`Match #${segment.match + 1}`}
                    className={cn(
                      'rounded-sm px-px text-zinc-900',
                      segment.match % 2 === 0 ? 'bg-primary-200' : 'bg-amber-100',
                      segment.text === '' && 'inline-block w-0.5 bg-primary-500 px-0',
                    )}
                  >
                    {segment.text}
                  </mark>
                ),
              )}
            </pre>
          )}
          {result?.ok && !flags.includes('g') && matches.length > 0 && (
            <p className="mt-2 text-xs text-zinc-500">Without the g flag only the first match is returned.</p>
          )}
        </Panel>
      </div>

      {result?.ok && matches.length > 0 && (
        <Panel
          title="Matches"
          description={`${pluralize(matches.length, 'match', 'matches')}${matches.length > LIST_LIMIT ? ` · first ${LIST_LIMIT} shown` : ''} · ${result.elapsedMs.toFixed(1)} ms`}
          actions={<CopyButton value={matchesJson} label="Matches as JSON" showText />}
        >
          <MatchList matches={matches} />
        </Panel>
      )}
    </div>
  );
}
