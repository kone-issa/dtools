import { Button } from '@/components/common/Button';
import { Callout } from '@/components/common/Callout';
import { CopyButton } from '@/components/common/CopyButton';
import { FieldHint, Label, TextInput } from '@/components/common/Field';
import { Panel } from '@/components/common/Panel';
import { SegmentedControl } from '@/components/common/SegmentedControl';
import { ResultRow } from '@/components/tools/ResultRow';
import { useAppState } from '@/context/AppStateContext';
import { useNow } from '@/hooks/useNow';
import { formatRelativeTime } from '@/lib/format';
import type { TimestampUnit } from '@/types';
import { CalendarClock, Clock } from 'lucide-react';
import { useMemo, useState } from 'react';
import {
  formatIso,
  formatLocal,
  formatUtc,
  getTimeZoneInfo,
  parseDateTimeInput,
  parseTimestamp,
  toDateTimeInputValue,
  toUnixSeconds,
  type ParseResult,
} from './timestamp';

type Zone = 'local' | 'utc';

const UNIT_OPTIONS = [
  { value: 'auto' as const, label: 'Auto' },
  { value: 's' as const, label: 'Seconds' },
  { value: 'ms' as const, label: 'Milliseconds' },
];

const ZONE_OPTIONS = [
  { value: 'local' as const, label: 'Local time' },
  { value: 'utc' as const, label: 'UTC' },
];

function CurrentTime({ onUseNow }: { onUseNow: () => void }) {
  const now = useNow(1000);
  const seconds = String(Math.floor(now / 1000));
  const millis = String(now);
  const zone = getTimeZoneInfo(new Date(now));

  return (
    <Panel bodyClassName="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
      <div className="flex flex-wrap items-center gap-x-8 gap-y-3">
        <div>
          <p className="text-xs font-medium text-zinc-500">Current Unix time</p>
          <div className="mt-0.5 flex items-center gap-1">
            <p
              className="font-mono text-2xl font-semibold tracking-tight text-zinc-900 tabular-nums"
              aria-live="off"
            >
              {seconds}
            </p>
            <CopyButton value={seconds} label="Current timestamp (seconds)" />
          </div>
        </div>
        <div>
          <p className="text-xs font-medium text-zinc-500">Milliseconds</p>
          <div className="mt-1 flex items-center gap-1">
            <p className="font-mono text-sm text-zinc-600 tabular-nums">{millis}</p>
            <CopyButton value={millis} label="Current timestamp (milliseconds)" />
          </div>
        </div>
      </div>
      <div className="flex flex-wrap items-center gap-3">
        <p className="text-xs text-zinc-500">
          Your time zone: <span className="font-medium text-zinc-700">{zone.name}</span> (
          {zone.offset})
        </p>
        <Button size="sm" icon={Clock} onClick={onUseNow}>
          Use current time
        </Button>
      </div>
    </Panel>
  );
}

function ResultError({ result }: { result: ParseResult }) {
  if (result.ok) return null;
  if (result.reason === 'empty')
    return <p className="py-6 text-center text-sm text-zinc-400">{result.error}</p>;
  return (
    <Callout variant="error" title="Invalid input">
      {result.error}
    </Callout>
  );
}

export default function TimestampConverter() {
  const { preferences } = useAppState();
  const [unit, setUnit] = useState<TimestampUnit>(preferences.timestampUnit);
  const [timestampInput, setTimestampInput] = useState(() => {
    const now = Date.now();
    return String(preferences.timestampUnit === 'ms' ? now : Math.floor(now / 1000));
  });
  const [zone, setZone] = useState<Zone>('local');
  const [dateInput, setDateInput] = useState(() => toDateTimeInputValue(new Date(), 'local'));

  const timestampResult = useMemo(
    () => parseTimestamp(timestampInput, unit),
    [timestampInput, unit]
  );
  const dateResult = useMemo(() => parseDateTimeInput(dateInput, zone), [dateInput, zone]);
  const tz = getTimeZoneInfo();

  const fillWithNow = () => {
    const now = new Date();
    setTimestampInput(String(unit === 'ms' ? now.getTime() : toUnixSeconds(now)));
    setDateInput(toDateTimeInputValue(now, zone));
  };

  return (
    <div className="space-y-4">
      <CurrentTime onUseNow={fillWithNow} />

      <div className="grid items-start gap-4 lg:grid-cols-2">
        <Panel
          title="Timestamp ==> Date"
          description="Unix time in seconds or milliseconds since 1 January 1970 UTC."
          bodyClassName="space-y-4"
        >
          <div>
            <div className="mb-1.5 flex flex-wrap items-center justify-between gap-2">
              <Label htmlFor="ts-input" className="mb-0">
                Unix timestamp
              </Label>
              <SegmentedControl
                label="Timestamp unit"
                options={UNIT_OPTIONS}
                value={unit}
                onChange={setUnit}
              />
            </div>
            <TextInput
              id="ts-input"
              inputMode="numeric"
              value={timestampInput}
              onChange={(event) => setTimestampInput(event.target.value)}
              invalid={!timestampResult.ok && timestampResult.reason === 'invalid'}
              placeholder="e.g. 1700000000"
              spellCheck={false}
              autoComplete="off"
              className="font-mono"
            />
            {timestampResult.ok && (
              <FieldHint>
                {unit === 'auto' ? 'Detected as ' : 'Interpreted as '}
                <span className="font-medium text-zinc-700">
                  {timestampResult.unit === 's' ? 'seconds' : 'milliseconds'}
                </span>
              </FieldHint>
            )}
          </div>

          {timestampResult.ok ? (
            <div className="space-y-2">
              <ResultRow label="UTC" value={formatUtc(timestampResult.date)} copyLabel="UTC date" />
              <ResultRow
                label="Local time"
                hint={tz.name}
                value={formatLocal(timestampResult.date)}
                copyLabel="Local date"
              />
              <ResultRow
                label="ISO 8601"
                value={formatIso(timestampResult.date)}
                copyLabel="ISO date"
              />
              <ResultRow
                label="Relative"
                value={formatRelativeTime(timestampResult.date.getTime())}
                copyLabel="Relative time"
                mono={false}
              />
            </div>
          ) : (
            <ResultError result={timestampResult} />
          )}
        </Panel>

        <Panel
          title="Date ==> Timestamp"
          description="Pick a date and time, then choose how it should be interpreted."
          bodyClassName="space-y-4"
        >
          <div>
            <div className="mb-1.5 flex flex-wrap items-center justify-between gap-2">
              <Label htmlFor="date-input" className="mb-0">
                Date &amp; time
              </Label>
              <SegmentedControl
                label="Time zone"
                options={ZONE_OPTIONS}
                value={zone}
                onChange={setZone}
              />
            </div>
            <TextInput
              id="date-input"
              type="datetime-local"
              step={1}
              value={dateInput}
              onChange={(event) => setDateInput(event.target.value)}
              invalid={!dateResult.ok && dateResult.reason === 'invalid'}
              className="font-mono"
            />
            <FieldHint>
              Interpreted as{' '}
              <span className="font-medium text-zinc-700">
                {zone === 'utc' ? 'UTC' : `local time (${tz.name}, ${tz.offset})`}
              </span>
            </FieldHint>
          </div>

          {dateResult.ok ? (
            <div className="space-y-2">
              <ResultRow
                label="Unix timestamp"
                hint="seconds"
                value={String(toUnixSeconds(dateResult.date))}
                copyLabel="Timestamp (seconds)"
              />
              <ResultRow
                label="Unix timestamp"
                hint="milliseconds"
                value={String(dateResult.date.getTime())}
                copyLabel="Timestamp (milliseconds)"
              />
              <ResultRow label="ISO 8601" value={formatIso(dateResult.date)} copyLabel="ISO date" />
              <ResultRow
                label={zone === 'utc' ? 'Local time' : 'UTC'}
                value={zone === 'utc' ? formatLocal(dateResult.date) : formatUtc(dateResult.date)}
                copyLabel={zone === 'utc' ? 'Local date' : 'UTC date'}
              />
            </div>
          ) : (
            <ResultError result={dateResult} />
          )}
        </Panel>
      </div>

      <p className="flex items-center gap-1.5 text-xs text-zinc-400">
        <CalendarClock className="size-3.5" aria-hidden="true" />
        Auto mode treats values of 100,000,000,000 and above as milliseconds.
      </p>
    </div>
  );
}
