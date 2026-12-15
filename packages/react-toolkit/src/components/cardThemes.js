// shadow geometry per size preset; color comes from shadowColor with a
// per-size alpha so the default stays soft
const cardShadows = {
  none: "none",
  sm: "0 1px 2px",
  md: "0 4px 6px",
  lg: "0 10px 15px",
  xl: "0 20px 25px",
};

const shadowAlpha = { sm: 0.05, md: 0.1, lg: 0.1, xl: 0.15 };

// brutalism uses a hard, opaque offset shadow; scale the offset with the size
const brutalOffset = { sm: "3px 3px 0 0", md: "5px 5px 0 0", lg: "8px 8px 0 0", xl: "10px 10px 0 0" };

const cardThemes = {
  solid: { description: "Solid" },
  glass: { description: "Glass" },
  dark: { description: "Dark" },
  gradient: { description: "Gradient" },
  neumorph: { description: "Neumorph" },
  brutal: { description: "Brutalism" },
};

function hexA(hex, a) {
  let h = String(hex || "#000000").replace("#", "");
  if (h.length === 8) h = h.slice(0, 6); // drop RRGGBBAA alpha; caller supplies its own
  const full = h.length === 3 ? h.replace(/./g, (c) => c + c) : h;
  const n = parseInt(full, 16);
  if (Number.isNaN(n)) return `rgba(0, 0, 0, ${a})`;
  return `rgba(${(n >> 16) & 255}, ${(n >> 8) & 255}, ${n & 255}, ${a})`;
}

// per-theme card surface, shared by the live Card and the generated CSS
function themeStyle(
  theme,
  {
    bgColor,
    border,
    borderColor = "#e0e0e0",
    borderWidth = "1px",
    shadow = "md",
    shadowColor = "#000000",
    glassTint = "#6366f1",
    gradientFrom = "#667eea",
    gradientTo = "#764ba2",
  }
) {
  const borderFor = (color) =>
    border === "none"
      ? "none"
      : border === "dashed"
        ? `${borderWidth} dashed ${color}`
        : `${borderWidth} solid ${color}`;
  const shadowFor = () =>
    !shadow || shadow === "none"
      ? "none"
      : `${cardShadows[shadow] || cardShadows.md} ${hexA(shadowColor, shadowAlpha[shadow] ?? 0.1)}`;
  switch (theme) {
    case "glass":
      return {
        background: hexA(bgColor || glassTint, 0.15),
        // the glass surface is light, so dark text reads best on it
        color: "#1f2430",
        border: "1px solid rgba(255, 255, 255, 0.55)",
        boxShadow: shadowFor(),
        borderRadius: 12,
        backdropFilter: "blur(10px)",
      };
    case "dark":
      return {
        background: "#161b22",
        color: "#e6edf3",
        border: borderFor("rgba(255, 255, 255, 0.18)"),
        boxShadow: shadowFor(),
        borderRadius: 12,
      };
    case "gradient":
      return {
        background: `linear-gradient(135deg, ${gradientFrom} 0%, ${gradientTo} 100%)`,
        color: "#ffffff",
        border: "none",
        boxShadow: shadowFor(),
        borderRadius: 14,
      };
    case "neumorph":
      return {
        background: bgColor || "#e0e5ee",
        color: "#3a3f5c",
        border: "none",
        boxShadow:
          "9px 9px 18px rgba(163, 177, 198, 0.6), -9px -9px 18px rgba(255, 255, 255, 0.9)",
        borderRadius: 14,
      };
    case "brutal":
      // hard offset shadow, opaque, scaled by the chosen size + colour
      return {
        background: bgColor || "#fef3f0",
        color: "#1a1a1a",
        border:
          border === "none"
            ? "none"
            : border === "dashed"
              ? `${borderWidth} dashed #000`
              : `${borderWidth} solid #000`,
        boxShadow:
          !shadow || shadow === "none"
            ? "none"
            : `${brutalOffset[shadow] || brutalOffset.md} ${shadowColor}`,
        borderRadius: 0,
      };
    default:
      return {
        background: bgColor,
        color: "#1a1a1a",
        border: borderFor(borderColor),
        boxShadow: shadowFor(),
        borderRadius: 8,
      };
  }
}

const cardBorders = {
  solid: { description: "Solid" },
  dashed: { description: "Dashed" },
  none: { description: "None" },
};

// turn a themeStyle() object into "  prop: value;" lines for generated CSS
function themeDecls(obj, indent = "  ") {
  return Object.entries(obj)
    .filter(([, v]) => v !== undefined && v !== null)
    .map(
      ([k, v]) =>
        `${indent}${k.replace(/([A-Z])/g, (m) => "-" + m.toLowerCase())}: ${
          typeof v === "number" ? v + "px" : v
        };`
    )
    .join("\n");
}

export { cardShadows, cardThemes, cardBorders, themeStyle, themeDecls };
