import { useState, useCallback } from "react";
import { cardShadows } from "./elements.js";

function Card({ theme, border, shadow, shadowColor, padding, fontSize, width, height, bgColor, children }) {
  const isGlass = theme === "glass";
  const cardShadow = shadowColor ? `0 4px 10px ${shadowColor}` : shadow;
  const style = {
    background: isGlass ? "rgba(255, 255, 255, 0.1)" : bgColor,
    color: isGlass ? "#e6edf3" : "#1a1a1a",
    backdropFilter: isGlass ? "blur(10px)" : undefined,
    border:
      border === "none"
        ? "none"
        : border === "dashed"
          ? "1px dashed #888"
          : "1px solid #e0e0e0",
    boxShadow: cardShadow,
    borderRadius: "8px",
    ...(padding && { padding }),
    ...(fontSize && { fontSize }),
    fontFamily: "system-ui, sans-serif",
    ...(width && { width }),
    ...(height && { minHeight: height }),
  };

  return <div style={style}>{children || "Card content"}</div>;
}

const defaultState = {
  theme: "solid",
  bgColor: "#fff",
  shadowColor: "",
  border: "solid",
  shadow: cardShadows.md,
  padding: "16px",
  fontSize: "14px",
  width: "",
  height: "",
  showCode: false,
};

const cardThemes = {
  solid: { bgColor: "#fff", color: "#1a1a1a", description: "Solid" },
  glass: { bgColor: "rgba(255, 255, 255, 0.1)", color: "#e6edf3", description: "Glass" },
};

const cardBorders = {
  solid: { description: "Solid" },
  dashed: { description: "Dashed" },
  none: { description: "None" },
};

export default function CardBuilder() {
  const [state, setState] = useState(defaultState);
  const [copied, setCopied] = useState(false);

  const updateProp = useCallback((key, value) => {
    setState((s) => ({ ...s, [key]: value }));
  }, []);

  const clearAll = () => setState(defaultState);
  const toggleCode = () => setState((s) => ({ ...s, showCode: !s.showCode }));

  const copyToClipboard = async (text) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      const ta = document.createElement("textarea");
      ta.value = text;
      ta.style.position = "fixed";
      ta.style.opacity = "0";
      document.body.appendChild(ta);
      ta.select();
      document.execCommand("copy");
      document.body.removeChild(ta);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  function generateJsx() {
    const s = state;
    const isGlass = s.theme === "glass";
    const bg = isGlass ? "rgba(255, 255, 255, 0.1)" : s.bgColor;
    const color = isGlass ? "#e6edf3" : "#1a1a1a";
    const border =
      s.border === "none"
        ? "none"
        : s.border === "dashed"
          ? "1px dashed #888"
          : "1px solid #e0e0e0";
    const shadow = s.shadowColor ? `0 4px 10px ${s.shadowColor}` : s.shadow;

    const parts = [
      `background: "${bg}",`,
      `color: "${color}",`,
      ...(isGlass ? ['backdropFilter: "blur(10px)",'] : []),
      `border: "${border}",`,
      `boxShadow: "${shadow}",`,
      `borderRadius: "8px",`,
    ];
    if (s.padding) parts.push(`padding: "${s.padding}",`);
    if (s.fontSize) parts.push(`fontSize: "${s.fontSize}",`);
    if (s.width) parts.push(`width: "${s.width}",`);
    if (s.height) parts.push(`minHeight: "${s.height}",`);
    parts.push(`fontFamily: "system-ui, sans-serif",`);

    const styleStr = parts.join("\n      ");

    return `import React from "react";

export default function Card({ children }) {
  return (
    <div
      style={{
      ${styleStr}
      }}
    >
      {children || "Card content"}
    </div>
  );
}`;
  }

  function generateCss() {
    const s = state;
    const isGlass = s.theme === "glass";
    const bg = isGlass ? "rgba(255, 255, 255, 0.1)" : s.bgColor;
    const color = isGlass ? "#e6edf3" : "#1a1a1a";
    const border =
      s.border === "none"
        ? "none"
        : s.border === "dashed"
          ? "1px dashed #888"
          : "1px solid #e0e0e0";
    const shadow = s.shadowColor ? `0 4px 10px ${s.shadowColor}` : s.shadow;

    let css = `.card {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  background: ${bg};
  color: ${color};
  border: ${border};
  box-shadow: ${shadow};
  border-radius: 8px;
  font-family: system-ui, sans-serif;
`;
    if (isGlass) css += `  backdrop-filter: blur(10px);\n`;
    if (s.padding) css += `  padding: ${s.padding};\n`;
    if (s.fontSize) css += `  font-size: ${s.fontSize};\n`;
    if (s.width) css += `  width: ${s.width};\n`;
    if (s.height) css += `  min-height: ${s.height};\n`;
    css += `}`;
    return css;
  }

  const jsxCode = generateJsx();
  const cssCode = generateCss();

  return (
    <div style={styles.shell}>
      {/* A: Card Preview */}
      <aside style={styles.previewCol}>
        <h2 style={styles.colTitle}>Card Preview</h2>
        <div style={styles.thumbArea}>
          <Card {...state}>Hello World</Card>
        </div>
      </aside>

      {/* B: Properties */}
      <section style={styles.propsCol}>
        <h2 style={styles.colTitle}>Properties</h2>

        <div style={styles.propsRow}>
          <label style={styles.label}>Theme</label>
          <div style={styles.options}>
            {Object.entries(cardThemes).map(([k, v]) => (
              <label key={k} style={styles.option}>
                <input
                  type="radio"
                  name="theme"
                  checked={state.theme === k}
                  onChange={() => {
                    updateProp("theme", k);
                    updateProp("bgColor", v.bgColor);
                  }}
                />
                <span style={{ marginLeft: 4 }}>{v.description}</span>
              </label>
            ))}
          </div>
        </div>

        <div style={styles.propsRow}>
          <label style={styles.label}>Background Color</label>
          <input
            type="text"
            value={state.bgColor || ""}
            onChange={(e) => updateProp("bgColor", e.target.value)}
            style={styles.input}
            placeholder="e.g. #fff or rgba(255,255,255,0.1)"
          />
        </div>

        <div style={styles.propsRow}>
          <label style={styles.label}>Shadow Color</label>
          <input
            type="text"
            value={state.shadowColor || ""}
            onChange={(e) => updateProp("shadowColor", e.target.value)}
            style={styles.input}
            placeholder="e.g. rgba(0,0,0,0.1)"
          />
        </div>

        <div style={styles.propsRow}>
          <label style={styles.label}>Width</label>
          <input
            type="text"
            value={state.width || ""}
            onChange={(e) => updateProp("width", e.target.value)}
            style={styles.input}
            placeholder="e.g. 200px or 50%"
          />
        </div>

        <div style={styles.propsRow}>
          <label style={styles.label}>Height</label>
          <input
            type="text"
            value={state.height || ""}
            onChange={(e) => updateProp("height", e.target.value)}
            style={styles.input}
            placeholder="e.g. 100px or auto"
          />
        </div>

        <div style={styles.propsRow}>
          <label style={styles.label}>Border</label>
          <div style={styles.options}>
            {Object.entries(cardBorders).map(([k, v]) => (
              <label key={k} style={styles.option}>
                <input
                  type="radio"
                  name="border"
                  checked={state.border === k}
                  onChange={() => updateProp("border", k)}
                />
                <span style={{ marginLeft: 4 }}>{v.description}</span>
              </label>
            ))}
          </div>
        </div>

        <div style={styles.propsRow}>
          <label style={styles.label}>Shadow</label>
          <div style={styles.options}>
            {Object.entries(cardShadows).map(([k, v]) => (
              <label key={k} style={styles.option}>
                <input
                  type="radio"
                  name="shadow"
                  checked={state.shadow === v}
                  onChange={() => updateProp("shadow", v)}
                />
                <span style={{ marginLeft: 4 }}>{k}</span>
              </label>
            ))}
          </div>
        </div>

        <div style={styles.propsRow}>
          <label style={styles.label}>Padding</label>
          <input
            type="text"
            value={state.padding || ""}
            onChange={(e) => updateProp("padding", e.target.value)}
            style={styles.input}
            placeholder="e.g. 16px"
          />
        </div>

        <div style={styles.propsRow}>
          <label style={styles.label}>Font Size</label>
          <input
            type="text"
            value={state.fontSize || ""}
            onChange={(e) => updateProp("fontSize", e.target.value)}
            style={styles.input}
            placeholder="e.g. 14px"
          />
        </div>

        <button onClick={toggleCode} style={styles.purpleBtn}>
          {state.showCode ? "hide code" : "generate code"}
        </button>
      </section>

      {/* C: Preview + Code */}
      <section style={styles.rightCol}>
        <div style={styles.bigPreview}>
          <button onClick={clearAll} style={styles.resetBtn}>
            Reset
          </button>
          <Card {...state}>Hello World</Card>
        </div>

        <button onClick={toggleCode} style={styles.generateBtn}>
          Generate Code
        </button>

        {state.showCode && (
          <>
            <div style={styles.codeBlock}>
              <div style={styles.codeHeader}>
                <span>jsx code file</span>
                <button onClick={() => copyToClipboard(jsxCode)} style={styles.copyBtn}>
                  {copied ? "copied ✓" : "Copy"}
                </button>
              </div>
              <pre style={styles.codePre}>{jsxCode}</pre>
            </div>

            <div style={styles.codeBlock}>
              <div style={styles.codeHeader}>
                <span>css code file</span>
                <button onClick={() => copyToClipboard(cssCode)} style={styles.copyBtn}>
                  {copied ? "copied ✓" : "Copy"}
                </button>
              </div>
              <pre style={styles.codePre}>{cssCode}</pre>
            </div>
          </>
        )}
      </section>
    </div>
  );
}

const styles = {
  shell: {
    display: "flex",
    height: "100%",
    width: "100%",
    fontFamily: "system-ui, sans-serif",
    alignItems: "stretch",
    minHeight: 0,
  },
  previewCol: {
    width: 200,
    flexShrink: 0,
    borderRight: "1px solid #ddd",
    padding: 16,
    boxSizing: "border-box",
    overflowY: "auto",
    backgroundColor: "#f6f8fa",
    display: "flex",
    flexDirection: "column",
    gap: 16,
  },
  colTitle: {
    fontSize: 15,
    fontWeight: 600,
    margin: 0,
    textAlign: "center",
  },
  thumbArea: {
    width: "100%",
    display: "flex",
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "#fff",
    border: "1px solid #eee",
    borderRadius: 8,
    padding: 12,
    minHeight: 90,
  },
  propsCol: {
    width: 300,
    flexShrink: 0,
    borderRight: "1px solid #ddd",
    padding: 16,
    boxSizing: "border-box",
    overflowY: "auto",
    display: "flex",
    flexDirection: "column",
    gap: 16,
  },
  propsRow: {
    display: "flex",
    flexDirection: "column",
    gap: 4,
  },
  label: {
    fontSize: 13,
    fontWeight: 500,
  },
  options: {
    display: "flex",
    gap: 8,
    flexWrap: "wrap",
  },
  option: {
    display: "flex",
    alignItems: "center",
    gap: 4,
    padding: "4px 8px",
    borderRadius: 4,
    backgroundColor: "#fff",
    cursor: "pointer",
  },
  input: {
    width: "100%",
    padding: "8px 12px",
    borderRadius: 6,
    border: "1px solid #ccc",
    fontSize: 14,
    fontFamily: "inherit",
    boxSizing: "border-box",
  },
  purpleBtn: {
    background: "#6366f1",
    color: "#fff",
    border: "none",
    borderRadius: 6,
    padding: "10px 16px",
    fontSize: 14,
    cursor: "pointer",
    fontFamily: "inherit",
  },
  rightCol: {
    flex: 1,
    padding: 16,
    boxSizing: "border-box",
    overflowY: "auto",
    display: "flex",
    flexDirection: "column",
    gap: 12,
    minHeight: 0,
  },
  bigPreview: {
    position: "relative",
    minHeight: 260,
    borderRadius: 8,
    border: "1px solid #ddd",
    background: "repeating-conic-gradient(#f0f0f0 0% 25%, #fff 0% 50%) 0 / 24px 24px",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    overflow: "hidden",
  },
  resetBtn: {
    position: "absolute",
    top: 12,
    right: 12,
    background: "#fff",
    border: "1px solid #ccc",
    borderRadius: 6,
    padding: "6px 12px",
    cursor: "pointer",
    fontSize: 13,
    fontFamily: "inherit",
  },
  generateBtn: {
    background: "#6366f1",
    color: "#fff",
    border: "none",
    borderRadius: 6,
    padding: "10px 16px",
    fontSize: 14,
    cursor: "pointer",
    fontFamily: "inherit",
    alignSelf: "flex-start",
  },
  codeBlock: {
    border: "1px solid #ddd",
    borderRadius: 8,
    overflow: "hidden",
  },
  codeHeader: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    gap: 8,
    padding: "8px 12px",
    background: "#161b22",
    color: "#c9d1d9",
    fontSize: 13,
    borderBottom: "1px solid #30363d",
  },
  copyBtn: {
    background: "#238636",
    color: "#fff",
    border: "none",
    borderRadius: 6,
    padding: "4px 10px",
    fontSize: 12,
    cursor: "pointer",
    flexShrink: 0,
  },
  codePre: {
    margin: 0,
    padding: 14,
    maxHeight: 220,
    overflow: "auto",
    backgroundColor: "#0d1117",
    color: "#e6edf3",
    fontSize: 13,
    lineHeight: 1.5,
  },
};
