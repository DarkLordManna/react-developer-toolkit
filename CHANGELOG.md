# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/).

## [Unreleased]

### Added
- Drag/resize in the live preview: 📌 pin type, % position model, 8-handle
  resize, collision prevention, snap guidelines, select elements via the
  Properties blocks
- Six card themes (solid, glass, dark, gradient, neumorph, brutal) with a
  color-changeable glass tint
- Per-element font color option for text elements (title, subtitle, body,
  link, stat, footer); defaults to `inherit` so it follows each theme's
  preferred color and works on every theme
- Taller live-preview canvas (420px card box, 380px min-height panel)
- Save/load cards: cards are encoded to a compact binary string-table format
  (magic + indexed strings, element records) and stored in localStorage via a
  `saveCard`/`loadCard`/`listCards`/`deleteCard` API; the builder has a
  Saved Cards panel (Save / Load / delete)

### Changed
- Split the 1300-line `CardBuilder.jsx` into four files by function:
  `cardThemes.js` (themes, shadows, borders, `themeStyle`, `themeDecls`),
  `cardElements.jsx` (element registry, positions, `elCss`, `renderElement`,
  `snapTo`), `Card.jsx` (the `Card` component), and `CardBuilder.jsx` (the
  editor). Public API unchanged.

### Fixed
- Generated CSS emitted unitless numbers for px values
  (e.g. `border-radius: 14`) — now always carries units
- Generated element CSS included `width:100%; height:100%` (a preview-only
  content fill) that clobbered the % boxes in standalone usage — moved to the
  preview-only override
- The live preview ignored the Width property: the `relative` preview box
  hard-coded `width: 300` / `height: 300`, overriding any custom value — the
  fallback now applies only when the user set none

## [0.0.4] - 2026-12-10

### Added
- Card Name input: edit the card's `className` from the Properties panel
  (default: `navCard`)
- Generated JSX/CSS now use className-based styling instead of inline styles
- Live preview receives injected CSS so classNames actually style the output

### Fixed
- `tsup.config.js`: Fixed JSX runtime bug (was using classic transform; now
  uses automatic with `esbuildOptions.options.jsx = "automatic"`)

## [0.0.3] - 2026-12-10

### Added
- `CardBuilder` content-element dropdown + `+` button: add any of 15 elements
  (Title, Subtitle, Body, Button, Image, Icon, Badge, Divider, List, Link,
  Stat, Rating, Progress, Footer, Toggle) into the card; each is editable and
  removable

### Changed
- Background Color now uses a native draggable color swatch
- Generated JSX/CSS include the added content elements

### Removed
- `CardBuilder` Shadow Color property

## [0.0.2] - 2026-12-10

### Added
- `components` subpath exporting the `Card` presentational component and the
  `CardBuilder` editor (theme, colors, border, shadow, sizing, padding, font
  size + live preview and JSX/CSS code generation)

## [0.0.1] - 2026-12-09

### Added
- Initial public release of `@theking_slayer/react-toolkit`
- `useDebounce` hook
- `useLocalStorage` hook
- `safeJsonParse` utility
- `groupBy` utility

## [Unreleased]
