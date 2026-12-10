import { useState, useCallback } from "react";
import { cardShadows } from "./elements.js";

function Card({ theme, border, shadow, padding, fontSize, width, height, bgColor, shadowColor, children }) {
  const style = {
    background: theme === "glass" ? "rgba(255, 255, 255, 0.1)" : bgColor,
    color: theme === "glass" ? "#e6edf3" : "#1a1a1a",
    backdropFilter: theme === "glass" ? "blur(10px)" : undefined,
    border:
      border === "none"
        ? "none"
        : border === "dashed"
        ? "1px dashed #888"
        : "1px solid #e0e0e0",
    boxShadow: shadow,
    boxShadowColor: shadowColor,
    borderRadius: "8px",
    ...(padding && { padding }),
    fontFamily: "system-ui, sans-serif",
    ...(width && { width }),
    ...(height && { minHeight: height }),
  };

  return (
    <div style={style}>
      {children || "Card content"}
    </div>
  );
}

const defaultState = {
  theme: "solid",
  bgColor: "#fff",
  shadowColor: "rgba(0,0,0,0.1)",
  border: "solid",
  shadow: "0 4px 6px rgba(0,0,0,0.1)",
  padding: "16px",
  fontSize: "14px",
  width: "",
  height: "",
  showCode: false,
};

const cardThemes = {
  solid: { bgColor: "#fff", color: "#1a1a1a", description: "Solid background" },
  glass: { bgColor: "rgba(255, 255, 255, 0.1)", color: "#e6edf3", description: "Glassmorphism" },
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

  const toggleCode = () => {
    setState((s) => ({ ...s, showCode: !s.showCode }));
  };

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
    const paddingVal = state.padding ? `padding: ${state.padding};` : "";
    const widthVal = state.width ? `width: ${state.width};` : "";
    const heightVal = state.height ? `minHeight: ${state.height};` : "";

    const shadowColorVal = state.shadowColor || "rgba(0,0,0,0.1)";

    const styleLines = [
      `      background: ${state.bgColor},`,
      `      color: ${state.color || "#1a1a1a"},`,
      `      backdropFilter: ${state.bgColor.includes("rgba") ? '"blur(10px)"' : "undefined"},`,
      `      border: ${state.border === "none" ? "none" : state.border === "dashed" ? '"1px dashed #888"' : '"1px solid #e0e0e0"'},`,
      `      boxShadow: "0 4px 6px ${shadowColorVal}",`,
      `      borderRadius: "8px",`,
      `      ...(${paddingVal ? `${paddingVal}` : ""})`,
      `      ...(${widthVal ? `${widthVal}` : ""})`,
      `      ...(${heightVal ? `${heightVal}` : ""})`,
      `      fontFamily: "system-ui, sans-serif",`,
    ];

    const styleStr = styleLines.filter(Boolean).join(",\n");

    return `import React from "react";

export default function Card({ children }) {
  return (
    <div style={{
${styleStr}
    }}>
      {children || "Card content"}
    </div>
  );
}`;
  }

  function generateCss() {
    const shadowColor = state.shadowColor || "rgba(0,0,0,0.1)";
    return `.card {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  background: ${state.bgColor};
  color: #1a1a1a;
  border-radius: 8px;
  box-shadow: 0 4px 6px ${shadowColor};
  font-family: system-ui, sans-serif;
  padding: ${state.padding || "16px"};
  width: ${state.width || "auto"};
  min-height: ${state.height || "auto"};
}`;
  }

  const jsxCode = generateJsx();
  const cssCode = generateCss();

  return (
    <div style={styles.shell}>
      {/* Left Sidebar: Preview only */}
      <aside style={styles.sidebar}>
        <h2 style={styles.sidebarTitle}>Card Preview</h2>
        <div style={styles.previewCard}>
          <Card {...state}>Hello World</Card>
        </div>
      </aside>

      {/* Right Main: Props + Code (hidden by default) */}
      <div style={styles.main}>
        {/* Properties Panel */}
        <section style={styles.propsPanel}>
          <div style={styles.propsHeader}>
            <h3 style={styles.propsTitle}>Properties</h3>
            <button onClick={clearAll} style={styles.resetBtn}>
              Reset
            </button>
          </div>

          <div style={styles.propsSection}>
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

          <div style={styles.propsSection}>
            <label style={styles.label}>Background Color</label>
            <input
              type="text"
              value={state.bgColor || ""}
              onChange={(e) => updateProp("bgColor", e.target.value)}
              style={styles.input}
              placeholder="e.g. #fff or rgba(255,255,255,0.1)"
            />
          </div>

          <div style={styles.propsSection}>
            <label style={styles.label}>Shadow Color</label>
            <input
              type="text"
              value={state.shadowColor || ""}
              onChange={(e) => updateProp("shadowColor", e.target.value)}
              style={styles.input}
              placeholder="e.g. rgba(0,0,0,0.1)"
            />
          </div>

          <div style={styles.propsSection}>
            <label style={styles.label}>Width</label>
            <input
              type="text"
              value={state.width || ""}
              onChange={(e) => updateProp("width", e.target.value)}
              style={styles.input}
              placeholder="e.g. 200px or 50%"
            />
          </div>

          <div style={styles.propsSection}>
            <label style={styles.label}>Height</label>
            <input
              type="text"
              value={state.height || ""}
              onChange={(e) => updateProp("height", e.target.value)}
              style={styles.input}
              placeholder="e.g. 100px or auto"
            />
          </div>

          <div style={styles.propsSection}>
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

          <div style={styles.propsSection}>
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

          <div style={styles.propsSection}>
            <label style={styles.label}>Padding</label>
            <input
              type="text"
              value={state.padding || ""}
              onChange={(e) => updateProp("padding", e.target.value)}
              style={styles.input}
              placeholder="e.g. 16px"
            />
          </div>

          <div style={styles.propsSection}>
            <label style={styles.label}>Font Size</label>
            <input
              type="text"
              value={state.fontSize || ""}
              onChange={(e) => updateProp("fontSize", e.target.value)}
              style={styles.input}
              placeholder="e.g. 14px"
            />
          </div>

          <button onClick={toggleCode} style={styles.generateBtn}>
            {state.showCode ? "hide code" : "generate code"}
          </button>
        </section>

        {/* Code Export - hidden by default, only shown when button pressed */}
        {state.showCode && (
          <section style={styles.codeSection}>
            <div style={styles.codeHeader}>
              <code style={styles.codeFile}>CardBuilder.jsx</code>
              <button
                onClick={() => copyToClipboard(jsxCode)}
                style={styles.copyBtn}
              >
                {copied ? "copied ✓" : "copy"}
              </button>
            </div>
            <pre style={styles.codePre}>
              <code>{jsxCode}</code>
            </pre>

            <div style={styles.divider} />

            <div style={styles.codeHeader}>
              <code style={styles.codeFile}>CardBuilder.css</code>
              <button
                onClick={() => copyToClipboard(cssCode)}
                style={styles.copyBtn}
              >
                {copied ? "copied ✓" : "copy"}
              </button>
            </div>
            <pre style={styles.codePre}>
              <code>{cssCode}</code>
            </pre>
          </section>
        )}
      </div>
    </div>
  );
}

const styles = {
  shell: {
    display: "flex",
    height: "100%",
    width: "100%",
    fontFamily: "system-ui, sans-serif",
    minHeight: 0,
  },
  sidebar: {
    width: 220,
    flexShrink: 0,
    borderRight: "1px solid #ddd",
    padding: 16,
    boxSizing: "border-box",
    overflowY: "auto",
    backgroundColor: "#f6f8fa",
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    gap: 16,
  },
  sidebarTitle: {
    fontSize: 16,
    fontWeight: 600,
    margin: 0,
    textAlign: "center",
  },
  previewCard: {
    width: "100%",
    display: "flex",
    justifyContent: "center",
  },
  main: {
    flex: 1,
    display: "flex",
    flexDirection: "column",
    overflow: "hidden",
  },
  propsPanel: { padding: 16 },
  propsHeader: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 16,
  },
  propsTitle: { margin: 0, fontSize: 16, fontWeight: 600 },
  resetBtn: {
    background: "#f6f8fa",
    border: "1px solid #ccc",
    borderRadius: 6,
    padding: "6px 12px",
    cursor: "pointer",
    fontSize: 14,
  },
  propsSection: { marginBottom: 16 },
  label: { display: "block", marginBottom: 4, fontWeight: 500, fontSize: 13 },
  options: { display: "flex", gap: 8, flexWrap: "wrap" },
  option: {
    display: "flex",
    alignItems: "center",
    gap: 4,
    padding: "4px 8px",
    borderRadius: 4,
    backgroundColor: "#fff",
    cursor: "pointer",
  },
  generateBtn: {
    background: "#6366f1",
    color: "#fff",
    border: "none",
    borderRadius: 6,
    padding: "8px 16px",
    fontSize: 14,
    cursor: "pointer",
    fontFamily: "inherit",
    marginTop: 8,
  },
  input: {
    width: "100%",
    padding: "8px 12px",
    borderRadius: 6,
    border: "1px solid #ccc",
    fontSize: 14,
    fontFamily: "inherit",
  },
  codeSection: { padding: 16, borderTop: "1px solid #ddd", overflow: "auto" },
  codeHeader: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 8,
  },
  codeFile: { color: "#8b949e", fontSize: 12, fontFamily: "monospace" },
  copyBtn: {
    background: "#238636",
    color: "#fff",
    border: "none",
    borderRadius: 6,
    padding: "4px 10px",
    fontSize: 12,
    cursor: "pointer",
  },
  codePre: {
    margin: 0,
    padding: 14,
    maxHeight: 240,
    overflowY: "auto",
    backgroundColor: "#0d1117",
    borderRadius: 8,
    border: "1px solid #30363d",
    color: "#e6edf3",
    fontSize: 13,
    lineHeight: 1.5,
  },
  divider: { height: 1, backgroundColor: "#30363d", margin: "8px 0" },
};