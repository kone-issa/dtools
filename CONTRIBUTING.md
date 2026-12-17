# Contributing to Dtools

Thanks for helping! Bug fixes, small improvements and new tools are all welcome. For anything bigger than a small fix, please open an issue first so we can agree on the idea before you spend time on it.

## Workflow

1. **Fork** the repository on GitHub.
2. **Clone** your fork:
   ```bash
   git clone https://github.com/<your-username>/dtools.git
   cd dtools
   ```
3. **Create a branch** for your change:
   ```bash
   git checkout -b feat/sql-formatter
   ```
4. **Install** dependencies (Node.js 20.19+ or 22.12+): `npm install`
5. **Make your changes**, and run `npm run dev` to try them at http://localhost:5173.
6. **Test** (see [Before opening a pull request](#before-opening-a-pull-request)).
7. **Commit** with a clear message:
   ```bash
   git commit -m "feat(sql-formatter): add SQL formatter tool"
   ```
8. **Push** your branch: `git push origin feat/sql-formatter`
9. **Open a pull request** against `main` and fill in the template.

A maintainer reviews every pull request. `main` is deployed automatically, so changes are merged only once they are reviewed and checked.

## Conventions

**Branches:** `feat/…`, `fix/…`, `docs/…`, `refactor/…`, `chore/…`

**Commits:** follow [Conventional Commits](https://www.conventionalcommits.org/): `type(scope): short summary` in the imperative ("add", not "added"). One logical change per commit.

**Naming:**

- Tool ids and folders: kebab-case (`json-formatter`).
- React components: PascalCase files and names (`JsonFormatter.tsx`).
- Logic modules, hooks and helpers: camelCase (`json.ts`, `useCopy.ts`).
- Don't give a component and a logic file in the same folder names that differ only by case (`stopwatch.ts` and `Stopwatch.tsx`): this breaks on Windows and macOS.

## Code quality

- TypeScript strict mode: no `any`, and no `@ts-ignore` without a comment explaining why.
- Keep logic pure and separate from the UI: parsing, formatting and conversions go in `.ts` files, with no React.
- Reuse what exists before writing new UI: `components/common/` (`Button`, `Panel`, `Field`, `SegmentedControl`, `Switch`, `CopyButton`, `DownloadButton`, `Callout`, `EmptyState`…), hooks in `hooks/` (`usePersistentState`, `useCopy`…) and helpers in `lib/` (`clipboard`, `download`, `storage`, `format`…).
- Follow the design: Tailwind classes, the existing color tokens, no borders or shadows on cards, and light and dark themes both working.
- Accessibility: real `<button>` and `<label>` elements, keyboard support, visible focus and `aria-*` labels on icon-only buttons.
- Dtools is frontend-only: no backend, no tracking, no request that sends user input anywhere.
- Add a dependency only when it is really needed, explain why in the PR, and make sure its license is compatible with MIT.

## Adding a new tool

1. **Id:** add it to the `ToolId` union in `src/types/index.ts`, for example `'sql-formatter'`.
2. **Folder:** create `src/tools/sql-formatter/` with:
   - `sql.ts`: the pure logic (input → output, clear error messages).
   - `SqlFormatter.tsx`: the UI, exported as `default`. The page title, description and favorite button are added for you by the tool page.
3. **Metadata:** add an entry to `TOOLS` in `src/data/tools.ts` with `name`, `description`, `longDescription`, `category`, a Lucide `icon`, search `keywords`, a `command` label (`sql.format`) and `highlights`.
4. **Registry:** add a lazy import to `src/tools/registry.ts`:
   ```ts
   'sql-formatter': lazy(() => import('./sql-formatter/SqlFormatter')),
   ```

The tool then appears in the sidebar, dashboard, All Tools, search and command palette. Use an existing tool such as `src/tools/url-encoder/` as a model.

## Before opening a pull request

- [ ] `npm run typecheck` passes.
- [ ] `npm run build` passes.
- [ ] You tried the change in the browser: the main flows, invalid or empty input, and copy/download if relevant.
- [ ] It works in light and dark themes, and on a narrow (mobile) screen.
- [ ] The browser console has no errors or warnings.
- [ ] The README is updated if you added a tool or changed a command.

CI runs the type check and the build on every pull request, but a passing build is not enough: describe what you tested in the PR.

## Reporting bugs and suggesting features

Use the issue templates. For security problems, follow [SECURITY.md](SECURITY.md) instead of opening a public issue.

By contributing, you agree that your contributions are licensed under the [MIT License](LICENSE) and that you follow the [Code of Conduct](CODE_OF_CONDUCT.md).
