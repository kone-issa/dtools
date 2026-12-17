import { useId, type ReactNode } from 'react';
import { MAX_UUID_QUANTITY, useAppState } from '@/context/AppStateContext';
import { useTimers } from '@/context/TimersContext';
import { useToast } from '@/context/ToastContext';
import { pluralize } from '@/lib/format';
import { Keyboard, Monitor, Moon, Sun } from 'lucide-react';
import { openShortcuts } from '@/lib/ui-events';
import { Button } from '@/components/common/Button';
import { ConfirmButton } from '@/components/common/ConfirmButton';
import { NumberField } from '@/components/common/Field';
import { Panel } from '@/components/common/Panel';
import { SegmentedControl } from '@/components/common/SegmentedControl';
import { BareSwitch } from '@/components/common/Switch';

function SettingRow({ label, description, labelId, children }: { label: string; description?: ReactNode; labelId?: string; children: ReactNode }) {
  return (
    <div className="flex flex-col gap-3 py-4 first:pt-0 last:pb-0 sm:flex-row sm:items-center sm:justify-between sm:gap-8">
      <div className="min-w-0">
        <p id={labelId} className="text-sm font-medium text-zinc-900">
          {label}
        </p>
        {description && <p className="mt-0.5 text-sm text-zinc-500">{description}</p>}
      </div>
      <div className="shrink-0">{children}</div>
    </div>
  );
}

function SwitchRow({ label, description, checked, onChange }: { label: string; description?: ReactNode; checked: boolean; onChange: (value: boolean) => void }) {
  const id = useId();
  return (
    <SettingRow label={label} description={description} labelId={id}>
      <BareSwitch checked={checked} onChange={onChange} labelledBy={id} />
    </SettingRow>
  );
}

export function SettingsPage() {
  const { preferences, updatePreferences, resetPreferences, favorites, clearFavorites, recent, clearRecent } = useAppState();
  const { toast } = useToast();
  const { resetAllTimers } = useTimers();

  return (
    <div className="max-w-3xl space-y-6">
      <div>
        <h2 className="text-xl font-semibold tracking-tight text-zinc-900">Settings</h2>
        <p className="mt-1 text-sm text-zinc-500">Preferences are saved automatically in this browser and apply the next time you open a tool.</p>
      </div>

      <Panel title="Appearance" bodyClassName="divide-y divide-page">
        <SettingRow label="Theme" description="Light is the default. System follows your operating system setting.">
          <SegmentedControl
            label="Theme"
            value={preferences.theme}
            onChange={(theme) => updatePreferences({ theme })}
            options={[
              { value: 'light', label: 'Light', icon: Sun },
              { value: 'dark', label: 'Dark', icon: Moon },
              { value: 'system', label: 'System', icon: Monitor },
            ]}
          />
        </SettingRow>
        <SettingRow label="Keyboard shortcuts" description="Command palette, navigation and tool shortcuts. Press ? anywhere to see them.">
          <Button size="sm" icon={Keyboard} onClick={openShortcuts}>
            View shortcuts
          </Button>
        </SettingRow>
      </Panel>

      <Panel title="Tool defaults" description="Starting values for each tool. You can still change them per session." bodyClassName="divide-y divide-page">
        <SettingRow label="JSON indentation" description="Used by the JSON Formatter when formatting.">
          <SegmentedControl
            label="JSON indentation"
            value={preferences.jsonIndent}
            onChange={(jsonIndent) => updatePreferences({ jsonIndent })}
            options={[
              { value: '2', label: '2 spaces' },
              { value: '4', label: '4 spaces' },
              { value: 'tab', label: 'Tab' },
            ]}
          />
        </SettingRow>
        <SettingRow label="UUID quantity" description={`How many UUIDs to generate by default (1–${MAX_UUID_QUANTITY}).`}>
          <NumberField
            id="pref-uuid-quantity"
            label="Default quantity"
            value={preferences.uuidQuantity}
            min={1}
            max={MAX_UUID_QUANTITY}
            onChange={(uuidQuantity) => updatePreferences({ uuidQuantity })}
            className="w-32 [&_label]:sr-only"
          />
        </SettingRow>
        <SwitchRow
          label="Uppercase UUIDs"
          description="Generate UUIDs in uppercase letters."
          checked={preferences.uuidUppercase}
          onChange={(uuidUppercase) => updatePreferences({ uuidUppercase })}
        />
        <SwitchRow
          label="UUID hyphens"
          description="Include hyphens in generated UUIDs."
          checked={preferences.uuidHyphens}
          onChange={(uuidHyphens) => updatePreferences({ uuidHyphens })}
        />
        <SettingRow label="Timestamp unit" description="How the Timestamp Converter reads Unix timestamps.">
          <SegmentedControl
            label="Timestamp unit"
            value={preferences.timestampUnit}
            onChange={(timestampUnit) => updatePreferences({ timestampUnit })}
            options={[
              { value: 'auto', label: 'Auto' },
              { value: 's', label: 'Seconds' },
              { value: 'ms', label: 'Milliseconds' },
            ]}
          />
        </SettingRow>
        <SwitchRow
          label="Uppercase hex hashes"
          description="Show hexadecimal hashes in uppercase."
          checked={preferences.hashUppercase}
          onChange={(hashUppercase) => updatePreferences({ hashUppercase })}
        />
      </Panel>

      <Panel title="History" bodyClassName="divide-y divide-page">
        <SwitchRow
          label="Remember recently used tools"
          description="Keep a short list of the tools you open, shown on the dashboard and in the command palette. Only tool names are stored - never what you type."
          checked={preferences.trackRecent}
          onChange={(trackRecent) => {
            updatePreferences({ trackRecent });
            toast(trackRecent ? 'Recent history turned on' : 'Recent history paused', 'info');
          }}
        />
      </Panel>

      <Panel title="Data" description="Everything Dtools stores lives in this browser's localStorage." bodyClassName="divide-y divide-page">
        <SettingRow label="Recent history" description={recent.length ? `${pluralize(recent.length, 'tool')} in history.` : 'History is empty.'}>
          <ConfirmButton
            size="sm"
            disabled={!recent.length}
            onConfirm={() => {
              clearRecent();
              toast('Recent history cleared', 'info');
            }}
          >
            Clear history
          </ConfirmButton>
        </SettingRow>
        <SettingRow label="Favorites" description={favorites.length ? `${pluralize(favorites.length, 'favorite')} saved.` : 'No favorites saved.'}>
          <ConfirmButton
            size="sm"
            disabled={!favorites.length}
            onConfirm={() => {
              clearFavorites();
              toast('All favorites removed', 'info');
            }}
          >
            Remove favorites
          </ConfirmButton>
        </SettingRow>
        <SettingRow
          label="Timers"
          description="Stop every timer and clear stopwatch laps and focus session counts. Sound, notification and focus settings are kept."
        >
          <ConfirmButton
            size="sm"
            onConfirm={() => {
              resetAllTimers();
              toast('All timers reset', 'info');
            }}
          >
            Reset timers
          </ConfirmButton>
        </SettingRow>
        <SettingRow label="Preferences" description="Restore every setting on this page to its default value.">
          <ConfirmButton
            size="sm"
            onConfirm={() => {
              resetPreferences();
              toast('Preferences reset to defaults', 'info');
            }}
          >
            Reset preferences
          </ConfirmButton>
        </SettingRow>
      </Panel>

      <div className="surface rounded-md px-4 py-3.5 text-sm text-zinc-600">
        <p>
          <span className="font-medium text-zinc-900">Private by design.</span> Dtools has no backend, accounts or analytics. Everything you enter
          is processed locally and never sent to a server.
        </p>
      </div>
    </div>
  );
}
