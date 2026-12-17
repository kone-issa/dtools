# DTOOLS V2 — FEATURE EXPANSION & UX IMPROVEMENTS

## 1. Project Context

You are working on **Dtools**, an existing frontend-only developer utility application.

**Tagline:** Everyday tools for developers.

Dtools is designed to provide developers with a collection of fast, simple, reliable and accessible utilities directly in their browser.

The application already has a working V1. Your task is to evolve it into V2 by integrating six new developer tools and improving the global user experience.

**IMPORTANT: This is an existing project, not a new project.**

You must work with the current codebase, architecture, components, design system and conventions.

Do not rebuild the application from scratch.

---

## 2. CRITICAL FIRST STEP: AUDIT THE EXISTING PROJECT

Before writing or modifying any code:

1. Inspect the entire existing project structure.
2. Understand the current architecture and component organization.
3. Identify the existing routing/navigation system.
4. Inspect how tools are registered, displayed and accessed.
5. Understand the current favorites, recently used tools, search and settings implementations.
6. Inspect existing reusable UI components, hooks and utilities.
7. Identify existing keyboard shortcuts and global interactions.
8. Review the existing localStorage persistence strategy.
9. Identify any existing functionality that overlaps with the requirements below.

### Audit rules

- Reuse existing implementations whenever possible.
- Do not create duplicate functionality.
- Do not introduce a second system for something that already exists.
- If a feature exists but is incomplete, improve it.
- If a feature does not exist, implement it.
- If a feature already works correctly, preserve it.
- Do not unnecessarily change working code.

After the audit, proceed with implementation. Do not stop after producing an audit report.

---

# PART A — SIX NEW DEVELOPER TOOLS

All six tools must be fully integrated into the existing Dtools ecosystem.

Each tool must have:

- A dedicated interface consistent with the existing design.
- A clear title and description.
- An intuitive user experience.
- Input and output areas where appropriate.
- Copy-to-clipboard functionality where relevant.
- Clear/reset functionality where relevant.
- Proper validation and useful error messages.
- Loading states where asynchronous operations are involved.
- Responsive layouts.
- Integration with global search.
- Integration with favorites.
- Integration with recently used tools.
- A unique icon and appropriate category.

All tools must work locally in the browser whenever possible.

Do not introduce a backend, authentication, database or unnecessary external API.

## TOOL 1 — JWT Decoder

Create a tool that allows developers to decode JSON Web Tokens.

### Features

- Input area for a JWT token.
- Decode JWT Header.
- Decode JWT Payload.
- Display the decoded information in readable JSON.
- Display token expiration information (`exp`).
- Display issued-at information (`iat`) when available.
- Display not-before information (`nbf`) when available.
- Show whether the token is expired.
- Display expiration date in a human-readable format.
- Copy decoded Header.
- Copy decoded Payload.
- Copy the original token.
- Clear input.

### Validation and security

- Handle malformed tokens.
- Handle invalid Base64URL segments.
- Display meaningful error messages.
- Never pretend that decoding verifies the token's signature.
- Clearly explain that decoding is not authentication or signature verification.
- Do not send tokens to external services.
- Do not store JWT tokens in localStorage or application history.

The interface should clearly distinguish Header, Payload and token information.

## TOOL 2 — URL Encoder / Decoder

Create a utility for URL encoding and decoding.

### Features

- URL Encode.
- URL Decode.
- Support normal text and Unicode characters.
- Support special characters.
- Support URL query parameters.
- Copy result.
- Clear input and output.
- Swap input/output when appropriate.
- Display useful validation errors.

### User experience

Provide a simple interface with a clear distinction between encoding and decoding modes.

Handle malformed encoded input without crashing.

## TOOL 3 — Regex Tester

Create an interactive regular expression testing tool.

### Features

- Regular expression input.
- Test text input.
- Support regex flags:
  - g
  - i
  - m
  - s
  - u
- Display all matches.
- Highlight matching portions of the test text.
- Display match count.
- Display captured groups when available.
- Display match positions/indexes.
- Clear/reset controls.
- Copy regex.
- Useful error messages for invalid expressions.

### User experience

- Update results as the user types, with appropriate debouncing if needed.
- Clearly distinguish matches from non-matching text.
- Display a friendly empty state when no matches are found.
- Handle invalid regex patterns safely.
- Avoid freezing the browser when testing pathological expressions. Consider execution limits or other appropriate safeguards.

## TOOL 4 — JSON Diff

Create a tool to compare two JSON documents.

### Features

- Two independent JSON input editors:
  - Original JSON.
  - Modified JSON.
- Validate both JSON inputs.
- Compare their structures.
- Identify:
  - Added properties.
  - Removed properties.
  - Modified values.
  - Unchanged values.
- Display a readable comparison.
- Highlight differences using clear visual indicators.
- Support nested objects and arrays.
- Copy either input.
- Copy comparison results when practical.
- Clear both inputs.
- Optional formatting of both JSON documents.

### User experience

The comparison must be easy to understand.

Use distinct but restrained visual indicators for added, removed and modified values.

Do not rely on color alone; include labels or icons.

Handle invalid JSON independently in either editor.

## TOOL 5 — Markdown Preview

Create a live Markdown editor with preview.

### Features

- Markdown editor.
- Live rendered preview.
- Support common Markdown syntax:
  - Headings.
  - Paragraphs.
  - Bold and italic.
  - Ordered and unordered lists.
  - Links.
  - Images.
  - Blockquotes.
  - Inline code.
  - Code blocks.
  - Tables.
  - Horizontal rules.
- Copy Markdown source.
- Clear editor.
- Preview area.
- Optional split-view layout.

### User experience

- Responsive editor and preview.
- Comfortable reading experience.
- Empty state with a useful example or placeholder.
- Maintain editor content while switching views where practical.

### Security

- Render Markdown safely.
- Sanitize generated HTML.
- Prevent script injection and unsafe HTML execution.
- Use a reliable existing dependency if the project already has one. Otherwise, choose an appropriate lightweight library.

## TOOL 6 — Cron Expression Generator

Create a utility for generating and understanding Cron expressions.

### Features

- Inputs for:
  - Minute.
  - Hour.
  - Day of month.
  - Month.
  - Day of week.
- Support common scheduling options:
  - Every minute.
  - Every hour.
  - Every day.
  - Every week.
  - Every month.
  - Custom intervals.
- Generate the resulting Cron expression.
- Display a human-readable explanation.
- Copy the generated expression.
- Validate manually entered Cron expressions.
- Allow users to switch between generator and parser modes.

### User experience

- Clear labels for each Cron field.
- Useful examples.
- Immediate expression preview.
- Clear validation errors.
- Avoid presenting unsupported syntax as valid.
- Document the Cron dialect being supported.

---

# PART B — GLOBAL FEATURES AUDIT AND IMPROVEMENTS

The following six global features must be audited.

Some may already exist in V1. Do not duplicate them.

For each feature:

- If it does not exist, implement it.
- If it exists partially, complete it.
- If it exists but has UX issues, improve it.
- If it already works correctly, preserve it.

## 1. Keyboard Shortcuts

Improve keyboard navigation and productivity.

Expected shortcuts where appropriate:

- Ctrl/Cmd + K: Open command palette.
- Ctrl/Cmd + F: Focus global search when appropriate.
- Escape: Close modal, palette or overlay.
- Appropriate shortcuts for copying, clearing or interacting with tools where useful.

Requirements:

- Avoid conflicts with browser and operating-system shortcuts.
- Display shortcuts in the interface where relevant.
- Make shortcuts consistent across the application.
- Ensure shortcuts do not interfere with typing inside input fields or text editors.

## 2. Tool History

Improve the recently used tools and activity experience.

Requirements:

- Track recently opened tools.
- Display recent tools in an accessible location.
- Allow users to reopen a recently used tool.
- Allow clearing recent history.
- Persist history locally.
- Avoid storing sensitive user inputs or tool contents.

History should track tool usage, not sensitive data.

## 3. Copy All / Export

Improve copying and exporting capabilities.

Requirements:

- Provide convenient copy actions wherever appropriate.
- Add export functionality where it makes sense.
- Support exporting generated results in relevant formats, such as TXT or JSON.
- Give clear feedback when copying or exporting succeeds or fails.
- Do not add unnecessary export buttons to every screen.

## 4. Custom Favorites

Audit the existing favorites system.

Requirements:

- Allow users to add and remove tools from favorites.
- Display favorites in the sidebar or another appropriate location.
- Persist favorites in localStorage.
- Synchronize favorite state across all tool cards and tool pages.
- Provide useful empty states.

If this is already implemented correctly, preserve it.

## 5. Dark Mode

Implement or improve a complete theme system.

Requirements:

- Support Light and Dark modes.
- Add a theme selector in Settings or the existing appropriate location.
- Persist the user's selected theme.
- Apply the theme consistently to:
  - Sidebar.
  - Header.
  - Dashboard.
  - Tool cards.
  - Forms.
  - Editors.
  - Modals.
  - Dropdowns.
  - Toast notifications.
  - Empty states.
- Ensure adequate contrast and readability.
- Avoid a partial dark mode where some components remain in the wrong theme.

Keep Light Mode as the default theme for users without a saved preference.

## 6. Command Palette

Implement or improve a global command palette.

Shortcut: Ctrl/Cmd + K.

Requirements:

- Open a command palette overlay.
- Search all available tools.
- Search navigation destinations.
- Display matching results instantly.
- Allow keyboard navigation using arrow keys.
- Enter opens the selected result.
- Escape closes the palette.
- Highlight matching text where appropriate.
- Include useful empty states.
- Make the experience fast and accessible.

The command palette should feel polished and consistent with the rest of Dtools.

If an equivalent feature already exists, improve it rather than creating another one.

---

# PART C — DESIGN AND UX/UI REQUIREMENTS

Dtools must maintain its existing visual identity.

### Design direction

- Light, clean and professional.
- Minimalist developer-tool aesthetic.
- White and light-gray surfaces.
- Subtle borders.
- Restrained shadows.
- Modern typography.
- Consistent spacing.
- Restrained blue/indigo accent.
- Clear hierarchy.
- Responsive layouts.

Dark Mode must follow the same design principles.

### Important UX requirements

- Keep every tool easy to access.
- Avoid overcrowded interfaces.
- Avoid unnecessary animations.
- Use consistent button styles and interaction patterns.
- Provide clear success, warning and error feedback.
- Add tooltips where they genuinely improve usability.
- Maintain consistent empty, loading and error states.
- Ensure keyboard accessibility.
- Preserve mobile usability.

Do not redesign the entire application unless a specific change is necessary for integration.

---

# PART D — TECHNICAL REQUIREMENTS

### Existing stack

The original V1 was built with:

- React.
- TypeScript.
- Vite.
- Tailwind CSS.
- Lucide React.

Preserve the actual stack and versions currently used in the repository.

### Architecture

- Follow existing project conventions.
- Reuse existing components and utilities.
- Keep code modular and maintainable.
- Avoid unnecessary dependencies.
- Avoid duplicating logic.
- Use TypeScript types properly.
- Keep business logic separate from UI where appropriate.
- Maintain a clean and understandable folder structure.

### Data persistence

Use localStorage for appropriate preferences:

- Favorites.
- Recently used tools.
- Theme preference.
- Other non-sensitive application settings.

Do not store sensitive content such as JWT tokens, passwords or private tool inputs.

### Performance

- Keep the application lightweight.
- Avoid unnecessary re-renders.
- Avoid unnecessary dependencies.
- Lazy-load tool pages if the existing architecture supports it.
- Do not introduce heavy libraries for simple functionality.

### Browser compatibility

Use modern browser APIs responsibly.

Provide useful error handling when an API is unavailable.

---

# PART E — REGRESSION PREVENTION

This section is extremely important.

The six existing V1 tools have already been functionally tested successfully:

1. JSON Formatter.
2. UUID Generator.
3. Base64 Encoder / Decoder.
4. Color Converter.
5. Hash Generator.
6. Timestamp Converter.

**All six tools must continue working exactly as before.**

Do not break or remove any existing functionality.

Preserve:

- Existing tool logic.
- Existing validations.
- Existing copy functionality.
- Existing tool navigation.
- Existing search behavior.
- Existing favorites behavior.
- Existing recent tools behavior.
- Existing responsive layouts.
- Existing localStorage data where possible.

Do not unnecessarily rename existing components, routes, storage keys or interfaces.

If a migration is required, preserve compatibility with existing saved user data.

---

# PART F — TESTING AND FINAL VALIDATION

After implementation, run the available project checks.

### 1. Build and type checking

- Run TypeScript checks.
- Run the production build.
- Resolve all errors introduced by your changes.
- Check for relevant linting errors.

### 2. Test all six new tools

Verify:

- JWT decoding and malformed-token handling.
- URL encoding and decoding, including Unicode.
- Regex matches, flags, groups and invalid patterns.
- JSON Diff with nested structures, arrays and invalid JSON.
- Markdown rendering and sanitization.
- Cron generation, parsing and validation.

### 3. Test global functionality

Verify:

- Keyboard shortcuts.
- Tool history.
- Copy and export.
- Favorites.
- Light and Dark themes.
- Command Palette.
- localStorage persistence.

### 4. Regression testing

Recheck all six existing V1 tools to ensure nothing has broken.

### 5. Responsive testing

Check:

- Desktop.
- Tablet.
- Mobile.

Pay particular attention to editors, comparison views, command palette and navigation.

---

# PART G — FINAL REPORT

When implementation is complete, provide a concise report containing:

1. The six new tools implemented.
2. The six global features audited.
3. Which global features were newly implemented and which were improved or already complete.
4. Dependencies added, with reasons.
5. Files or major components changed.
6. Tests performed and their results.
7. Any known limitations or unfinished items.

Do not claim that a feature or test works unless you have actually verified it.

---

## FINAL INSTRUCTION

Work directly in the existing Dtools codebase.

First understand the application, then implement the complete V2 scope.

**Do not rebuild the project. Do not duplicate existing features. Do not break the six validated V1 tools.**

Prioritize correctness, consistency, maintainability and user experience over unnecessary complexity.

The final result should feel like a natural, polished evolution of Dtools V1, not a completely different application.