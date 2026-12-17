import { useEffect, useRef, useState } from 'react';
import { Button, type ButtonProps } from './Button';

interface ConfirmButtonProps extends Omit<ButtonProps, 'onClick'> {
  onConfirm: () => void;
  confirmLabel?: string;
}

/** Two-step button for destructive actions: first click arms it, second click confirms. */
export function ConfirmButton({ onConfirm, confirmLabel = 'Click again to confirm', children, variant = 'secondary', ...props }: ConfirmButtonProps) {
  const [armed, setArmed] = useState(false);
  const timer = useRef<number | undefined>(undefined);

  useEffect(() => () => window.clearTimeout(timer.current), []);

  const handleClick = () => {
    if (armed) {
      window.clearTimeout(timer.current);
      setArmed(false);
      onConfirm();
      return;
    }
    setArmed(true);
    timer.current = window.setTimeout(() => setArmed(false), 4000);
  };

  return (
    <Button {...props} variant={armed ? 'danger' : variant} onClick={handleClick} onBlur={() => setArmed(false)}>
      {armed ? confirmLabel : children}
    </Button>
  );
}
