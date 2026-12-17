import { useEffect, useRef, useState, type ComponentProps, type ReactNode } from 'react';
import { cn } from '@/lib/cn';

export const inputClasses =
  'h-9 w-full rounded-md bg-field px-3 text-sm text-zinc-900 outline-none transition-shadow placeholder:text-zinc-400 focus:ring-2 focus:ring-primary-500/50 disabled:opacity-60';

export const invalidInputClasses = 'bg-red-50 ring-1 ring-red-300 focus:ring-2 focus:ring-red-400/60';

export function Label({ htmlFor, children, className }: { htmlFor?: string; children: ReactNode; className?: string }) {
  return (
    <label htmlFor={htmlFor} className={cn('mb-1.5 block text-xs font-medium text-zinc-600', className)}>
      {children}
    </label>
  );
}

interface TextInputProps extends ComponentProps<'input'> {
  invalid?: boolean;
}

export function TextInput({ invalid, className, ...props }: TextInputProps) {
  return <input aria-invalid={invalid || undefined} className={cn(inputClasses, invalid && invalidInputClasses, className)} {...props} />;
}

export function FieldHint({ children, error, id }: { children: ReactNode; error?: boolean; id?: string }) {
  return (
    <p id={id} className={cn('mt-1.5 text-xs', error ? 'text-red-600' : 'text-zinc-500')}>
      {children}
    </p>
  );
}

interface NumberFieldProps {
  id: string;
  label: string;
  value: number;
  min: number;
  max: number;
  onChange: (value: number) => void;
  suffix?: string;
  className?: string;
  disabled?: boolean;
}

/**
 * Integer input that tolerates transient invalid text while typing (e.g. an
 * empty field) and only commits valid, clamped values.
 */
export function NumberField({ id, label, value, min, max, onChange, suffix, className, disabled }: NumberFieldProps) {
  const [draft, setDraft] = useState(String(value));
  const focused = useRef(false);

  useEffect(() => {
    if (!focused.current) setDraft(String(value));
  }, [value]);

  const parsed = draft.trim() === '' ? NaN : Number(draft);
  const invalid = !Number.isFinite(parsed) || parsed < min || parsed > max;

  return (
    <div className={className}>
      <Label htmlFor={id}>{label}</Label>
      <div className="relative">
        <TextInput
          id={id}
          type="number"
          inputMode="numeric"
          min={min}
          max={max}
          step={1}
          value={draft}
          disabled={disabled}
          invalid={invalid}
          className={cn('font-mono tabular-nums', suffix && 'pr-8')}
          onFocus={() => {
            focused.current = true;
          }}
          onBlur={() => {
            focused.current = false;
            setDraft(String(value));
          }}
          onChange={(event) => {
            const text = event.target.value;
            setDraft(text);
            const next = Number(text);
            if (text.trim() !== '' && Number.isFinite(next)) {
              onChange(Math.min(max, Math.max(min, Math.round(next))));
            }
          }}
        />
        {suffix && (
          <span className="pointer-events-none absolute inset-y-0 right-3 flex items-center text-xs text-zinc-400">{suffix}</span>
        )}
      </div>
    </div>
  );
}
