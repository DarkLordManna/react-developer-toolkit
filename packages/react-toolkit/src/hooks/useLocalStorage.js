import { useState, useEffect } from "react";
import { safeJsonParse } from "../utils/safeJsonParse.js";

/**
 * Synchronises state with `localStorage` under the given key.
 * Values are stored as JSON. SSR-safe: falls back to in-memory state
 * when `window` is unavailable.
 *
 * @template T
 * @param {string} key - The localStorage key.
 * @param {T} initialValue - Value to use when the key is not in storage.
 * @returns {[T, (v: T | ((prev: T) => T)) => void]} A state tuple
 *   compatible with `useState` for the stored value.
 *
 * @example
 * const [theme, setTheme] = useLocalStorage("theme", "light");
 * // persists across reloads
 */
export function useLocalStorage(key, initialValue) {
  const [stored, setStored] = useState(() => {
    if (typeof window === "undefined") return initialValue;
    try {
      const raw = window.localStorage.getItem(key);
      return raw !== null ? safeJsonParse(raw, initialValue) : initialValue;
    } catch {
      return initialValue;
    }
  });

  useEffect(() => {
    if (typeof window === "undefined") return;
    try {
      window.localStorage.setItem(key, JSON.stringify(stored));
    } catch {
      // storage full or unavailable — state still works in-memory
    }
  }, [key, stored]);

  return [stored, setStored];
}
