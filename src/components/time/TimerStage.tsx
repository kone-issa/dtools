import type { ReactNode } from 'react';
import { Maximize, Minimize } from 'lucide-react';
import type { FullscreenControls } from '@/hooks/useFullscreen';
import { cn } from '@/lib/cn';
import { Button } from '@/components/common/Button';
import { Kbd } from '@/components/common/Kbd';

interface TimerStageProps {
  label: string;
  fullscreen: FullscreenControls<HTMLElement>;
  /** Extra content in the top bar, left of the fullscreen button. */
  toolbar?: ReactNode;
  children: ReactNode;
}

/**
 * Main card of a timer page. It is the element shown fullscreen, so the time
 * and every control stay available there.
 */
export function TimerStage({ label, fullscreen, toolbar, children }: TimerStageProps) {
  return (
    <section
      ref={fullscreen.ref}
      aria-label={label}
      className={cn(
        'relative rounded-md px-4 pt-14 pb-8 sm:px-8',
        fullscreen.active ? 'flex min-h-screen flex-col items-center justify-center overflow-y-auto bg-page' : 'surface',
      )}
    >
      <div className="absolute inset-x-3 top-3 flex items-center justify-between gap-2">
        <div className="flex min-w-0 items-center gap-2">{toolbar}</div>
        {fullscreen.active ? (
          <Button size="sm" variant="secondary" icon={Minimize} onClick={fullscreen.exit}>
            Exit fullscreen <Kbd className="ml-0.5 bg-page">Esc</Kbd>
          </Button>
        ) : (
          <Button
            size="sm"
            variant="ghost"
            iconOnly
            icon={Maximize}
            onClick={fullscreen.toggle}
            disabled={!fullscreen.supported}
            aria-label="Enter fullscreen"
            title={fullscreen.supported ? 'Fullscreen (F)' : 'Fullscreen is not available in this browser'}
          />
        )}
      </div>
      <div className={cn('mx-auto flex w-full flex-col items-center', fullscreen.active ? 'max-w-2xl' : 'max-w-xl')}>{children}</div>
    </section>
  );
}
