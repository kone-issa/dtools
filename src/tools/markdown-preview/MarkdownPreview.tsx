import { useDeferredValue, useMemo, useState } from 'react';
import { Columns2, Eye, FileCode2, FileText, PencilLine, Trash2 } from 'lucide-react';
import { Button } from '@/components/common/Button';
import { CopyButton } from '@/components/common/CopyButton';
import { DownloadButton } from '@/components/common/DownloadButton';
import { EmptyState } from '@/components/common/EmptyState';
import { SegmentedControl } from '@/components/common/SegmentedControl';
import { InputArea } from '@/components/tools/CodeArea';
import { useToast } from '@/context/ToastContext';
import { cn } from '@/lib/cn';
import { formatNumber, pluralize } from '@/lib/format';
import { countWords, renderMarkdown, SAMPLE_MARKDOWN, toHtmlDocument } from './markdown';

type View = 'split' | 'editor' | 'preview';

const VIEW_OPTIONS = [
  { value: 'split' as const, label: 'Split', icon: Columns2 },
  { value: 'editor' as const, label: 'Editor', icon: PencilLine },
  { value: 'preview' as const, label: 'Preview', icon: Eye },
];

export default function MarkdownPreview() {
  const { toast } = useToast();
  // Content is kept in component state while switching views; it is never persisted.
  const [source, setSource] = useState('');
  const [view, setView] = useState<View>('split');
  const deferredSource = useDeferredValue(source);
  const html = useMemo(() => (deferredSource.trim() ? renderMarkdown(deferredSource) : ''), [deferredSource]);
  const title = source.match(/^#\s+(.+)$/m)?.[1]?.trim() || 'Document';

  const showEditor = view !== 'preview';
  const showPreview = view !== 'editor';

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          <SegmentedControl label="View" options={VIEW_OPTIONS} value={view} onChange={setView} />
          <Button variant="ghost" icon={FileCode2} onClick={() => setSource(SAMPLE_MARKDOWN)}>
            Example
          </Button>
          <Button
            variant="ghost"
            icon={Trash2}
            disabled={!source}
            onClick={() => {
              setSource('');
              toast('Editor cleared', 'info');
            }}
          >
            Clear
          </Button>
        </div>
        <div className="flex flex-wrap items-center gap-1">
          <CopyButton value={source} label="Markdown" showText variant="ghost" />
          <CopyButton value={html} label="HTML" showText text="Copy HTML" variant="ghost" />
          <DownloadButton content={source} filename="document.md" mimeType="text/markdown">
            .md
          </DownloadButton>
          <DownloadButton content={html ? toHtmlDocument(html, title) : ''} filename="document.html" mimeType="text/html">
            .html
          </DownloadButton>
        </div>
      </div>

      <div className={cn('grid gap-4', view === 'split' && 'lg:grid-cols-2')}>
        {showEditor && (
          <InputArea
            id="markdown-input"
            label="Markdown"
            value={source}
            onChange={setSource}
            placeholder={'# Title\n\nWrite **Markdown** here - or load the example from the toolbar.\n\n- lists, `code`, > quotes, tables…'}
            meta={source ? `${pluralize(countWords(source), 'word')} · ${formatNumber(source.length)} chars` : ''}
            minHeightClass="min-h-[420px] lg:min-h-[560px]"
          />
        )}
        {showPreview && (
          <section className="surface flex min-w-0 flex-col overflow-hidden rounded-md" aria-label="Preview">
            <div className="flex min-h-11 items-center justify-between gap-3 px-4 py-1.5">
              <h2 className="text-sm font-semibold text-zinc-900">Preview</h2>
              <span className="text-xs text-zinc-400">Sanitized · links open in a new tab</span>
            </div>
            <div className="mx-1.5 mb-1.5 flex min-h-[420px] flex-1 flex-col rounded bg-field lg:min-h-[560px]">
              {html ? (
                <div className="markdown-body max-h-[75vh] overflow-auto px-6 py-5" dangerouslySetInnerHTML={{ __html: html }} />
              ) : (
                <EmptyState
                  icon={FileText}
                  title="Nothing to preview yet"
                  description="Start typing Markdown, or load the example from the toolbar to see headings, lists, tables and code blocks."
                  className="my-auto"
                />
              )}
            </div>
          </section>
        )}
      </div>
    </div>
  );
}
