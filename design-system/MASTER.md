# Study Shelf — UI/UX Design System

## Product model
A college study workspace combining educational-app needs with productivity-tool workflows. Use a feature-rich but calm layout: clear grouping, functional color, direct labels, quick actions, and predictable navigation.

## Existing semantic tokens
Preserve the existing CSS variables and theme system:
- `--bg`, `--panel`, `--panel-alt`
- `--ink`, `--mute`, `--line`
- `--accent`, `--onaccent`
- `--danger`, `--ok`

Do not replace the user-selected palette with hard-coded global colors. Keep the established blue/navy default and palette overrides.

## Component rules
- Buttons and important touch controls: minimum 44px target height.
- Form fields: persistent labels, clear focus, validation close to the field.
- Cards: consistent spacing and semantic grouping; avoid nested-card overload.
- Navigation: bottom navigation remains primary; no top navigation bar.
- Feedback: visible loading, success, empty, and error states.
- Motion: subtle, meaningful, and disabled/reduced under `prefers-reduced-motion`.

## Responsive behavior
- Preserve distinct browser and installed-app layouts.
- Respect safe-area insets.
- No horizontal scrolling at narrow widths.
- Keep content and actions reachable above the bottom navigation.

## Do not regress
PDF tools, subject shelf, CGPA and attendance calculators, timetable, focus timer, statistics, storage, theme selection, backup/restore, existing localStorage keys, and privacy copy.
