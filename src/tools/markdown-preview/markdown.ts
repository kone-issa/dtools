import DOMPurify from 'dompurify';
import { Marked } from 'marked';

// A private instance so options never leak to other code using marked.
const parser = new Marked({ gfm: true, breaks: false, async: false });

let hooksInstalled = false;

function installHooks(): void {
  if (hooksInstalled) return;
  hooksInstalled = true;
  DOMPurify.addHook('afterSanitizeAttributes', (node) => {
    if (node.tagName === 'A') {
      const href = node.getAttribute('href') ?? '';
      if (href.startsWith('#')) {
        // In-page anchors would change this app's own (hash-based) route.
        node.removeAttribute('href');
      } else if (href) {
        node.setAttribute('target', '_blank');
        node.setAttribute('rel', 'noopener noreferrer nofollow');
      }
    }
    if (node.tagName === 'IMG') {
      node.setAttribute('loading', 'lazy');
      node.setAttribute('referrerpolicy', 'no-referrer');
    }
  });
}

/**
 * Renders Markdown (GitHub flavoured) to sanitized HTML. Raw HTML in the
 * source is allowed but cleaned by DOMPurify: scripts, event handlers,
 * javascript: URLs, iframes, forms and inline styles are removed.
 */
export function renderMarkdown(source: string): string {
  installHooks();
  const html = parser.parse(source) as string;
  return DOMPurify.sanitize(html, {
    USE_PROFILES: { html: true },
    FORBID_TAGS: ['style', 'form', 'iframe', 'object', 'embed', 'button', 'textarea', 'select'],
    FORBID_ATTR: ['style'],
  });
}

export function countWords(text: string): number {
  const words = text.trim().match(/\S+/g);
  return words ? words.length : 0;
}

/** Wraps rendered HTML in a minimal standalone document for export. */
export function toHtmlDocument(bodyHtml: string, title = 'Document'): string {
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width, initial-scale=1" />
<title>${title.replace(/[<>&"]/g, '')}</title>
<style>
  body { max-width: 760px; margin: 40px auto; padding: 0 20px; font: 16px/1.65 system-ui, sans-serif; color: #18181b; }
  pre { background: #eaeef4; padding: 12px 14px; border-radius: 6px; overflow: auto; }
  code { font-family: ui-monospace, Menlo, Consolas, monospace; font-size: 0.9em; }
  table { border-collapse: collapse; } th, td { padding: 6px 12px; background: #f3f6fb; }
  blockquote { margin: 0; padding-left: 16px; color: #52525b; box-shadow: inset 3px 0 #c9d3e3; }
  img { max-width: 100%; }
</style>
</head>
<body>
${bodyHtml}
</body>
</html>
`;
}

const SAMPLE_IMAGE = `data:image/svg+xml,${encodeURIComponent(
  "<svg xmlns='http://www.w3.org/2000/svg' width='640' height='96'><rect width='640' height='96' rx='6' fill='#eaeef4'/><text x='320' y='58' text-anchor='middle' font-family='sans-serif' font-size='24' fill='#5a7bc0'>Dtools</text></svg>",
)}`;

export const SAMPLE_MARKDOWN = `# Dtools release notes

Dtools is a set of **fast**, *private* developer tools that run entirely in your browser.

## What's new

1. Six new tools, including a [JWT decoder](https://jwt.io/introduction) and a cron generator
2. A command palette - press \`Ctrl K\` anywhere
3. Dark mode

- [x] Markdown preview
- [ ] Your next idea

> Decoding a token is not the same as verifying it.

### Example

\`\`\`ts
function greet(name: string) {
  return \`Hello, \${name}!\`;
}
\`\`\`

| Tool | Category | Runs locally |
| --- | --- | :---: |
| JSON Diff | Text | ✓ |
| Regex Tester | Text | ✓ |

---

![Dtools banner](${SAMPLE_IMAGE})

<script>alert('This script is removed by the sanitizer')</script>
`;
