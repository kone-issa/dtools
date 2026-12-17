import { useCallback, useEffect, useState } from 'react';
import { X } from 'lucide-react';
import { SHORTCUTS, type ShortcutInfo } from '@/lib/shortcuts';
import { isTypingTarget, OPEN_SHORTCUTS_EVENT } from '@/lib/ui-events';
import { Button } from '@/components/common/Button';
import { Dialog } from '@/components/common/Dialog';
import { Kbd } from '@/components/common/Kbd';

const SCOPES: ShortcutInfo['scope'][] = ['Global', 'Command palette', 'Tools', 'Time tools'];

/** Lists every keyboard shortcut. Opens with "?" (when not typing) or from the palette and Settings. */
export function ShortcutsDialog() {
  const [open, setOpen] = useState(false);
  const show = useCallback(() => setOpen(true), []);
  const close = useCallback(() => setOpen(false), []);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === '?' && !event.ctrlKey && !event.metaKey && !event.altKey && !isTypingTarget(event.target)) {
        event.preventDefault();
        setOpen(true);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener(OPEN_SHORTCUTS_EVENT, show);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener(OPEN_SHORTCUTS_EVENT, show);
    };
  }, [show]);

  return (
    <Dialog open={open} onClose={close} label="Keyboard shortcuts" className="max-w-lg">
      <div className="flex items-center justify-between px-5 pt-4 pb-3">
        <h2 className="text-[15px] font-semibold text-zinc-900">Keyboard shortcuts</h2>
        <Button size="sm" variant="ghost" iconOnly icon={X} onClick={close} aria-label="Close" title="Close (Esc)" />
      </div>
      <div className="surface mx-2 mb-2 space-y-4 rounded-md p-4">
        {SCOPES.map((scope) => (
          <section key={scope}>
            <h3 className="mb-1.5 text-[11px] font-medium tracking-wider text-zinc-500 uppercase">{scope}</h3>
            <ul className="divide-y divide-page">
              {SHORTCUTS.filter((shortcut) => shortcut.scope === scope).map((shortcut) => (
                <li key={shortcut.description} className="flex items-center justify-between gap-4 py-2 text-sm">
                  <span className="text-zinc-700">{shortcut.description}</span>
                  <span className="flex shrink-0 items-center gap-1">
                    {shortcut.keys.map((key) => (
                      <Kbd key={key}>{key}</Kbd>
                    ))}
                  </span>
                </li>
              ))}
            </ul>
          </section>
        ))}
        <p className="text-xs text-zinc-500">
          Single-key shortcuts never fire while you type in a field. Ctrl/⌘ F is left to your browser's find in page.
        </p>
      </div>
    </Dialog>
  );
}
