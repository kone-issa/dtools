import { Suspense, useEffect } from 'react';
import { LoaderCircle } from 'lucide-react';
import { useAppState } from '@/context/AppStateContext';
import { TOOL_MAP } from '@/data/tools';
import { TOOL_COMPONENTS } from '@/tools/registry';
import type { ToolId } from '@/types';
import { ErrorBoundary } from '@/components/common/ErrorBoundary';
import { ToolHeader } from '@/components/tools/ToolHeader';

function ToolLoading() {
  return (
    <div className="flex h-64 items-center justify-center gap-2 surface rounded-md text-sm text-zinc-500" role="status">
      <LoaderCircle className="size-4 animate-spin text-primary-600" aria-hidden="true" />
      Loading tool…
    </div>
  );
}

export function ToolPage({ id }: { id: ToolId }) {
  const tool = TOOL_MAP[id];
  const ToolComponent = TOOL_COMPONENTS[id];
  const { recordRecent } = useAppState();

  useEffect(() => {
    recordRecent(id);
  }, [id, recordRecent]);

  return (
    <div className="space-y-6">
      <ToolHeader tool={tool} />
      <ErrorBoundary key={id}>
        <Suspense fallback={<ToolLoading />}>
          <ToolComponent />
        </Suspense>
      </ErrorBoundary>
    </div>
  );
}
