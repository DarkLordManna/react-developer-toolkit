/**
 * Groups array entries into an object keyed by the result of `keyFn`.
 *
 * @template T, K extends string | number | symbol
 * @param {T[]} items - The array to group.
 * @param {(item: T) => K} keyFn - Function that returns the key for each item.
 * @returns {Record<K, T[]>} Object whose keys are the group keys and whose
 *   values are arrays of the items belonging to each group. Insertion order
 *   of keys and items is preserved.
 *
 * @example
 * groupBy([1, 2, 3, 4], n => n % 2);
 * // => { 0: [2, 4], 1: [1, 3] }
 */
export function groupBy(items, keyFn) {
  const result = {};
  for (const item of items) {
    const key = keyFn(item);
    if (!(key in result)) result[key] = [];
    result[key].push(item);
  }
  return result;
}
