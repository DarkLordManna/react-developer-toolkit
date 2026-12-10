# React Developer Toolkit

A small, modular, tree-shakeable toolkit of React hooks and JavaScript
utilities. JavaScript-only (ESM) — no TypeScript, no dependencies
beyond React as a peer dependency.

## Package

`@theking_slayer/react-toolkit` (npm, published)

Published and tested to npm as v0.0.2.

## Features

### Components

- **`Card`** — presentational card styled through props.
- **`CardBuilder`** — interactive editor for a `Card` (theme, colors,
  border, shadow, sizing, padding, font size) with live preview and JSX/CSS
  code generation. Exported from the `components` subpath.

### Hooks

- **`useDebounce(value, delay?)`** — returns a debounced copy of a value
  plus a `setDebounced` for immediate updates and an `isDebouncing` flag.
- **`useLocalStorage(key, initialValue)`** — syncs state with
  `localStorage` using safe JSON parsing; SSR-safe (falls back to
  in-memory state when `window` is unavailable).

### Utilities

- **`safeJsonParse(json, fallback)`** — parses JSON and returns
  `fallback` on invalid input instead of throwing.
- **`groupBy(items, keyFn)`** — groups array entries into an object
  keyed by the result of `keyFn`, preserving insertion order.

## Installation

```bash
npm install @theking_slayer/react-toolkit
```

## Usage

```js
import { useDebounce, useLocalStorage, safeJsonParse, groupBy } from
  "@theking_slayer/react-toolkit";

// or use subpath imports to load only what you need:
import { safeJsonParse, groupBy } from "@theking_slayer/react-toolkit/utils";
import { useDebounce, useLocalStorage } from "@theking_slayer/react-toolkit/hooks";
import { Card, CardBuilder } from "@theking_slayer/react-toolkit/components";
```

### useDebounce

```jsx
const [debounced, setDebounced, isDebouncing] = useDebounce(input, 500);
// debounced updates 500ms after input stops changing
```

### useLocalStorage

```jsx
const [theme, setTheme] = useLocalStorage("theme", "light");
// persists across reloads; falls back to in-memory on SSR
```

### safeJsonParse

```js
safeJsonParse('{"a":1}', null); // => { a: 1 }
safeJsonParse("not json", null); // => null
```

### groupBy

```js
groupBy([1, 2, 3, 4], n => n % 2);
// => { 1: [1, 3], 0: [2, 4] }
```

## Development

```bash
npm install       # install workspace dependencies
npm test          # run vitest (jsdom environment)
npm run lint      # eslint
npm run build     # tsup (ESM output to dist/)
npm run pack      # dry-run npm pack — check published contents
```

## Sample app

```bash
cd sample-app
npm install
npm run dev       # Vite dev server on :5173
```

## License

MIT
