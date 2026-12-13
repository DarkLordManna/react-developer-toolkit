const cardShadows = {
  sm: "0 1px 2px rgba(0,0,0,0.05)",
  md: "0 4px 6px rgba(0,0,0,0.1)",
  lg: "0 10px 15px rgba(0,0,0,0.1)",
  xl: "0 20px 25px rgba(0,0,0,0.15)",
};

const cardThemes = {
  solid: { description: "Solid" },
  glass: { description: "Glass" },
  dark: { description: "Dark" },
  gradient: { description: "Gradient" },
  neumorph: { description: "Neumorph" },
  brutal: { description: "Brutalism" },
};

// per-theme card surface, shared by the live Card and the generated CSS
function themeStyle(theme, { bgColor, border, shadow, glassTint = "#6366f1" }) {
  const borderFor = (color) =>
    border === "none"
      ? "none"
      : border === "dashed"
        ? `1px dashed ${color}`
        : `1px solid ${color}`;
  switch (theme) {
    case "glass":
      return {
        background: `${glassTint}26`,
        color: "#e6edf3",
        border: "1px solid rgba(255, 255, 255, 0.35)",
        boxShadow: shadow,
        borderRadius: 12,
        backdropFilter: "blur(10px)",
      };
    case "dark":
      return {
        background: "#161b22",
        color: "#e6edf3",
        border: borderFor("rgba(255, 255, 255, 0.18)"),
        boxShadow: shadow,
        borderRadius: 12,
      };
    case "gradient":
      return {
        background: "linear-gradient(135deg, #667eea 0%, #764ba2 100%)",
        color: "#ffffff",
        border: "none",
        boxShadow: shadow,
        borderRadius: 14,
      };
    case "neumorph":
      return {
        background: "#e0e5ee",
        color: "#3a3f5c",
        border: "none",
        boxShadow:
          "9px 9px 18px rgba(163, 177, 198, 0.6), -9px -9px 18px rgba(255, 255, 255, 0.9)",
        borderRadius: 14,
      };
    case "brutal":
      return {
        background: bgColor || "#fef3f0",
        color: "#1a1a1a",
        border: "3px solid #000",
        boxShadow: "6px 6px 0 0 #000",
        borderRadius: 0,
      };
    default:
      return {
        background: bgColor,
        color: "#1a1a1a",
        border: borderFor(border === "dashed" ? "#888" : "#e0e0e0"),
        boxShadow: shadow,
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
