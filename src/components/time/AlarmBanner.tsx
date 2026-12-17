import { useEffect } from 'react';
import { BellRing } from 'lucide-react';
import { useTimers } from '@/context/TimersContext';
import { TOOL_MAP } from '@/data/tools';
import { hrefs } from '@/lib/routes';

/**
 * Shown on every page while a finished timer's alarm rings in a loop
 * ("Repeat until stopped"). Stop with the button or Escape.
 */
export function AlarmBanner() {
  const { ringing, stopAlarm } = useTimers();

  useEffect(() => {
    if (!ringing) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') stopAlarm();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [ringing, stopAlarm]);

  if (!ringing) return null;
  const tool = TOOL_MAP[ringing.toolId];

  return (
    <div
      role="alert"
      aria-label="Alarm ringing"
      className="fixed inset-x-3 bottom-4 z-[60] mx-auto flex max-w-lg flex-wrap items-center gap-x-4 gap-y-3 rounded-md bg-primary-500 px-4 py-3 text-white sm:bottom-6 sm:flex-nowrap"
    >
      <BellRing className="size-6 shrink-0 motion-safe:animate-bounce" aria-hidden="true" />
      <div className="min-w-0 flex-1">
        <p className="font-semibold">{ringing.title}</p>
        <p className="text-sm text-white/85">{ringing.body}</p>
        <a
          href={hrefs.tool(ringing.toolId)}
          className="text-sm text-white underline underline-offset-2 hover:text-white/85"
          onClick={stopAlarm}
        >
          Open {tool.name}
        </a>
      </div>
      <button
        type="button"
        onClick={stopAlarm}
        className="inline-flex h-10 shrink-0 items-center gap-2 rounded-md bg-white px-4 text-sm font-semibold text-[#3e568d] transition-colors hover:bg-[#eef2f9] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
      >
        Stop alarm
        <kbd className="inline-flex h-5 items-center rounded bg-[#e4eaf5] px-1 font-sans text-[11px] font-medium">Esc</kbd>
      </button>
    </div>
  );
}
