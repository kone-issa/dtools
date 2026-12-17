import { Binary, Braces, CalendarClock, Clock, Diff, FileText, Fingerprint, Hash, Hourglass, KeyRound, Link, Palette, Regex, Target, Timer } from 'lucide-react';
import type { ToolCategory, ToolDefinition, ToolId } from '@/types';

export const TOOLS: ToolDefinition[] = [
  {
    id: 'json-formatter',
    name: 'JSON Formatter',
    description: 'Format, minify and validate JSON with precise error locations.',
    longDescription:
      'Pretty-print JSON with your preferred indentation, compress it to a single line, or validate it with line and column error reporting.',
    category: 'Formatters',
    icon: Braces,
    keywords: ['json', 'format', 'prettify', 'beautify', 'minify', 'validate', 'lint', 'parse', 'pretty'],
    featured: true,
    command: 'json.format',
    highlights: ['Format', 'Minify', 'Validate'],
  },
  {
    id: 'uuid-generator',
    name: 'UUID Generator',
    description: 'Generate cryptographically secure version 4 UUIDs in bulk.',
    longDescription:
      "Create one or up to 1,000 random v4 UUIDs at once with the browser's secure random generator. Copy them one by one or all together.",
    category: 'Generators',
    icon: Fingerprint,
    keywords: ['uuid', 'guid', 'v4', 'random', 'id', 'identifier', 'unique'],
    featured: true,
    command: 'uuid.v4',
    highlights: ['v4', 'Bulk', 'Secure random'],
  },
  {
    id: 'base64',
    name: 'Base64 Encoder / Decoder',
    description: 'Encode text to Base64 or decode it back, with full Unicode support.',
    longDescription:
      'Convert text to and from Base64 as you type. UTF-8 text is handled correctly and URL-safe Base64 is supported in both directions.',
    category: 'Encoders',
    icon: Binary,
    keywords: ['base64', 'encode', 'decode', 'btoa', 'atob', 'url-safe', 'b64', 'encoder', 'decoder'],
    featured: false,
    command: 'base64.encode',
    highlights: ['UTF-8', 'URL-safe'],
  },
  {
    id: 'color-converter',
    name: 'Color Converter',
    description: 'Convert colors between HEX, RGB and HSL with a live preview.',
    longDescription:
      'Pick a color or type a value in any format. HEX, RGB and HSL stay in sync, with a live preview and a WCAG contrast check.',
    category: 'Converters',
    icon: Palette,
    keywords: ['color', 'colour', 'hex', 'rgb', 'hsl', 'picker', 'contrast', 'css', 'wcag'],
    featured: false,
    command: 'color.convert',
    highlights: ['HEX', 'RGB', 'HSL'],
  },
  {
    id: 'hash-generator',
    name: 'Hash Generator',
    description: 'Generate SHA-256, SHA-384 and SHA-512 hashes of any text.',
    longDescription:
      'Compute SHA-2 digests of text with the Web Crypto API. Hashing is one-way: this tool generates hashes, it cannot decrypt or reverse them.',
    category: 'Security',
    icon: Hash,
    keywords: ['hash', 'sha', 'sha256', 'sha-256', 'sha384', 'sha-384', 'sha512', 'sha-512', 'digest', 'checksum', 'crypto'],
    featured: false,
    command: 'hash.sha2',
    highlights: ['SHA-256', 'SHA-384', 'SHA-512'],
  },
  {
    id: 'timestamp',
    name: 'Timestamp Converter',
    description: 'Convert Unix timestamps to dates and dates back to timestamps.',
    longDescription:
      'Turn Unix timestamps in seconds or milliseconds into readable UTC and local dates, or convert a date and time into a Unix timestamp.',
    category: 'Converters',
    icon: Clock,
    keywords: ['timestamp', 'unix', 'epoch', 'date', 'time', 'utc', 'iso', '8601', 'milliseconds', 'seconds'],
    featured: true,
    command: 'time.unix',
    highlights: ['Seconds', 'Milliseconds', 'UTC'],
  },
  {
    id: 'jwt-decoder',
    name: 'JWT Decoder',
    description: 'Decode JSON Web Tokens and inspect their header, payload and expiry.',
    longDescription:
      'Paste a JWT to read its header and payload as formatted JSON, with exp, iat and nbf shown as readable dates. Decoding does not verify the signature.',
    category: 'Security',
    icon: KeyRound,
    keywords: ['jwt', 'token', 'json web token', 'bearer', 'decode', 'claims', 'exp', 'oauth', 'jws', 'auth'],
    featured: false,
    command: 'jwt.decode',
    highlights: ['Header', 'Payload', 'Expiry'],
  },
  {
    id: 'url-encoder',
    name: 'URL Encoder / Decoder',
    description: 'Percent-encode text for URLs or decode it, with query string parsing.',
    longDescription:
      'Encode or decode URL components and full URLs, including Unicode and reserved characters. Query parameters are listed in a readable table.',
    category: 'Encoders',
    icon: Link,
    keywords: ['url', 'uri', 'encode', 'decode', 'percent', 'escape', 'query', 'querystring', 'params', 'encodeuricomponent'],
    featured: false,
    command: 'url.encode',
    highlights: ['Component', 'Full URL', 'Query params'],
  },
  {
    id: 'regex-tester',
    name: 'Regex Tester',
    description: 'Test regular expressions live with highlighted matches and groups.',
    longDescription:
      'Write a JavaScript regular expression, pick its flags and see every match highlighted in your test text, with positions and captured groups.',
    category: 'Text',
    icon: Regex,
    keywords: ['regex', 'regexp', 'regular expression', 'pattern', 'match', 'test', 'groups', 'capture'],
    featured: false,
    command: 'regex.test',
    highlights: ['Live', 'Groups', 'Flags'],
  },
  {
    id: 'json-diff',
    name: 'JSON Diff',
    description: 'Compare two JSON documents and see what was added, removed or changed.',
    longDescription:
      'Paste an original and a modified JSON document to get a structural comparison of nested objects and arrays, path by path.',
    category: 'Text',
    icon: Diff,
    keywords: ['json', 'diff', 'compare', 'comparison', 'difference', 'changes', 'delta'],
    featured: false,
    command: 'json.diff',
    highlights: ['Nested', 'Arrays', 'Export'],
  },
  {
    id: 'markdown-preview',
    name: 'Markdown Preview',
    description: 'Write Markdown with a live, sanitized preview side by side.',
    longDescription:
      'Edit Markdown and see it rendered as you type, with tables, code blocks and more. The preview is sanitized so scripts never run.',
    category: 'Text',
    icon: FileText,
    keywords: ['markdown', 'md', 'preview', 'render', 'readme', 'gfm', 'editor', 'html'],
    featured: false,
    command: 'md.preview',
    highlights: ['GFM', 'Split view', 'Sanitized'],
  },
  {
    id: 'cron-generator',
    name: 'Cron Expression Generator',
    description: 'Build cron schedules or explain existing expressions in plain English.',
    longDescription:
      'Generate standard 5-field cron expressions from common schedules, or paste one to validate it, read it in plain English and see its next run times.',
    category: 'Generators',
    icon: CalendarClock,
    keywords: ['cron', 'crontab', 'schedule', 'job', 'expression', 'timer', 'interval', 'parser'],
    featured: false,
    command: 'cron.build',
    highlights: ['Generator', 'Parser', 'Next runs'],
  },
  {
    id: 'countdown-timer',
    name: 'Countdown Timer',
    description: 'Count down from a preset or custom duration, with a sound and notification at zero.',
    longDescription:
      'Pick a preset or enter hours, minutes and seconds, then start. It stays exact in a background tab and keeps running while you use other tools.',
    category: 'Time Tools',
    icon: Hourglass,
    keywords: ['countdown', 'timer', 'alarm', 'minutes', 'kitchen', 'time', 'clock', 'reminder', 'beep'],
    featured: false,
    command: 'time.countdown',
    highlights: ['Presets', 'Sound', 'Fullscreen'],
  },
  {
    id: 'stopwatch',
    name: 'Stopwatch',
    description: 'Measure elapsed time to the millisecond and record laps.',
    longDescription:
      'Start, pause and resume a precise stopwatch and record laps with their own and cumulative times. It keeps counting while you use other tools.',
    category: 'Time Tools',
    icon: Timer,
    keywords: ['stopwatch', 'chronometer', 'lap', 'split', 'elapsed', 'time', 'measure', 'chrono'],
    featured: false,
    command: 'time.stopwatch',
    highlights: ['Laps', 'Milliseconds', 'Fullscreen'],
  },
  {
    id: 'focus-timer',
    name: 'Focus Timer',
    description: 'Pomodoro sessions with short and long breaks and a daily focus count.',
    longDescription:
      'Alternate focus sessions and breaks (25 / 5 / 15 minutes by default, long break after 4 sessions). Adjust the lengths, let sessions start automatically and track today’s focus time.',
    category: 'Time Tools',
    icon: Target,
    keywords: ['pomodoro', 'focus', 'timer', 'break', 'productivity', 'work', 'study', 'session', 'concentration'],
    featured: false,
    command: 'time.focus',
    highlights: ['Pomodoro', 'Auto start', 'Daily count'],
  },
];

export const TOOL_MAP = Object.fromEntries(TOOLS.map((tool) => [tool.id, tool])) as Record<ToolId, ToolDefinition>;

export const TOOL_CATEGORIES: ToolCategory[] = ['Formatters', 'Generators', 'Encoders', 'Converters', 'Security', 'Text', 'Time Tools'];

export const FEATURED_TOOLS = TOOLS.filter((tool) => tool.featured);

export function isToolId(value: unknown): value is ToolId {
  return typeof value === 'string' && Object.prototype.hasOwnProperty.call(TOOL_MAP, value);
}
