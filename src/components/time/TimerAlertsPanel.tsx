import { useId } from 'react';
import { Play } from 'lucide-react';
import { useTimers } from '@/context/TimersContext';
import { useToast } from '@/context/ToastContext';
import { cn } from '@/lib/cn';
import { isAudioSupported, isSoundId, TIMER_SOUNDS } from '@/lib/sound';
import { Button } from '@/components/common/Button';
import { inputClasses, Label } from '@/components/common/Field';
import { Panel } from '@/components/common/Panel';
import { Switch } from '@/components/common/Switch';

/** Sound and browser-notification settings, shared by every timer. */
export function TimerAlertsPanel() {
  const { settings, updateAlerts, previewSound, notificationStatus, enableNotifications } = useTimers();
  const { toast } = useToast();
  const { alerts } = settings;
  const soundId = useId();
  const volumeId = useId();
  const audio = isAudioSupported();

  const notificationsOn = alerts.notifications && notificationStatus === 'granted';
  const notificationHint = {
    unsupported: 'Not available in this browser.',
    denied: 'Blocked for this site. Allow notifications in your browser’s site settings to use them.',
    default: 'Your browser will ask for permission the first time.',
    granted: notificationsOn ? 'You’ll be notified even when Dtools is in another tab.' : 'Allowed - turn on to be notified.',
  }[notificationStatus];

  return (
    <Panel title="Alerts" description="Shared by all timers. Played when a timer ends.">
      <div className="space-y-4">
        <Switch label="Play a sound" checked={alerts.sound && audio} disabled={!audio} onChange={(sound) => updateAlerts({ sound })} />

        <div className={cn('space-y-3', (!alerts.sound || !audio) && 'opacity-50')}>
          <div>
            <Label htmlFor={soundId}>Sound</Label>
            <div className="flex gap-2">
              <select
                id={soundId}
                value={alerts.soundId}
                disabled={!audio}
                onChange={(event) => {
                  const next = event.target.value;
                  if (isSoundId(next)) {
                    updateAlerts({ soundId: next });
                    void previewSound(next);
                  }
                }}
                className={cn(inputClasses, 'min-w-0 flex-1 cursor-pointer pr-8')}
              >
                {TIMER_SOUNDS.map((sound) => (
                  <option key={sound.id} value={sound.id}>
                    {sound.label}
                  </option>
                ))}
              </select>
              <Button
                icon={Play}
                disabled={!audio}
                onClick={async () => {
                  if (!(await previewSound())) toast('Sound could not be played in this browser', 'error');
                }}
              >
                Preview
              </Button>
            </div>
          </div>
          <div>
            <Label htmlFor={volumeId}>
              Volume <span className="font-normal text-zinc-500 tabular-nums">{alerts.volume}%</span>
            </Label>
            <input
              id={volumeId}
              type="range"
              min={0}
              max={100}
              step={5}
              value={alerts.volume}
              disabled={!audio}
              onChange={(event) => updateAlerts({ volume: Number(event.target.value) })}
              className="h-5 w-full cursor-pointer accent-primary-500"
            />
          </div>
          <div className="space-y-1.5">
            <Switch label="Repeat until stopped" checked={alerts.loop} disabled={!audio || !alerts.sound} onChange={(loop) => updateAlerts({ loop })} />
            <p className="text-xs text-zinc-500">Keeps ringing until you press Stop alarm (3 minutes at most).</p>
          </div>
        </div>

        <div className="space-y-1.5">
          <Switch
            label="Browser notification"
            checked={notificationsOn}
            disabled={notificationStatus === 'unsupported' || notificationStatus === 'denied'}
            onChange={async (on) => {
              if (!on) {
                updateAlerts({ notifications: false });
                return;
              }
              const status = await enableNotifications();
              if (status === 'granted') toast('Notifications turned on', 'success');
              else if (status === 'denied') toast('Notifications are blocked for this site', 'error');
            }}
          />
          <p className="text-xs text-zinc-500">{notificationHint}</p>
        </div>
      </div>
    </Panel>
  );
}
