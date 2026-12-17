import { useToast } from '@/context/ToastContext';
import { copyToClipboard } from '@/lib/clipboard';
import { useCallback } from 'react';

/** Copies text and reports the outcome with a toast. Resolves to whether it succeeded. */
export function useCopy() {
  const { toast } = useToast();

  return useCallback(
    async (text: string, label = 'Text'): Promise<boolean> => {
      if (!text) {
        toast('Nothing to copy yet', 'info');
        return false;
      }
      const ok = await copyToClipboard(text);
      if (ok) toast(`${label} copied to clipboard`, 'success');
      else toast('Copy failed - your browser blocked clipboard access', 'error');
      return ok;
    },
    [toast]
  );
}
