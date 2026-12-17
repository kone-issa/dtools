import type { ToolDefinition } from '@/types';

function scoreTerm(tool: ToolDefinition, term: string): number {
  const name = tool.name.toLowerCase();
  if (name.startsWith(term)) return 100;
  if (name.split(/[\s/]+/).some((word) => word.startsWith(term))) return 80;
  if (name.includes(term)) return 60;
  if (tool.keywords.some((keyword) => keyword.startsWith(term))) return 50;
  if (tool.keywords.some((keyword) => keyword.includes(term))) return 40;
  if (tool.category.toLowerCase().startsWith(term)) return 30;
  if (tool.description.toLowerCase().includes(term)) return 20;
  return 0;
}

/**
 * Filters and ranks tools by a free-text query. Every whitespace-separated
 * term must match somewhere; better matches (name prefix) rank higher.
 */
export function searchTools(tools: ToolDefinition[], query: string): ToolDefinition[] {
  const terms = query.trim().toLowerCase().split(/\s+/).filter(Boolean);
  if (terms.length === 0) return tools;

  const scored: Array<{ tool: ToolDefinition; score: number; index: number }> = [];
  tools.forEach((tool, index) => {
    let total = 0;
    for (const term of terms) {
      const score = scoreTerm(tool, term);
      if (score === 0) return;
      total += score;
    }
    scored.push({ tool, score: total, index });
  });

  return scored.sort((a, b) => b.score - a.score || a.index - b.index).map((entry) => entry.tool);
}
