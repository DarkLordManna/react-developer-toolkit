/**
 * Parses a JSON string without throwing on invalid input.
 *
 * @param {string} json - The string to parse.
 * @param {*} fallback - Value to return when the input is not valid JSON.
 * @returns {*} The parsed value, or `fallback` if the input is not valid JSON.
 *
 * @example
 * safeJsonParse('{"a":1}', null); // => { a: 1 }
 * safeJsonParse("not json", null); // => null
 */
export function safeJsonParse(json, fallback) {
  if (typeof json !== "string") return fallback;
  try {
    return JSON.parse(json);
  } catch {
    return fallback;
  }
}
