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
- Undo/redo for all card edits (burst-grouped: fast typing is one step)
- Duplicate an element (⧉ button per element) — copied to a free spot
- Share button: copies the full card state as JSON to the clipboard
- Theme presets: save the current theme/bg/tint/border/shadow by name, apply
  or delete from a Theme Presets panel (`saveThemePreset`/
  `listThemePresets`/`deleteThemePreset` in utils)
- Touch support for drag/resize in the preview (touchstart/touchmove with
  `touch-action: none`, mouse still works unchanged)
- Property-tab redesign: element blocks are now collapsible accordions —
  each shows just its name when collapsed and reveals its fields only when
  clicked/selected. Color fields use a small 32×32 square swatch, size
  fields a "⇡" size icon + compact input, option fields a compact dropdown
- Per-element font-size control on every text-bearing element (title,
  subtitle, body, icon, badge, list, link, stat, rating, footer, toggle)
- Divider element gained a color control; Progress element gained a second
  (track) color control
- Card-level color controls: gradient themes expose From/To swatches,
  neumorph uses the Background Color swatch as its surface, plus border
  color/width and a shadow dropdown (None→XL) with a shadow-color swatch
  (replacing the old sm/md/lg/xl radios). Border type is a dropdown
  instead of radios
- "View Live" button (next to Generate Code / Share): opens a full-screen,
  editor-free view of just the current card with a close button
- Text elements (title, subtitle, body, list, link, footer) start
  shrink-wrapped in the preview — the selection boundary hugs the actual
  text in all four directions. The box is frozen on the first drag/resize
  so it stays freely movable/resizable after
- Extra breathing room around the card in the live-preview canvas (≈100px
  clear above and below the card)

### Changed
- Brutalism theme now honors the Border Width and Shadow controls (was
  hard-coded to a 3px border + 6px shadow) — the shadow offset scales with
  the chosen size and uses the shadow color
- Glass theme's default text color is now dark (`#1f2430`) so it stays
  visible on the light glass surface; every theme's base color now has
  contrast against its surface so `inherit`-colored text is readable
- Links render inert in the live preview (clicking is prevented) so they
  don't navigate away from the editor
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
- Progress element rendered as a hollow bar in the preview (no fill) and the
  generated JSX missed the fill div and the rating's empty stars — both now
  match the preview
- Generated JSX/CSS text: special characters in element values (`&`, `<`,
  `>`, quotes, `{`, `}`) are now escaped so the generated code is valid JSX
  instead of broken/unclosed braces
- Saving a card with a blank name created a duplicate unnamed entry — the
  Save button now disables and prompts "Name the card to save"
- `saveThemePreset` appended duplicates for the same name, producing
  duplicate React keys in the presets panel — re-saving now replaces
- Generated CSS emitted `box-sizing: border-box` twice on every element
  (once from the position rule, once from the element rule)
- Color swatches on text elements defaulted to the literal string `inherit`,
  which is not a valid `<input type="color">` value — the swatch now falls
  back to black for display only, keeping `inherit` in the generated CSS
- Divider default color `#80808066` and Progress track `#00000022` were
  8-digit hex, invalid for `<input type="color">` — switched to `#c4c4c4`
  and `#e6e6e6`
- Shrink-wrapped text elements would get "stuck" mid-drag — the position
  clamp used the stored default box size instead of the element's real
  size, so they couldn't reach the right edge. The real box is now
  measured at drag start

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
