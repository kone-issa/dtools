import { useId, useMemo, useState } from 'react';
import { CalendarClock, Info, ScanSearch, Wrench } from 'lucide-react';
import { Badge } from '@/components/common/Badge';
import { Callout } from '@/components/common/Callout';
import { CopyButton } from '@/components/common/CopyButton';
import { FieldHint, inputClasses, Label, NumberField, TextInput } from '@/components/common/Field';
import { Panel } from '@/components/common/Panel';
import { SegmentedControl } from '@/components/common/SegmentedControl';
import { useNow } from '@/hooks/useNow';
import { cn } from '@/lib/cn';
import { formatRelativeTime } from '@/lib/format';
import {
  buildFields,
  DAY_LABELS,
  DEFAULT_GENERATOR,
  describeCron,
  EXAMPLES,
  FIELDS,
  nextRuns,
  parseCron,
  type CronParseResult,
  type GeneratorState,
  type Preset,
} from './cron';

type Mode = 'generator' | 'parser';

const MODE_OPTIONS = [
  { value: 'generator' as const, label: 'Generator', icon: Wrench },
  { value: 'parser' as const, label: 'Parser', icon: ScanSearch },
];

const PRESETS: Array<{ value: Preset; label: string }> = [
  { value: 'every-minute', label: 'Every minute' },
  { value: 'every-n-minutes', label: 'Every N minutes' },
  { value: 'hourly', label: 'Every hour' },
  { value: 'every-n-hours', label: 'Every N hours' },
  { value: 'daily', label: 'Every day' },
  { value: 'weekly', label: 'Every week' },
  { value: 'monthly', label: 'Every month' },
  { value: 'custom', label: 'Custom (edit fields)' },
];

/** Monday-first order for the weekday picker. */
const WEEK = [1, 2, 3, 4, 5, 6, 0];
const pad = (value: number) => String(value).padStart(2, '0');

const runFormatter = new Intl.DateTimeFormat(undefined, { weekday: 'short', year: 'numeric', month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' });

function ScheduleResult({ result, title }: { result: CronParseResult; title: string }) {
  const now = useNow(30_000);
  const runs = useMemo(() => (result.ok ? nextRuns(result.fields, new Date(now), 5) : []), [result, now]);
  const timeZone = Intl.DateTimeFormat().resolvedOptions().timeZone;

  if (!result.ok) {
    return (
      <Callout variant="error" title="Invalid cron expression">
        {result.error}
      </Callout>
    );
  }

  return (
    <Panel title={title} actions={<Badge variant="success">Valid</Badge>} bodyClassName="space-y-4">
      <div className="flex items-center gap-2 rounded-md bg-field py-2 pr-2 pl-4">
        <code className="min-w-0 flex-1 font-mono text-xl tracking-wide [overflow-wrap:anywhere] text-zinc-900" aria-label="Cron expression">
          {result.macro ?? result.expression}
        </code>
        <CopyButton value={result.macro ?? result.expression} label="Cron expression" showText variant="primary" />
      </div>
      {result.macro && (
        <p className="text-xs text-zinc-500">
          {result.macro} is a shortcut for <code className="font-mono">{result.expression}</code>.
        </p>
      )}
      <p className="text-[15px] font-medium text-zinc-900" aria-live="polite">
        {describeCron(result.fields)}
      </p>

      <div className="grid grid-cols-5 gap-1.5 text-center" aria-label="Fields">
        {FIELDS.map((field, index) => (
          <div key={field.key} className="rounded-md bg-field px-1 py-2">
            <p className="font-mono text-sm text-zinc-900 [overflow-wrap:anywhere]">{result.fields[index].raw}</p>
            <p className="mt-0.5 text-[11px] leading-tight text-zinc-500">{field.label}</p>
          </div>
        ))}
      </div>

      <div>
        <h3 className="text-xs font-medium text-zinc-600">
          Next runs <span className="font-normal text-zinc-400">· {timeZone || 'local time'}</span>
        </h3>
        {runs.length === 0 ? (
          <p className="mt-1.5 text-sm text-zinc-500">This schedule never runs (for example, February 30th).</p>
        ) : (
          <ol className="mt-1.5 space-y-1">
            {runs.map((run) => (
              <li key={run.getTime()} className="flex flex-wrap items-baseline justify-between gap-x-3 rounded-md bg-field px-3 py-1.5 text-sm">
                <span className="text-zinc-800 tabular-nums">{runFormatter.format(run)}</span>
                <span className="text-xs text-zinc-500">{formatRelativeTime(run.getTime(), now)}</span>
              </li>
            ))}
          </ol>
        )}
      </div>
    </Panel>
  );
}

function Generator({ state, onChange }: { state: GeneratorState; onChange: (state: GeneratorState) => void }) {
  const selectId = useId();
  const timeId = useId();
  const fields = buildFields(state);
  const set = (patch: Partial<GeneratorState>) => onChange({ ...state, ...patch });
  const needsTime = state.preset === 'daily' || state.preset === 'weekly' || state.preset === 'monthly';
  const needsMinute = state.preset === 'hourly' || state.preset === 'every-n-hours';

  return (
    <Panel title="Schedule" description="Pick a common schedule, or edit the five fields directly." bodyClassName="space-y-5">
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <Label htmlFor={selectId}>Runs</Label>
          <select
            id={selectId}
            value={state.preset}
            onChange={(event) => {
              const preset = event.target.value as Preset;
              // Entering custom mode starts from the current schedule.
              set(preset === 'custom' ? { preset, custom: fields } : { preset });
            }}
            className={cn(inputClasses, 'cursor-pointer pr-8')}
          >
            {PRESETS.map((preset) => (
              <option key={preset.value} value={preset.value}>
                {preset.label}
              </option>
            ))}
          </select>
        </div>

        {state.preset === 'every-n-minutes' && (
          <NumberField id="cron-interval-minutes" label="Interval" suffix="min" min={1} max={59} value={state.intervalMinutes} onChange={(intervalMinutes) => set({ intervalMinutes })} />
        )}
        {state.preset === 'every-n-hours' && (
          <NumberField id="cron-interval-hours" label="Interval" suffix="h" min={1} max={23} value={state.intervalHours} onChange={(intervalHours) => set({ intervalHours })} />
        )}
        {needsMinute && <NumberField id="cron-minute" label="At minute" min={0} max={59} value={state.minute} onChange={(minute) => set({ minute })} />}
        {needsTime && (
          <div>
            <Label htmlFor={timeId}>At time (24 h)</Label>
            <input
              id={timeId}
              type="time"
              value={`${pad(state.hour)}:${pad(state.minute)}`}
              onChange={(event) => {
                const [hour, minute] = event.target.value.split(':').map(Number);
                if (Number.isInteger(hour) && Number.isInteger(minute)) set({ hour, minute });
              }}
              className={cn(inputClasses, 'font-mono tabular-nums')}
            />
          </div>
        )}
        {state.preset === 'monthly' && (
          <NumberField id="cron-day-of-month" label="On day" min={1} max={31} value={state.dayOfMonth} onChange={(dayOfMonth) => set({ dayOfMonth })} />
        )}
      </div>

      {state.preset === 'weekly' && (
        <div>
          <p className="mb-1.5 text-xs font-medium text-zinc-600" id="cron-weekdays-label">
            On days
          </p>
          <div className="flex flex-wrap gap-1.5" role="group" aria-labelledby="cron-weekdays-label">
            {WEEK.map((day) => {
              const active = state.weekdays.includes(day);
              return (
                <button
                  key={day}
                  type="button"
                  aria-pressed={active}
                  onClick={() => set({ weekdays: active ? state.weekdays.filter((d) => d !== day) : [...state.weekdays, day] })}
                  className={cn(
                    'h-8 min-w-12 rounded-md px-2.5 text-[13px] font-medium transition-colors focus-visible:outline-2 focus-visible:outline-primary-500',
                    active ? 'bg-primary-500 text-white' : 'bg-field text-zinc-600 hover:text-zinc-900',
                  )}
                >
                  {DAY_LABELS[day].slice(0, 3)}
                </button>
              );
            })}
          </div>
          {state.weekdays.length === 0 && <FieldHint>No day selected: the job runs every day.</FieldHint>}
        </div>
      )}

      <fieldset>
        <legend className="mb-1.5 text-xs font-medium text-zinc-600">Fields</legend>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-5">
          {FIELDS.map((field, index) => (
            <div key={field.key}>
              <Label htmlFor={`cron-field-${field.key}`}>{field.label}</Label>
              <TextInput
                id={`cron-field-${field.key}`}
                value={fields[index]}
                onChange={(event) => {
                  const custom = [...fields] as GeneratorState['custom'];
                  custom[index] = event.target.value.replace(/\s+/g, '');
                  onChange({ ...state, preset: 'custom', custom });
                }}
                className="font-mono"
                spellCheck={false}
                autoComplete="off"
              />
              <p className="mt-1 text-[11px] leading-tight text-zinc-400">{field.allowed}</p>
            </div>
          ))}
        </div>
      </fieldset>
    </Panel>
  );
}

export default function CronGenerator() {
  const [mode, setMode] = useState<Mode>('generator');
  const [generator, setGenerator] = useState<GeneratorState>(DEFAULT_GENERATOR);
  const [expression, setExpression] = useState('');

  const generated = buildFields(generator).join(' ');
  const generatorResult = useMemo(() => parseCron(generated), [generated]);
  const parserResult = useMemo(() => parseCron(expression), [expression]);

  const changeMode = (next: Mode) => {
    if (next === mode) return;
    if (next === 'parser') {
      if (generatorResult.ok) setExpression(generated);
    } else if (parserResult.ok) {
      setGenerator({ ...generator, preset: 'custom', custom: parserResult.expression.split(' ') as GeneratorState['custom'] });
    }
    setMode(next);
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-3">
        <SegmentedControl label="Mode" options={MODE_OPTIONS} value={mode} onChange={changeMode} />
        <span className="text-xs text-zinc-500">{mode === 'generator' ? 'Build an expression from a schedule.' : 'Paste an expression to validate and explain it.'}</span>
      </div>

      <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
        <div className="space-y-4">
          {mode === 'generator' ? (
            <Generator state={generator} onChange={setGenerator} />
          ) : (
            <Panel title="Expression" description="5 fields: minute hour day-of-month month day-of-week" bodyClassName="space-y-4">
              <div>
                <Label htmlFor="cron-expression" className="sr-only">
                  Cron expression
                </Label>
                <TextInput
                  id="cron-expression"
                  value={expression}
                  onChange={(event) => setExpression(event.target.value)}
                  invalid={expression.trim() !== '' && !parserResult.ok}
                  placeholder="*/15 9-17 * * 1-5"
                  className="h-11 font-mono text-base"
                  spellCheck={false}
                  autoComplete="off"
                />
              </div>
              <div>
                <p className="mb-1.5 text-xs font-medium text-zinc-600">Examples</p>
                <div className="flex flex-wrap gap-1.5">
                  {EXAMPLES.map((example) => (
                    <button
                      key={example.expression}
                      type="button"
                      onClick={() => setExpression(example.expression)}
                      title={example.label}
                      className="rounded-md bg-field px-2.5 py-1 font-mono text-xs text-zinc-700 transition-colors hover:bg-field-hover hover:text-zinc-900 focus-visible:outline-2 focus-visible:outline-primary-500"
                    >
                      {example.expression}
                    </button>
                  ))}
                </div>
              </div>
            </Panel>
          )}

          <Callout variant="info" title="Supported syntax">
            Standard 5-field cron (crontab / Vixie cron): <code className="font-mono">* , - /</code>, names like <code className="font-mono">MON</code> or{' '}
            <code className="font-mono">JAN</code>, 0 or 7 for Sunday, and <code className="font-mono">@hourly</code>, <code className="font-mono">@daily</code>,{' '}
            <code className="font-mono">@weekly</code>, <code className="font-mono">@monthly</code>, <code className="font-mono">@yearly</code>. When both day fields
            are set, a run happens if either matches. Not supported: seconds or year fields and Quartz symbols (? L W #). Next runs use your local time zone.
          </Callout>
        </div>

        <div>
          {mode === 'parser' && !expression.trim() ? (
            <Panel title="Explanation">
              <div className="flex flex-col items-center px-4 py-8 text-center">
                <CalendarClock className="size-7 text-zinc-400" strokeWidth={1.75} aria-hidden="true" />
                <p className="mt-3 text-sm font-semibold text-zinc-900">Enter an expression</p>
                <p className="mt-1 max-w-sm text-sm text-zinc-500">Type a cron expression or pick an example to see what it means and when it runs next.</p>
              </div>
            </Panel>
          ) : (
            <ScheduleResult result={mode === 'generator' ? generatorResult : parserResult} title={mode === 'generator' ? 'Generated expression' : 'Explanation'} />
          )}
          {mode === 'generator' && generator.preset === 'custom' && (
            <p className="mt-2 flex items-center gap-1.5 text-xs text-zinc-500">
              <Info className="size-3.5" aria-hidden="true" /> Custom fields are validated as you type.
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
