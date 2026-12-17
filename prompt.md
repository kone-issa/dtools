# DTOOLS - Product Requirements & Development Instructions

## Project Overview

Build a modern, lightweight developer utility web application called **Dtools**.

Tagline: **Everyday tools for developers.**

Dtools is a collection of practical utilities that developers can use directly from their browser. The goal is to provide a clean, fast and convenient workspace for everyday development tasks.

This is a frontend-only application for the first version. No authentication, backend or database is required.

## 1. Technology Stack

Use the following technologies:

- React
- TypeScript
- Vite
- Tailwind CSS
- Lucide React for icons

Use browser-native APIs where appropriate:

- Web Crypto API for cryptographic hashes.
- Clipboard API for copying.
- localStorage for favorites, recent tools and preferences.
- Native JavaScript date APIs for timestamp conversion.

Keep dependencies lightweight.

## 2. Design Direction

The visual identity must follow a **Light / Clean Minimal** design direction.

Design principles:

- White and very light gray backgrounds.
- Subtle borders and restrained shadows.
- Modern typography.
- Generous spacing.
- Clear visual hierarchy.
- Consistent iconography.
- Professional developer-oriented interface.
- Excellent readability.
- Responsive layouts for desktop, tablet and mobile.

Use a restrained blue or indigo accent color.

Avoid:

- Excessive gradients.
- Glassmorphism.
- Heavy shadows.
- Overly rounded cards.
- Unnecessary animations.
- Crowded interfaces.
- Generic template-looking dashboards.

The result should feel like a polished developer product, not a basic admin dashboard.

## 3. Main Application Layout

Create a responsive application layout with:

### Sidebar

- Dtools logo and name.
- Dashboard.
- All Tools.
- Favorites.
- Recently Used.
- Settings.

On mobile, replace the permanent sidebar with a suitable mobile navigation or drawer.

### Header

- Current page title.
- Search field for finding tools.
- Theme-independent clean header.
- Optional keyboard shortcut hint.

### Main Content

Display the appropriate page based on the selected navigation item.

## 4. Dashboard

The dashboard should contain:

- A welcome section.
- A search bar or prominent tool search.
- Featured tools.
- All tools displayed in clean cards.
- Recently used tools.
- Favorite tools.

Each tool card should include:

- Icon.
- Tool name.
- Short description.
- Favorite toggle.
- Navigation action.

## 5. Tools to Implement

All tools must be functional, not just visual mockups.

### A. JSON Formatter

Features:

- JSON input editor.
- Format JSON with indentation.
- Minify JSON.
- Validate JSON.
- Display useful parsing errors.
- Copy output.
- Clear input and output.
- Handle empty input gracefully.

### B. UUID Generator

Features:

- Generate UUID v4.
- Generate multiple UUIDs.
- Allow the user to select the quantity.
- Copy individual UUIDs.
- Copy all generated UUIDs.
- Clear generated results.

Use the browser's crypto.randomUUID() where supported, with a secure fallback if necessary.

### C. Base64 Encoder / Decoder

Features:

- Encode text to Base64.
- Decode Base64 to text.
- Switch between encoding and decoding.
- Copy result.
- Clear fields.
- Handle invalid input and Unicode text correctly.

### D. Color Converter

Features:

- Color picker.
- HEX input.
- RGB conversion.
- HSL conversion.
- Live preview.
- Copy individual color formats.

All representations must stay synchronized when the selected color changes.

### E. Hash Generator

Features:

- Text input.
- SHA-256.
- SHA-384.
- SHA-512.
- Generate hash using Web Crypto API.
- Copy generated hash.
- Loading and error states.

Clearly explain that this tool generates hashes and does not decrypt them.

### F. Timestamp Converter

Features:

- Unix timestamp to readable date.
- Date to Unix timestamp.
- Support seconds and milliseconds.
- Display UTC and local time.
- Copy converted values.
- Validate input and handle invalid dates.

## 6. Global Features

Implement:

- Search across all available tools.
- Favorites system.
- Recently used tools.
- Copy-to-clipboard functionality.
- Small toast notifications.
- Persistent preferences using localStorage.
- Responsive navigation.
- Empty states.
- Loading states when relevant.
- Clear error messages.

Favorites and recent tools should persist after refreshing the page.

## 7. Architecture

Organize the application into reusable components and separate tool logic from UI components.

Suggested structure:

src/
components/
layout/
navigation/
common/
tools/
pages/
Dashboard/
Favorites/
Recent/
Settings/
tools/
json-formatter/
uuid-generator/
base64/
color-converter/
hash-generator/
timestamp/
hooks/
lib/
types/
data/

Use reusable components for:

- Tool cards.
- Tool headers.
- Input areas.
- Output areas.
- Copy buttons.
- Toast notifications.
- Empty states.

Avoid putting the entire application into one large component.

## 8. User Experience Requirements

- Every visible button must work.
- No fake interactions.
- No placeholder tool pages.
- No broken navigation.
- Provide clear feedback after actions.
- Make tool interfaces intuitive.
- Keep the application fast and lightweight.
- Ensure that the interface works on small screens.

All data processing should happen locally in the browser. Do not send user input to external servers.

## 9. Development Process

Work in the following order:

1. Inspect the existing project before modifying anything.
2. Set up the project structure.
3. Implement the global layout and navigation.
4. Build the dashboard.
5. Implement the six tools.
6. Add favorites, recent tools and search.
7. Add persistence and responsive behavior.
8. Test all tools and interactions.
9. Fix TypeScript errors and build issues.
10. Provide a final summary of the implementation.

Do not stop after creating a static UI.

Do not claim that a feature works unless it has actually been implemented and tested.

Keep the implementation clean, maintainable and consistent.

## 10. Final Goal

Deliver a complete and polished first version of Dtools.

The application should feel like a real developer utility product that can be used daily.

Prioritize functionality, usability, consistency and visual quality over unnecessary complexity.

