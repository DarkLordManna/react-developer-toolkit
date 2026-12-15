// compact binary card codec + localStorage persistence.
// layout (little-endian): magic u32, string count i16, strings (i16 len + utf8),
// 10 card-field string indices, element count, per element: type index,
// x/y/w/h (% * 100 as i16), prop count, key/value string-index pairs.
// -1 means "not set". storage is a JSON array of { name, ts, data } entries.

const MAGIC = 0x43524432; // "CRD2" — CARD_KEYS grew (added gradientFrom/To, borderColor/Width, shadowColor)
const MAGIC_V1 = 0x43524431; // "CRD1" — old 10-key layout, still readable
const V1_KEYS = ["name", "theme", "bgColor", "glassTint", "border", "shadow", "padding", "fontSize", "width", "height"];
const STORE_KEY = "react-toolkit-saved-cards";
const CARD_KEYS = [
  "name",
  "theme",
  "bgColor",
  "glassTint",
  "gradientFrom",
  "gradientTo",
  "border",
  "borderColor",
  "borderWidth",
  "shadow",
  "shadowColor",
  "padding",
  "fontSize",
  "width",
  "height",
];
const enc = new TextEncoder();
const dec = new TextDecoder();

export function encodeCard(card) {
  const strs = [];
  const idx = new Map();
  const put = (s) => {
    if (s === undefined || s === null || s === "") return -1;
    let i = idx.get(s);
    if (i === undefined) {
      i = strs.length;
      strs.push(s);
      idx.set(s, i);
    }
    return i;
  };
  const refs = CARD_KEYS.map((k) => put(card[k]));
  const els = (card.elements || []).map((el) => ({
    type: put(el.type),
    pos: el.pos || { x: 0, y: 0, w: 0, h: 0 },
    props: Object.entries(el.props || {}).map(([k, v]) => [put(k), put(v)]),
  }));

  const strTable = strs.map((s) => enc.encode(s));
  const total =
    4 +
    2 +
    strTable.reduce((n, b) => n + 2 + b.length, 0) +
    refs.length * 2 +
    2 +
    els.reduce((n, e) => n + 12 + 4 * e.props.length, 0);
  const bytes = new Uint8Array(total);
  const dv = new DataView(bytes.buffer);
  let o = 0;
  const w32 = (v) => {
    dv.setInt32(o, v, true);
    o += 4;
  };
  const w16 = (v) => {
    dv.setInt16(o, v, true);
    o += 2;
  };
  const wstr = (b) => {
    w16(b.length);
    bytes.set(b, o);
    o += b.length;
  };

  w32(MAGIC);
  w16(strs.length);
  for (const b of strTable) wstr(b);
  for (const r of refs) w16(r);
  w16(els.length);
  for (const el of els) {
    w16(el.type);
    const p = el.pos;
    w16(Math.round(p.x * 100));
    w16(Math.round(p.y * 100));
    w16(Math.round(p.w * 100));
    w16(Math.round(p.h * 100));
    w16(el.props.length);
    for (const [k, v] of el.props) {
      w16(k);
      w16(v);
    }
  }

  let bin = "";
  for (const v of bytes) bin += String.fromCharCode(v);
  return btoa(bin);
}

export function decodeCard(data) {
  const bin = atob(data);
  const bytes = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
  const dv = new DataView(bytes.buffer);
  let o = 0;
  const magic = dv.getInt32(o, true);
  o += 4;
  if (magic !== MAGIC && magic !== MAGIC_V1) throw new Error("not a saved card");
  const keys = magic === MAGIC_V1 ? V1_KEYS : CARD_KEYS;
  const count = dv.getInt16(o, true);
  o += 2;
  const strs = [];
  for (let i = 0; i < count; i++) {
    const l = dv.getUint16(o, true);
    o += 2;
    strs.push(dec.decode(bytes.subarray(o, o + l)));
    o += l;
  }
  const take = (i) => (i < 0 ? undefined : strs[i]);
  const card = {};
  for (const k of keys) {
    card[k] = take(dv.getInt16(o, true));
    o += 2;
  }
  const n = dv.getInt16(o, true);
  o += 2;
  card.elements = [];
  for (let i = 0; i < n; i++) {
    const type = take(dv.getInt16(o, true));
    o += 2;
    const x = dv.getInt16(o, true);
    o += 2;
    const y = dv.getInt16(o, true);
    o += 2;
    const w = dv.getInt16(o, true);
    o += 2;
    const h = dv.getInt16(o, true);
    o += 2;
    const np = dv.getInt16(o, true);
    o += 2;
    const props = {};
    for (let j = 0; j < np; j++) {
      const k = take(dv.getInt16(o, true));
      o += 2;
      const v = take(dv.getInt16(o, true));
      o += 2;
      if (k !== undefined && v !== undefined) props[k] = v;
    }
    card.elements.push({
      id: `load-${i}`,
      type,
      props,
      pos: { x: x / 100, y: y / 100, w: w / 100, h: h / 100 },
    });
  }
  return card;
}

function readStore() {
  try {
    return JSON.parse(localStorage.getItem(STORE_KEY) || "[]");
  } catch {
    return [];
  }
}

// saves under the card's name; saving again replaces the old entry
export function saveCard(card) {
  const list = readStore();
  const i = list.findIndex((c) => c.name === card.name);
  const entry = { name: card.name, ts: Date.now(), data: encodeCard(card) };
  if (i >= 0) list[i] = entry;
  else list.push(entry);
  localStorage.setItem(STORE_KEY, JSON.stringify(list));
  return card.name;
}

export function listCards() {
  return readStore().map((c) => ({ name: c.name, ts: c.ts }));
}

export function loadCard(name) {
  const found = readStore().find((c) => c.name === name);
  if (!found) return null;
  return decodeCard(found.data);
}

export function deleteCard(name) {
  localStorage.setItem(
    STORE_KEY,
    JSON.stringify(readStore().filter((c) => c.name !== name))
  );
}

// saved theme presets (theme, bgColor, glassTint, border, shadow)
const THEME_KEY = "react-toolkit-theme-presets";

export function saveThemePreset(preset) {
  let list = [];
  try {
    list = JSON.parse(localStorage.getItem(THEME_KEY) || "[]");
  } catch {}
  list.push({
    ...preset,
    name: preset.name || `theme-${Date.now().toString(36)}`,
  });
  const named = list[list.length - 1].name;
  localStorage.setItem(THEME_KEY, JSON.stringify(list.filter((p, i) => p.name !== named || i === list.length - 1)));
}

export function listThemePresets() {
  try {
    return JSON.parse(localStorage.getItem(THEME_KEY) || "[]");
  } catch {
    return [];
  }
}

export function deleteThemePreset(name) {
  localStorage.setItem(
    THEME_KEY,
    JSON.stringify(listThemePresets().filter((p) => p.name !== name))
  );
}

export { STORE_KEY, THEME_KEY };
