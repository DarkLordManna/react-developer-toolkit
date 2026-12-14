import { describe, it, expect } from "vitest";
import {
  encodeCard,
  decodeCard,
  saveCard,
  loadCard,
  listCards,
  deleteCard,
  saveThemePreset,
  listThemePresets,
  STORE_KEY,
  THEME_KEY,
} from "../src/utils/cardSaver.js";

const card = {
  name: "navCard",
  theme: "gradient",
  bgColor: "#ffffff",
  glassTint: "#6366f1",
  border: "none",
  shadow: "0 4px 6px rgba(0,0,0,0.1)",
  padding: "16px",
  fontSize: "14px",
  width: "",
  height: "",
  elements: [
    {
      id: "e1",
      type: "title",
      props: { text: "Title", size: "1.4rem", align: "left" },
      pos: { x: 5, y: 5, w: 90, h: 12 },
    },
    {
      id: "e2",
      type: "image",
      props: {
        src: "https://picsum.photos/100",
        size: "64px",
        shape: "square",
      },
      pos: { x: 55, y: 60, w: 40, h: 40 },
    },
    {
      id: "e3",
      type: "rating",
      props: { value: "4", max: "5" },
      pos: { x: 5, y: 55, w: 30, h: 8 },
    },
  ],
};

describe("cardSaver codec", () => {
  it("round-trips a card through encode/decode", () => {
    const out = decodeCard(encodeCard(card));
    expect(out.name).toBe("navCard");
    expect(out.theme).toBe("gradient");
    expect(out.shadow).toBe("0 4px 6px rgba(0,0,0,0.1)");
    expect(out.width).toBeUndefined(); // empty string is the -1 sentinel
    expect(out.elements).toHaveLength(3);
    const [t, img, r] = out.elements;
    expect(t.type).toBe("title");
    expect(t.props).toEqual({ text: "Title", size: "1.4rem", align: "left" });
    expect(t.pos).toEqual({ x: 5, y: 5, w: 90, h: 12 });
    expect(img.type).toBe("image");
    expect(r.type).toBe("rating");
    expect(r.props).toEqual({ value: "4", max: "5" });
    // ids are not part of the format; the loader assigns its own
    expect(out.elements.every((e) => typeof e.id === "string")).toBe(true);
  });

  it("round-trips a card with no elements and unicode text", () => {
    const c = { ...card, name: "café", elements: [] };
    const out = decodeCard(encodeCard(c));
    expect(out.name).toBe("café");
    expect(out.elements).toEqual([]);
  });

  it("rejects data that is not a card", () => {
    expect(() => decodeCard(btoa("hello"))).toThrow();
  });

  it("stores and reloads through localStorage, dedupe by name", () => {
    localStorage.setItem(STORE_KEY, "[]");
    saveCard(card);
    expect(listCards().map((c) => c.name)).toEqual(["navCard"]);
    // re-save replaces, does not duplicate
    saveCard(card);
    expect(listCards()).toHaveLength(1);
    const loaded = loadCard("navCard");
    expect(loaded.theme).toBe("gradient");
    expect(loaded.elements).toHaveLength(3);
    deleteCard("navCard");
    expect(loadCard("navCard")).toBeNull();
    expect(listCards()).toEqual([]);
  });

  it("dedupes theme presets by name (re-save replaces)", () => {
    localStorage.setItem(THEME_KEY, "[]");
    saveThemePreset({ name: "theme-navCard", theme: "gradient" });
    saveThemePreset({ name: "theme-navCard", theme: "dark" });
    const list = listThemePresets();
    expect(list).toHaveLength(1);
    expect(list[0].theme).toBe("dark");
  });
});
