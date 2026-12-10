# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/).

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
