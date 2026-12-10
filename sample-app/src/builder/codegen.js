export function generateCardJsx(state) {
  const { theme, border, shadow, padding, fontSize } = state;

  const themeClass = `theme-${theme}`;
  const borderClass = `border-${border}`;
  const shadowClass = `shadow-${shadow}`;

  const paddingVal = padding ? `padding: ${padding};` : "";
  const fontSizeVal = fontSize ? `fontSize: ${fontSize};` : "";

  const styleObj = {
    background: theme === "glass" ? "rgba(255, 255, 255, 0.1)" : "#fff",
    color: theme === "glass" ? "#e6edf3" : "#1a1a1a",
    backdropFilter: theme === "glass" ? "blur(10px)" : undefined,
    border: border === "none" ? "none" : border === "dashed" ? "1px dashed #888" : "1px solid #e0e0e0",
    boxShadow: shadow,
    borderRadius: "8px",
    ...(paddingVal && { padding }),
    fontFamily: "system-ui, sans-serif",
  };

  const styleStr = Object.entries(styleObj)
    .filter(([, v]) => v !== undefined)
    .map(([k, v]) => `    ${k}: "${v}",`)
    .join("\n");

  return `import React from "react";

export default function Card() {
  return (
    <div style={{
${styleStr}
    }}>
      {children || "Card content"}
    </div>
  );
}`;
}

export function generateCardCss() {
  return `.card-builder-card {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  min-height: 100px;
  min-width: 200px;
}

.card-builder-card > * {
  margin: 0;
}
`;
}