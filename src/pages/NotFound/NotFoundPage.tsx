import { Compass } from 'lucide-react';
import { hrefs } from '@/lib/routes';
import { buttonClasses } from '@/components/common/Button';
import { EmptyState } from '@/components/common/EmptyState';

export function NotFoundPage() {
  return (
    <div className="surface rounded-md">
      <EmptyState
        icon={Compass}
        title="Page not found"
        description="The page you are looking for does not exist or has moved."
        action={
          <div className="flex gap-2">
            <a href={hrefs.dashboard} className={buttonClasses({ variant: 'primary' })}>
              Go to dashboard
            </a>
            <a href={hrefs.tools} className={buttonClasses()}>
              Browse tools
            </a>
          </div>
        }
      />
    </div>
  );
}
