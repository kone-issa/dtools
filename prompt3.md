# DTOOLS — TIME TOOLS MODULE
## Feature Implementation Specification

### 1. PROJECT CONTEXT

You are working on **Dtools**, an existing frontend-only developer utility application.

**Tagline:** Everyday tools for developers.

Dtools is built with:
- React
- TypeScript
- Vite
- Tailwind CSS
- Lucide React

Your task is to introduce a new category called **Time Tools**, containing three fully functional tools:

1. Countdown Timer
2. Stopwatch
3. Focus Timer (Pomodoro)

This is an extension of the existing application, not a new project.

**IMPORTANT:** Work directly within the existing codebase. Do not rebuild the application or unnecessarily modify existing features.

---

# 2. FIRST STEP — AUDIT THE EXISTING PROJECT

Before implementation:

1. Inspect the existing project structure.
2. Understand the current routing and navigation.
3. Identify how existing tools are registered and displayed.
4. Inspect reusable UI components and design conventions.
5. Understand the existing search, favorites and recent tools systems.
6. Check existing settings and localStorage persistence.
7. Identify existing timer-related functionality, if any.

### Rules

- Reuse existing components and utilities whenever possible.
- Follow existing architectural conventions.
- Do not duplicate existing functionality.
- Do not introduce unnecessary dependencies.
- Preserve existing application behavior.
- If a relevant feature already exists, improve or extend it instead of creating a duplicate.

After the audit, proceed directly with implementation.

---

# 3. NEW CATEGORY — TIME TOOLS

Create a new category called **Time Tools**.

It must be integrated into the existing Dtools navigation and tool discovery system.

The category contains three tools:

- Countdown Timer
- Stopwatch
- Focus Timer

Each tool must have its own dedicated interface and be accessible through the existing navigation, search, favorites and recently used tools systems.

Use consistent icons and descriptions.

---

# 4. TOOL 1 — COUNTDOWN TIMER

Create a modern and intuitive countdown timer.

## A. Core functionality

Users must be able to:

- Set a custom duration.
- Start the countdown.
- Pause the countdown.
- Resume the countdown.
- Reset the countdown.
- Stop the countdown.
- Quickly select predefined durations.

### Preset durations

Provide these quick-access options:

- 1 minute
- 3 minutes
- 5 minutes
- 10 minutes
- 15 minutes
- 20 minutes
- 30 minutes
- 60 minutes

Allow users to enter custom durations using hours, minutes and seconds.

## B. Timer interface

Create a visually appealing circular countdown interface.

Requirements:

- Large and readable digital timer.
- Animated circular progress indicator.
- Smooth progress animation.
- Clear distinction between running, paused and completed states.
- Visible Start, Pause, Resume and Reset controls.
- Clearly displayed selected duration.
- Appropriate visual feedback when the timer reaches zero.

The circular timer should be the main visual element of the interface.

## C. Completion behavior

When the countdown reaches zero:

- Stop the timer.
- Display a clear completion state.
- Play the selected notification sound if sound is enabled.
- Trigger a browser notification if permission has been granted.
- Allow the user to restart the timer immediately.

Do not repeatedly trigger completion notifications.

---

# 5. TOOL 2 — STOPWATCH

Create a precise stopwatch.

## A. Core functionality

Users must be able to:

- Start the stopwatch.
- Pause it.
- Resume it.
- Reset it.
- Record intermediate times (laps).

## B. Display

Provide:

- Large digital time display.
- Hours, minutes, seconds and milliseconds.
- Clearly visible Start/Pause controls.
- Lap button while running.
- Reset button when appropriate.

## C. Lap functionality

When the user records a lap:

- Save the elapsed time.
- Display the lap number.
- Display the individual lap duration.
- Display the cumulative elapsed time.
- Highlight the latest lap.
- Keep previous laps visible.

Provide a button to clear all recorded laps when resetting the stopwatch.

The lap list should be scrollable when it becomes long.

---

# 6. TOOL 3 — FOCUS TIMER (POMODORO)

Create a focus timer designed for productivity and time management.

## A. Default configuration

Use these default durations:

- Focus session: 25 minutes.
- Short break: 5 minutes.
- Long break: 15 minutes.
- Long break after 4 completed focus sessions.

## B. Custom configuration

Allow users to customize:

- Focus duration.
- Short break duration.
- Long break duration.
- Number of focus sessions before a long break.

Persist these preferences locally.

## C. Session modes

Provide three modes:

1. Focus
2. Short Break
3. Long Break

The interface must clearly indicate the current mode.

## D. Session controls

Users must be able to:

- Start a session.
- Pause a session.
- Resume a session.
- Reset the current session.
- Skip to the next session.
- Enable or disable automatic session transitions.

## E. Session progression

Implement the following behavior:

1. A focus session starts.
2. When it finishes, mark it as completed.
3. Move to a short break unless the configured long-break threshold has been reached.
4. After the required number of completed focus sessions, schedule a long break.
5. After the break, return to focus mode.

Display a visual session counter, for example:

Focus sessions: 2 / 4

## F. User interface

Provide:

- Large circular timer.
- Animated progress ring.
- Current session label.
- Session progression indicator.
- Start/Pause/Resume controls.
- Skip and Reset controls.
- Settings panel for customization.

Keep the interface simple and distraction-free.

---

# 7. GLOBAL TIMER EXPERIENCE

The three tools must share a consistent experience.

## A. Sound notifications

Implement sound notifications when a timer completes.

Requirements:

- Provide a default completion sound.
- Allow users to enable or disable sounds.
- Allow selection between available sound options.
- Provide a way to preview a sound.
- Avoid playing sounds repeatedly.
- Respect browser audio restrictions and initialize audio only after user interaction where required.

Use lightweight audio assets or browser-generated sounds where appropriate.

Do not introduce unnecessary external services.

## B. Browser notifications

Where supported:

- Request notification permission only after an explicit user action.
- Notify the user when a timer finishes.
- Allow users to enable or disable notifications.
- Handle denied or unavailable permissions gracefully.

Never repeatedly request permission.

## C. Fullscreen mode

Provide a fullscreen option.

Requirements:

- Use the browser Fullscreen API.
- Display an appropriate fullscreen exit control.
- Handle unsupported browsers gracefully.
- Keep timer controls accessible in fullscreen.

## D. Background timer reliability

This requirement is particularly important.

The timers must remain accurate when:

- The browser tab is inactive.
- The user switches to another tab.
- The browser throttles background JavaScript execution.
- The user minimizes the browser window.

**Do not implement countdowns by simply subtracting one second on every setInterval execution.**

Instead:

- Use an absolute target timestamp for countdown timers.
- Calculate remaining time from the current time and target time.
- Use setInterval or requestAnimationFrame only to refresh the interface.
- Recalculate remaining time whenever the page becomes visible again.
- Handle visibility changes with the Page Visibility API.
- Prevent accumulated timing drift.

For the stopwatch, use an elapsed-time calculation based on timestamps rather than counting interval executions.

The interface should remain accurate even if refresh callbacks are delayed.

## E. Navigation persistence

If the user starts a timer and navigates to another Dtools page:

- The timer must continue running.
- The timer must not restart or reset.
- The user should be able to return and see the correct remaining time.

Prefer a shared timer state or a suitable application-level timer service instead of keeping timer state exclusively inside a page component.

Display a compact active timer indicator in the application layout when a timer is running outside its dedicated page, if this fits the existing architecture.

Avoid creating multiple independent timer instances accidentally.

Do not store sensitive information.

For active countdown recovery after a page reload, preserve the necessary non-sensitive timer state locally when appropriate. On restoration, calculate the actual remaining duration from timestamps.

For stopwatch and focus session recovery, preserve state carefully and ensure the user can resume or reset it.

---

# 8. DESIGN AND UX/UI REQUIREMENTS

Maintain Dtools' existing visual identity.

### Design direction

- Clean.
- Minimalist.
- Modern.
- Professional.
- Light theme by default.
- Consistent with the existing Dtools interface.
- Responsive on desktop, tablet and mobile.

### Countdown Timer visual reference

Use the supplied stopwatch/countdown website screenshot as inspiration.

The desired interface includes:

- A prominent circular timer.
- Large digital time in the center.
- A visible circular progress ring.
- Quick duration presets below the timer.
- Simple controls.
- Generous whitespace.

Do not reproduce the reference website exactly.

Create a more polished, modern interface consistent with Dtools.

### Interaction details

- Use subtle transitions.
- Provide hover and active states.
- Use clear button labels or accessible tooltips.
- Display useful empty states.
- Avoid unnecessary visual clutter.
- Ensure controls are easy to use on mobile.
- Maintain readable typography and sufficient contrast.

If Dtools already has a Dark Mode, ensure all three tools support it correctly.

---

# 9. TECHNICAL REQUIREMENTS

### Architecture

- Use the existing React and TypeScript architecture.
- Reuse existing components.
- Keep timer logic separate from presentation where appropriate.
- Use reusable hooks or services when useful.
- Avoid unnecessary dependencies.
- Use proper TypeScript types.
- Avoid duplicated timer logic.

### Suggested separation

Organize the implementation logically around:

- Countdown timer logic.
- Stopwatch logic.
- Focus/Pomodoro logic.
- Shared timer utilities.
- Audio notification handling.
- Browser notification handling.
- Fullscreen behavior.

Adapt the actual file organization to the existing project rather than forcing a new architecture.

### Performance

- Avoid unnecessary re-renders.
- Clean up intervals, event listeners and subscriptions.
- Prevent memory leaks.
- Avoid creating duplicate notification or audio handlers.
- Ensure multiple timer states cannot accidentally interfere with one another.

---

# 10. INTEGRATION WITH DTOOLS

Integrate the new tools into all relevant existing application systems:

- Dashboard.
- All Tools.
- Global search.
- Favorites.
- Recently Used.
- Sidebar navigation.
- Command Palette, if available.

Add appropriate tool descriptions and categories.

Ensure that the new tools behave exactly like the existing Dtools tools from a navigation and discovery perspective.

---

# 11. TESTING AND VALIDATION

After implementation, test all three tools.

### Countdown Timer

Verify:

- All preset durations.
- Custom durations.
- Start.
- Pause.
- Resume.
- Reset.
- Completion at zero.
- Sound notification.
- Browser notification.
- Fullscreen.
- Background tab accuracy.
- Navigation persistence.
- Page reload recovery where implemented.

### Stopwatch

Verify:

- Start.
- Pause.
- Resume.
- Reset.
- Multiple laps.
- Lap numbering.
- Lap duration calculations.
- Cumulative time calculations.
- Navigation persistence.
- Accuracy when the browser tab is inactive.

### Focus Timer

Verify:

- Default durations.
- Custom durations.
- Focus sessions.
- Short breaks.
- Long breaks.
- Session progression.
- Automatic transitions.
- Manual skipping.
- Pause and resume.
- Reset.
- Session counter.
- Sound and browser notifications.
- Navigation persistence.
- Page reload recovery where implemented.

### Regression testing

Ensure that existing Dtools functionality remains intact.

Do not break:

- Existing six V1 tools.
- Existing V2 tools.
- Search.
- Favorites.
- Recently Used.
- Navigation.
- Theme settings.
- Command Palette.

Run TypeScript checks and the production build.

Resolve errors introduced by the implementation.

---

# 12. FINAL REPORT

When implementation is complete, provide a concise report containing:

1. The three tools implemented.
2. Their main features.
3. The shared timer functionality implemented.
4. The major files and components created or modified.
5. Dependencies added, with reasons.
6. Tests actually performed and their results.
7. Any known limitations or unfinished items.

Do not claim that a feature works unless it has actually been tested.

---

# FINAL INSTRUCTION

Implement the complete Time Tools module directly in the existing Dtools codebase.

Do not rebuild the application.

Do not unnecessarily redesign existing pages.

Do not duplicate existing functionality.

Prioritize timer accuracy, background reliability, navigation persistence, usability and visual consistency.

The final result should feel like a natural, polished extension of Dtools.