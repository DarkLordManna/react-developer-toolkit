import { useState, useEffect, useRef, useCallback } from "react";

/**
 * Returns a debounced copy of `value` that only updates after `delay` ms
 * of no changes.
 *
 * @template T
 * @param {T} value - The value to debounce.
 * @param {number} [delay=300] - Milliseconds to wait before updating.
 * @returns {[T, (v: T) => void, boolean]} A tuple of:
 *   - `debounced` - the debounced value (starts as `value`)
 *   - `setDebounced` - set the value immediately; also cancels any
 *     pending debounce timer
 *   - `isDebouncing` - true while a debounce timer is pending
 *
 * @example
 * const [debounced, setDebounced, isDebouncing] = useDebounce(input, 500);
 */
export function useDebounce(value, delay = 300) {
  const [debounced, setDebouncedState] = useState(value);
  const [isDebouncing, setIsDebouncing] = useState(false);
  const timerRef = useRef(null);

  useEffect(() => {
    setIsDebouncing(true);
    timerRef.current = setTimeout(() => {
      setDebouncedState(value);
      timerRef.current = null;
      setIsDebouncing(false);
    }, delay);
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, [value, delay]);

  const setDebounced = useCallback((v) => {
    if (timerRef.current) {
      clearTimeout(timerRef.current);
      timerRef.current = null;
    }
    setDebouncedState(v);
    setIsDebouncing(false);
  }, []);

  return [debounced, setDebounced, isDebouncing];
}
