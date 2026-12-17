import { Star } from 'lucide-react';
import { useAppState } from '@/context/AppStateContext';
import { useToast } from '@/context/ToastContext';
import { cn } from '@/lib/cn';
import type { ToolDefinition } from '@/types';
import { Button } from '@/components/common/Button';

interface FavoriteButtonProps {
  tool: ToolDefinition;
  /** `icon` = compact star, `button` = labelled secondary button. */
  variant?: 'icon' | 'button';
  className?: string;
}

export function FavoriteButton({ tool, variant = 'icon', className }: FavoriteButtonProps) {
  const { isFavorite, toggleFavorite } = useAppState();
  const { toast } = useToast();
  const active = isFavorite(tool.id);

  const handleClick = () => {
    const nowFavorite = toggleFavorite(tool.id);
    toast(nowFavorite ? `${tool.name} added to favorites` : `${tool.name} removed from favorites`, nowFavorite ? 'success' : 'info');
  };

  const star = (
    <Star
      className={cn('size-4 transition-colors', active ? 'fill-amber-400 text-amber-500' : 'text-zinc-400 group-hover/fav:text-zinc-600')}
      aria-hidden="true"
    />
  );

  if (variant === 'button') {
    return (
      <Button onClick={handleClick} aria-pressed={active} className={cn('group/fav', className)}>
        {star}
        {active ? 'Favorited' : 'Add to favorites'}
      </Button>
    );
  }

  return (
    <button
      type="button"
      onClick={handleClick}
      aria-pressed={active}
      aria-label={active ? `Remove ${tool.name} from favorites` : `Add ${tool.name} to favorites`}
      title={active ? 'Remove from favorites' : 'Add to favorites'}
      className={cn(
        'group/fav flex size-8 items-center justify-center rounded-md transition-colors hover:bg-field focus-visible:outline-2 focus-visible:outline-primary-500',
        className,
      )}
    >
      {star}
    </button>
  );
}
