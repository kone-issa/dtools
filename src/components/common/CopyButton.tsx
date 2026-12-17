import { useEffect, useRef, useState } from 'react';
import { Check, Copy } from 'lucide-react';
import { useCopy } from '@/hooks/useCopy';
import { cn } from '@/lib/cn';
import { Button, type ButtonProps } from './Button';

interface CopyButtonProps extends Omit<ButtonProps, 'onClick' | 'icon' | 'children' | 'value'> {
  value: string;
  /** Used in the toast ("UUID copied…") and the accessible name. */
  label?: string;
  /** Show "Copy" text next to the icon. */
  showText?: boolean;
  /** Custom visible text when `showText` is set (defaults to "Copy"). */
  text?: string;
}

export function CopyButton({ value, label = 'Text', showText = false, text = 'Copy', size = 'sm', variant, disabled, className, ...props }: CopyButtonProps) {
  const copy = useCopy();
  const [copied, setCopied] = useState(false);
  const timer = useRef<number | undefined>(undefined);

  useEffect(() => () => window.clearTimeout(timer.current), []);

  const handleClick = async () => {
    const ok = await copy(value, label);
    if (!ok) return;
    setCopied(true);
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setCopied(false), 1500);
  };

  return (
    <Button
      {...props}
      size={size}
      variant={variant ?? (showText ? 'secondary' : 'ghost')}
      iconOnly={!showText}
      icon={copied ? Check : Copy}
      onClick={handleClick}
      disabled={disabled || !value}
      aria-label={`Copy ${label.toLowerCase()}`}
      title={`Copy ${label.toLowerCase()}`}
      className={cn(copied && '[&>svg]:text-emerald-600', className)}
    >
      {showText ? (copied ? 'Copied' : text) : null}
    </Button>
  );
}
