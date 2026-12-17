import { Download } from 'lucide-react';
import { useToast } from '@/context/ToastContext';
import { downloadText } from '@/lib/download';
import { Button, type ButtonProps } from './Button';

interface DownloadButtonProps extends Omit<ButtonProps, 'onClick' | 'icon' | 'value'> {
  /** Content to save; the button is disabled while it is empty. */
  content: string;
  filename: string;
  mimeType?: string;
  /** Visible text, e.g. "TXT" or "Download .md". */
  children: string;
}

/** Saves generated content as a file, with toast feedback. */
export function DownloadButton({ content, filename, mimeType = 'text/plain', children, size = 'sm', variant = 'ghost', disabled, ...props }: DownloadButtonProps) {
  const { toast } = useToast();
  return (
    <Button
      {...props}
      size={size}
      variant={variant}
      icon={Download}
      disabled={disabled || !content}
      title={`Download ${filename}`}
      aria-label={`Download ${filename}`}
      onClick={() => {
        const ok = downloadText(filename, content, mimeType);
        toast(ok ? `Saved ${filename}` : 'Download failed - your browser blocked it', ok ? 'success' : 'error');
      }}
    >
      {children}
    </Button>
  );
}
