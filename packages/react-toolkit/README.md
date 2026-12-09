# @theking_slayer/react-toolkit

A small, modular, tree-shakeable toolkit of React hooks and JavaScript
utilities. JavaScript-only (ESM), no dependencies beyond React as an
optional peer dependency.

## Installation

```bash
npm install @theking_slayer/react-toolkit
```

Requires React 19 for the hook modules (React is a peer dependency and is
not bundled).

## Import paths

```js
// Everything from the root
import {
  useDebounce,
  useLocalStorage,
  safeJsonParse,
  groupBy,
} from "@theking_slayer/react-toolkit";

// Or load only what you need (tree-shakeable)
import { safeJsonParse, groupBy } from "@theking_slayer/react-toolkit/utils";
import {
  useDebounce,
  useLocalStorage,
} from "@theking_slayer/react-toolkit/hooks";
```

## Hooks

### useDebounce(value, delay?)

Returns a debounced copy of `value` that updates only after `delay`
milliseconds (default `300`) of no changes.

```jsx
const [debounced, setDebounced, isDebouncing] = useDebounce(input, 500);
```

- `debounced` — the debounced value.
- `setDebounced(v)` — set the value immediately and cancel any pending
  debounce timer.
- `isDebouncing` — `true` while a timer is pending.

The timer is cleaned up on unmount.

### useLocalStorage(key, initialValue)

`useState` synchronised with `localStorage` under `key`. Values are
stored as JSON using safe parsing (corrupt stored data falls back to
`initialValue`).

```jsx
const [theme, setTheme] = useLocalStorage("theme", "light");
```

SSR-safe: when `window` or `localStorage` is unavailable (server
rendering, private browsing), the hook works purely in memory.

## Utilities

### safeJsonParse(json, fallback)

Parses JSON without throwing. Returns `fallback` when the input is not a
valid JSON string (including non-string input).

```js
safeJsonParse('{"a":1}', null); // => { a: 1 }
safeJsonParse("not json", null); // => null
safeJsonParse(123, "nope"); // => "nope"
```

### groupBy(items, keyFn)

Groups array entries into an object keyed by `keyFn(item)`. Key and item
insertion order is preserved.

```js
groupBy([1, 2, 3, 4], (n) => n % 2);
// => { 1: [1, 3], 0: [2, 4] }
```

## License

MIT
