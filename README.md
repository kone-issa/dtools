# Dtools

**Everyday tools for developers.** A fast, frontend-only collection of developer utilities. Everything runs locally in the browser; no input is ever sent to a server.

## Tools

| Tool | What it does |
| --- | --- |
| JSON Formatter | Format (2/4 spaces or tab), minify and validate JSON, with line/column errors and a caret snippet |
| UUID Generator | Bulk v4 UUIDs (1–1,000) via `crypto.randomUUID()` with a `getRandomValues` fallback |
| Base64 Encoder / Decoder | UTF-8 safe encode/decode, URL-safe variant, descriptive errors |
| Color Converter | Picker, HEX, RGB and HSL kept in sync, live preview, WCAG contrast |
| Hash Generator | SHA-256/384/512 via Web Crypto, hex or Base64 output, hash verification |
| Timestamp Converter | Unix seconds/ms ↔ dates in UTC and local time, with auto-detection of the unit |
| JWT Decoder | Decodes header and payload, reads `exp`/`iat`/`nbf` as dates and shows expiry. Does **not** verify signatures; tokens are never stored |
| URL Encoder / Decoder | Component or full-URL encoding, `+` for spaces, precise errors for bad escapes, query parameter table |
| Regex Tester | JavaScript regex with `g i m s u` flags, highlighted matches, groups and positions; runs in a Web Worker with a 1.5 s timeout |
| JSON Diff | Structural comparison of nested objects and arrays (arrays by position); copy or export the report |
| Markdown Preview | GitHub-flavored Markdown with live, sanitized preview; copy or download `.md` / `.html` |
| Cron Expression Generator | Build or parse standard 5-field (Vixie) cron expressions, plain-English explanation and next run times |

### Time Tools

| Tool | What it does |
| --- | --- |
| Countdown Timer | Presets (1–60 min) or custom h/m/s, circular progress, pause/resume, "+1 min", sound and notification at zero |
| Stopwatch | Millisecond display, pause/resume, laps with lap time, total, latest/fastest/slowest |
| Focus Timer | Pomodoro: 25/5/15 min with a long break after 4 sessions by default, all adjustable, optional auto start, daily focus count |

Timers are kept by an app-level service (`src/context/TimersContext.tsx`). They keep running while you use other tools, show in the header and the tab title, and survive a reload. Times are computed from absolute timestamps, never by counting ticks. Deadlines and a 1-second tick run in a Web Worker (`src/lib/alarm.worker.ts`) because browsers throttle timers on a hidden tab's main thread. Sounds are synthesized with Web Audio, so there are no audio files. Notifications are only requested when you turn them on.

Also included:

- Command palette (`Ctrl/⌘ K` or `/`) for tools, pages and actions; `?` lists every keyboard shortcut.
- Favorites and recently used tools.
- Light and dark themes, plus a System option.
- TXT/JSON export where it is useful.
- Persistent preferences, toasts, and a responsive layout with a mobile drawer.
- Timer shortcuts on the Time Tools pages: `Space` start/pause, `R` reset, `L` lap, `S` skip, `F` fullscreen.

`Ctrl/⌘ F` is deliberately left to the browser's find.

## Dependencies

Besides React, Tailwind and Lucide, the only runtime dependencies are [marked](https://marked.js.org/) (Markdown parsing) and [DOMPurify](https://github.com/cure53/DOMPurify) (HTML sanitizing). Both are used only by Markdown Preview and load only when that tool is opened.

## Development

```bash
npm install
npm run dev        # start the dev server at http://localhost:5173
npm run typecheck  # TypeScript check
npm run build      # type check + production build to dist/
npm run preview    # serve the production build
```

The app uses hash routing (`#/tools/json-formatter`), so `dist/` can be deployed to any static host.

## Structure

```
src/
  components/  layout/ navigation/ common/ tools/   reusable UI
  pages/       Dashboard, AllTools, Favorites, Recent, Settings, Tool, NotFound
  tools/       one folder per tool: pure logic (*.ts) + UI component (*.tsx)
  context/     app state (favorites, recent, preferences) and toasts
  hooks/ lib/ types/ data/
```

Data is stored in `localStorage`:

- `dtools:favorites` and `dtools:recent`.
- `dtools:preferences`, which includes `theme`: `light`, `dark` or `system`; light by default.
- `dtools:timers`: timer timestamps, laps and session counts.
- `dtools:timer-settings`: sound, notification and focus durations.
- `dtools:timer-alert`: the last announced completion, so only one open tab rings.

Only tool ids are recorded in history, never what you type. Corrupted or older values are sanitized and migrated on load.
