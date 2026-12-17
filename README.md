# Dtools

**Everyday tools for developers.** Fifteen fast, focused utilities that run entirely in your browser. Nothing you type is ever sent to a server.

**Live:** [dtools.koneissa.com](https://dtools.koneissa.com) · **License:** [MIT](LICENSE) · **Contributing:** [CONTRIBUTING.md](CONTRIBUTING.md)

![Dtools dashboard](docs/screenshots/dashboard.png)

## Why Dtools

Developers paste JSON, tokens and hashes into random websites every day. Dtools gives you the same everyday tools in one clean, keyboard-friendly place, with no account, no tracking and no backend. It is free, open source and easy to fork for your own needs.

## Tools

| Tool | What it does |
| --- | --- |
| JSON Formatter | Format, minify and validate JSON, with line/column errors |
| UUID Generator | Bulk v4 UUIDs (1–1,000) from the browser's secure random generator |
| Base64 Encoder / Decoder | UTF-8 safe, with a URL-safe variant |
| Color Converter | HEX, RGB and HSL kept in sync, with a live preview and WCAG contrast |
| Hash Generator | SHA-256/384/512 via Web Crypto, hex or Base64, with hash verification |
| Timestamp Converter | Unix seconds/ms ↔ dates in UTC and local time |
| JWT Decoder | Reads header, payload and expiry. Does **not** verify signatures |
| URL Encoder / Decoder | Component or full-URL encoding, with a query parameter table |
| Regex Tester | JavaScript regex with highlighted matches and groups, run in a Web Worker |
| JSON Diff | Structural comparison of two JSON documents |
| Markdown Preview | GitHub-flavored Markdown with a live, sanitized preview |
| Cron Expression Generator | Build or explain 5-field cron expressions, with next run times |
| Countdown Timer | Presets or custom duration, sound and notification at zero |
| Stopwatch | Millisecond precision with laps |
| Focus Timer | Pomodoro sessions with breaks and a daily focus count |

Also included: a command palette (`Ctrl/⌘ K` or `/`), keyboard shortcuts (`?` lists them), favorites and recent tools, light/dark/system themes, TXT/JSON export, and a responsive layout. Timers keep exact time in background tabs and survive a reload.

| | |
| --- | --- |
| ![JSON Formatter](docs/screenshots/json-formatter.png) | ![Focus Timer in dark mode](docs/screenshots/focus-timer-dark.png) |

## Tech stack

React 19 · TypeScript · Vite · Tailwind CSS 4 · Lucide icons. [marked](https://marked.js.org/) and [DOMPurify](https://github.com/cure53/DOMPurify) are used only by Markdown Preview and load only when it opens. Fonts (Inter, JetBrains Mono) are bundled, so the app makes no third-party requests.

## Getting started

Requires Node.js 20.19+ or 22.12+.

```bash
git clone https://github.com/kone-issa/dtools.git
cd dtools
npm install
npm run dev        # http://localhost:5173
```

| Command | Description |
| --- | --- |
| `npm run dev` | Start the dev server |
| `npm run typecheck` | Type check with TypeScript |
| `npm run build` | Type check, then build to `dist/` |
| `npm run preview` | Serve the production build |

The app uses hash routing (`#/tools/json-formatter`), so `dist/` can be deployed to any static host with no server configuration.

## Project structure

```
src/
  tools/              one folder per tool: pure logic (*.ts) + UI component (*.tsx)
  tools/registry.ts   lazy-loaded tool components
  data/tools.ts       tool metadata (name, category, icon, keywords)
  components/         common/ (Button, Panel, Field, CopyButton…), layout/, navigation/, command/, tools/, time/
  pages/              Dashboard, All Tools, Favorites, Recent, Settings, Tool page
  context/            app state, toasts, timers
  hooks/ lib/         shared hooks and helpers (storage, clipboard, download, format…)
  types/              shared TypeScript types
```

Everything is stored in `localStorage` under `dtools:*` keys. Only tool ids are kept in history, never what you type.

## Adding a tool

1. Add the id to `ToolId` in `src/types/index.ts`.
2. Create `src/tools/<tool-id>/` with the logic in a plain `.ts` file and the UI in a `.tsx` component (default export).
3. Describe the tool in `src/data/tools.ts`.
4. Register the component in `src/tools/registry.ts`.

It then shows up automatically in the sidebar, dashboard, search and command palette. See [CONTRIBUTING.md](CONTRIBUTING.md#adding-a-new-tool) for details.

## Bugs and ideas

- **Bug:** open an issue with the *Bug report* template.
- **Idea or new tool:** open an issue with the *Feature request* template.
- **Security issue:** please don't open a public issue, see [SECURITY.md](SECURITY.md).

## Contributing

Contributions are welcome, from typo fixes to brand-new tools. Read [CONTRIBUTING.md](CONTRIBUTING.md) and the [Code of Conduct](CODE_OF_CONDUCT.md). Every pull request is reviewed before it is merged into `main`.

## License

Dtools is released under the [MIT License](LICENSE). You may use, copy, modify, distribute and sell the software or your own version of it, privately or commercially. The only condition is to keep the copyright notice and the license text in copies or substantial portions of the software. It is provided "as is", without warranty.

© 2026 Kone Issa
