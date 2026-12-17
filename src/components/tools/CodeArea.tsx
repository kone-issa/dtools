import type { KeyboardEvent, ReactNode, Ref } from 'react';
import { cn } from '@/lib/cn';

interface CodeAreaFrameProps {
  id: string;
  label: string;
  meta?: ReactNode;
  actions?: ReactNode;
  invalid?: boolean;
  readOnly?: boolean;
  children: ReactNode;
  className?: string;
}

function CodeAreaFrame({ id, label, meta, actions, invalid, readOnly, children, className }: CodeAreaFrameProps) {
  return (
    <div
      className={cn(
        'surface flex min-w-0 flex-col overflow-hidden rounded-md transition-shadow',
        invalid && 'ring-2 ring-red-300',
        !readOnly && !invalid && 'focus-within:ring-2 focus-within:ring-primary-500/50',
        className,
      )}
    >
      <div className="flex min-h-11 items-center justify-between gap-3 px-4 py-1.5">
        <div className="flex min-w-0 items-baseline gap-2">
          <label htmlFor={id} className="text-sm font-semibold text-zinc-900">
            {label}
          </label>
          {meta && <span className="truncate text-xs text-zinc-400 tabular-nums">{meta}</span>}
        </div>
        {actions && <div className="flex shrink-0 items-center gap-1">{actions}</div>}
      </div>
      <div className="relative mx-1.5 mb-1.5 flex flex-1 flex-col rounded bg-field">{children}</div>
    </div>
  );
}

const textareaClasses =
  'block w-full flex-1 resize-y bg-transparent px-4 py-3 font-mono text-[13px] leading-6 text-zinc-800 outline-none placeholder:font-sans placeholder:text-zinc-400';

interface InputAreaProps {
  id: string;
  label: string;
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  meta?: ReactNode;
  actions?: ReactNode;
  invalid?: boolean;
  minHeightClass?: string;
  onKeyDown?: (event: KeyboardEvent<HTMLTextAreaElement>) => void;
  textareaRef?: Ref<HTMLTextAreaElement>;
  mono?: boolean;
  className?: string;
}

export function InputArea({
  id,
  label,
  value,
  onChange,
  placeholder,
  meta,
  actions,
  invalid,
  minHeightClass = 'min-h-64',
  onKeyDown,
  textareaRef,
  mono = true,
  className,
}: InputAreaProps) {
  return (
    <CodeAreaFrame id={id} label={label} meta={meta} actions={actions} invalid={invalid} className={className}>
      <textarea
        ref={textareaRef}
        id={id}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        onKeyDown={onKeyDown}
        placeholder={placeholder}
        spellCheck={false}
        autoCapitalize="off"
        autoComplete="off"
        autoCorrect="off"
        aria-invalid={invalid || undefined}
        className={cn(textareaClasses, minHeightClass, !mono && 'font-sans text-sm')}
      />
    </CodeAreaFrame>
  );
}

interface OutputAreaProps {
  id: string;
  label: string;
  value: string;
  emptyText: string;
  meta?: ReactNode;
  actions?: ReactNode;
  minHeightClass?: string;
  className?: string;
}

export function OutputArea({ id, label, value, emptyText, meta, actions, minHeightClass = 'min-h-64', className }: OutputAreaProps) {
  return (
    <CodeAreaFrame id={id} label={label} meta={meta} actions={actions} readOnly className={className}>
      <>
        <textarea
          id={id}
          value={value}
          readOnly
          spellCheck={false}
          className={cn(textareaClasses, minHeightClass)}
          aria-describedby={value ? undefined : `${id}-empty`}
        />
        {!value && (
          <p id={`${id}-empty`} className="pointer-events-none absolute inset-x-4 top-3 text-sm text-zinc-400">
            {emptyText}
          </p>
        )}
      </>
    </CodeAreaFrame>
  );
}
