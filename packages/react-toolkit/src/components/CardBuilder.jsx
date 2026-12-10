import { useState, useCallback, Fragment } from "react";

const cardShadows = {
  sm: "0 1px 2px rgba(0,0,0,0.05)",
  md: "0 4px 6px rgba(0,0,0,0.1)",
  lg: "0 10px 15px rgba(0,0,0,0.1)",
  xl: "0 20px 25px rgba(0,0,0,0.15)",
};

const cardThemes = {
  solid: { description: "Solid" },
  glass: { description: "Glass" },
};

const cardBorders = {
  solid: { description: "Solid" },
  dashed: { description: "Dashed" },
  none: { description: "None" },
};

const CARD_CLASS = "my-card";

// registry of content elements addable into the card
const contentElements = {
  title: {
    label: "Title",
    fields: [
      { k: "text", d: "Title" },
      { k: "size", d: "1.4rem" },
    ],
  },
  subtitle: {
    label: "Subtitle",
    fields: [
      { k: "text", d: "Subtitle" },
      { k: "size", d: "0.9rem" },
    ],
  },
  body: { label: "Body", fields: [{ k: "text", d: "Body text here." }] },
  button: {
    label: "Button",
    fields: [
      { k: "label", d: "Click me" },
      { k: "color", d: "#6366f1", type: "color" },
    ],
  },
  image: {
    label: "Image",
    fields: [
      { k: "src", d: "https://picsum.photos/100" },
      { k: "size", d: "64px" },
      { k: "shape", d: "square", options: ["square", "circle"] },
    ],
  },
  icon: {
    label: "Icon",
    fields: [
      { k: "name", d: "★" },
      { k: "color", d: "#6366f1", type: "color" },
    ],
  },
  badge: {
    label: "Badge",
    fields: [
      { k: "text", d: "New" },
      { k: "color", d: "#238636", type: "color" },
    ],
  },
  divider: { label: "Divider", fields: [] },
  list: { label: "List", fields: [{ k: "items", d: "first, second, third" }] },
  link: {
    label: "Link",
    fields: [
      { k: "text", d: "Learn more" },
      { k: "href", d: "https://example.com" },
    ],
  },
  stat: {
    label: "Stat",
    fields: [
      { k: "value", d: "42" },
      { k: "label", d: "Users" },
    ],
  },
  rating: {
    label: "Rating",
    fields: [
      { k: "value", d: "4" },
      { k: "max", d: "5" },
    ],
  },
  progress: {
    label: "Progress",
    fields: [
      { k: "value", d: "60" },
      { k: "color", d: "#6366f1", type: "color" },
    ],
  },
  footer: { label: "Footer", fields: [{ k: "text", d: "Powered by toolkit" }] },
  toggle: {
    label: "Toggle",
    fields: [
      { k: "label", d: "Enabled" },
      { k: "on", d: "true", options: ["true", "false"] },
    ],
  },
};

function defaultsFor(type) {
  const o = {};
  contentElements[type].fields.forEach((f) => (o[f.k] = f.d));
  return o;
}

function uid() {
  return Math.random().toString(36).slice(2, 8);
}

export function Card({
  theme,
  border,
  shadow,
  padding,
  fontSize,
  width,
  height,
  bgColor,
  children,
}) {
  const isGlass = theme === "glass";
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
    boxShadow: shadow,
    borderRadius: "8px",
    ...(padding && { padding }),
    ...(fontSize && { fontSize }),
    fontFamily: "system-ui, sans-serif",
    ...(width && { width }),
    ...(height && { minHeight: height }),
  };

  return <div style={style}>{children || "Card content"}</div>;
}

// live renderer for each element type
function renderElement(type, p) {
  switch (type) {
    case "title":
      return <h3 style={{ fontSize: p.size, margin: 0 }}>{p.text}</h3>;
    case "subtitle":
      return (
        <p style={{ fontSize: p.size, opacity: 0.7, margin: "4px 0" }}>
          {p.text}
        </p>
      );
    case "body":
      return <p style={{ margin: "8px 0" }}>{p.text}</p>;
    case "button":
      return (
        <button
          style={{
            background: p.color,
            color: "#fff",
            border: "none",
            borderRadius: 6,
            padding: "8px 14px",
            cursor: "pointer",
          }}
        >
          {p.label}
        </button>
      );
    case "image":
      return (
        <img
          src={p.src}
          alt=""
          style={{
            width: p.size,
            height: p.size,
            objectFit: "cover",
            borderRadius: p.shape === "circle" ? "50%" : 8,
          }}
        />
      );
    case "icon":
      return (
        <span style={{ color: p.color, fontSize: "1.4rem" }}>{p.name}</span>
      );
    case "badge":
      return (
        <span
          style={{
            background: p.color,
            color: "#fff",
            borderRadius: 999,
            padding: "2px 8px",
            fontSize: 12,
          }}
        >
          {p.text}
        </span>
      );
    case "divider":
      return (
        <hr
          style={{
            border: "none",
            borderTop: "1px solid rgba(128,128,128,0.4)",
            margin: "8px 0",
          }}
        />
      );
    case "list":
      return (
        <ul style={{ margin: "8px 0", paddingLeft: 20 }}>
          {p.items.split(",").map((s, i) => (
            <li key={i}>{s.trim()}</li>
          ))}
        </ul>
      );
    case "link":
      return (
        <a href={p.href} style={{ color: "#6366f1" }}>
          {p.text}
        </a>
      );
    case "stat":
      return (
        <div style={{ textAlign: "center" }}>
          <div style={{ fontSize: "1.8rem", fontWeight: 700 }}>{p.value}</div>
          <div style={{ fontSize: 12, opacity: 0.7 }}>{p.label}</div>
        </div>
      );
    case "rating":
      return (
        <div style={{ color: "#f5a623" }}>
          {"★".repeat(+p.value || 0)}
          {"☆".repeat(Math.max(0, (+p.max || 0) - (+p.value || 0)))}
        </div>
      );
    case "progress":
      return (
        <div
          style={{
            width: "100%",
            height: 8,
            background: "rgba(0,0,0,0.1)",
            borderRadius: 999,
          }}
        >
          <div
            style={{
              width: `${p.value}%`,
              height: "100%",
              background: p.color,
              borderRadius: 999,
            }}
          />
        </div>
      );
    case "footer":
      return (
        <p style={{ fontSize: 12, opacity: 0.6, margin: "8px 0" }}>{p.text}</p>
      );
    case "toggle":
      return (
        <label
          style={{
            display: "flex",
            alignItems: "center",
            gap: 6,
            cursor: "pointer",
          }}
        >
          <input type="checkbox" checked={p.on === "true"} readOnly />
          {p.label}
        </label>
      );
    default:
      return null;
  }
}

const defaultState = {
  theme: "solid",
  bgColor: "#ffffff",
  border: "solid",
  shadow: cardShadows.md,
  padding: "16px",
  fontSize: "14px",
  width: "",
  height: "",
  elements: [],
  showCode: false,
};

export default function CardBuilder() {
  const [state, setState] = useState(defaultState);
  const [selType, setSelType] = useState(Object.keys(contentElements)[0]);
  const [copied, setCopied] = useState(false);

  const updateProp = useCallback((key, value) => {
    setState((s) => ({ ...s, [key]: value }));
  }, []);

  const addElement = () => {
    setState((s) => ({
      ...s,
      elements: [
        ...s.elements,
        { id: uid(), type: selType, props: defaultsFor(selType) },
      ],
    }));
  };

  const removeElement = (id) => {
    setState((s) => ({
      ...s,
      elements: s.elements.filter((el) => el.id !== id),
    }));
  };

  const updateElProp = (id, key, value) => {
    setState((s) => ({
      ...s,
      elements: s.elements.map((el) =>
        el.id === id ? { ...el, props: { ...el.props, [key]: value } } : el
      ),
    }));
  };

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

  function elJsx(type, p) {
    switch (type) {
      case "title":
        return `<h3 style={{ fontSize: "${p.size}" }}>{${JSON.stringify(p.text)}}</h3>`;
      case "subtitle":
        return `<p style={{ fontSize: "${p.size}", opacity: 0.7, margin: "4px 0" }}>{${JSON.stringify(p.text)}}</p>`;
      case "body":
        return `<p style={{ margin: "8px 0" }}>{${JSON.stringify(p.text)}}</p>`;
      case "button":
        return `<button style={{ background: "${p.color}", color: "#fff", border: "none", borderRadius: 6, padding: "8px 14px" }}>{${JSON.stringify(
          p.label
        )}}</button>`;
      case "image":
        return `<img src="${p.src}" alt="" style={{ width: "${p.size}", height: "${p.size}", objectFit: "cover", borderRadius: ${
          p.shape === "circle" ? '"50%"' : 8
        } }} />`;
      case "icon":
        return `<span style={{ color: "${p.color}", fontSize: "1.4rem" }}>{${JSON.stringify(p.name)}}</span>`;
      case "badge":
        return `<span style={{ background: "${p.color}", color: "#fff", borderRadius: 999, padding: "2px 8px", fontSize: 12 }}>{${JSON.stringify(
          p.text
        )}}</span>`;
      case "divider":
        return `<hr style={{ border: "none", borderTop: "1px solid rgba(128,128,128,0.4)", margin: "8px 0" }} />`;
      case "list":
        return `<ul>\n${p.items
          .split(",")
          .map((s) => `<li>${s.trim()}</li>`)
          .join("\n")}\n      </ul>`;
      case "link":
        return `<a href="${p.href}">${p.text}</a>`;
      case "stat":
        return `<div><div style={{ fontSize: "1.8rem", fontWeight: 700 }}>{${JSON.stringify(
          p.value
        )}}</div><div style={{ fontSize: 12, opacity: 0.7 }}>{${JSON.stringify(p.label)}}</div></div>`;
      case "rating":
        return `<div style={{ color: "#f5a623" }}>{${JSON.stringify("★".repeat(+p.value || 0))}}</div>`;
      case "progress":
        return `<div style={{ width: "100%", height: 8, background: "rgba(0,0,0,0.1)", borderRadius: 999 }}><div style={{ width: "${p.value}%", height: "100%", background: "${p.color}", borderRadius: 999 }} /></div>`;
      case "footer":
        return `<p style={{ fontSize: 12, opacity: 0.6, margin: "8px 0" }}>{${JSON.stringify(p.text)}}</p>`;
      case "toggle":
        return `<label style={{ display: "flex", alignItems: "center", gap: 6 }}><input type="checkbox" ${
          p.on === "true" ? "checked" : ""
        } />{${JSON.stringify(p.label)}}</label>`;
      default:
        return null;
    }
  }

  function generateJsx() {
    const inner = state.elements
      .map((el) => elJsx(el.type, el.props))
      .filter(Boolean);
    const body = inner.length
      ? inner.map((l) => "      " + l).join("\n")
      : '      {children || "Hello World"}';
    return `export default function Card({ children }) {
  return (
    <div className="${CARD_CLASS}">
${body}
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

    let css = `.${CARD_CLASS} {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  background: ${bg};
  color: ${color};
  border: ${border};
  box-shadow: ${s.shadow};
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

  const cardChildren = state.elements.length
    ? state.elements.map((el) => (
        <Fragment key={el.id}>{renderElement(el.type, el.props)}</Fragment>
      ))
    : "Hello World";

  return (
    <div style={styles.shell}>
      {/* Properties */}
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
                  onChange={() => updateProp("theme", k)}
                />
                <span style={{ marginLeft: 4 }}>{v.description}</span>
              </label>
            ))}
          </div>
        </div>

        <div style={styles.propsRow}>
          <label style={styles.label}>Background Color</label>
          <input
            type="color"
            value={state.bgColor}
            onChange={(e) => updateProp("bgColor", e.target.value)}
            style={styles.colorSwatch}
          />
        </div>

        <div style={styles.propsRow}>
          <label style={styles.label}>Add Element</label>
          <div style={styles.addRow}>
            <select
              value={selType}
              onChange={(e) => setSelType(e.target.value)}
              style={styles.input}
            >
              {Object.entries(contentElements).map(([k, v]) => (
                <option key={k} value={k}>
                  {v.label}
                </option>
              ))}
            </select>
            <button onClick={addElement} style={styles.plusBtn}>
              +
            </button>
          </div>
        </div>

        {state.elements.map((el, i) => (
          <div key={el.id} style={styles.elBlock}>
            <div style={styles.elHead}>
              <span>
                {contentElements[el.type].label} #{i + 1}
              </span>
              <button
                onClick={() => removeElement(el.id)}
                style={styles.elRemove}
              >
                ×
              </button>
            </div>
            {contentElements[el.type].fields.map((f) => (
              <div key={f.k} style={styles.propsRow}>
                <label style={styles.label}>{f.k}</label>
                {f.type === "color" ? (
                  <input
                    type="color"
                    value={el.props[f.k]}
                    onChange={(e) => updateElProp(el.id, f.k, e.target.value)}
                    style={styles.colorSwatch}
                  />
                ) : f.options ? (
                  <select
                    value={el.props[f.k]}
                    onChange={(e) => updateElProp(el.id, f.k, e.target.value)}
                    style={styles.input}
                  >
                    {f.options.map((o) => (
                      <option key={o} value={o}>
                        {o}
                      </option>
                    ))}
                  </select>
                ) : (
                  <input
                    type="text"
                    value={el.props[f.k]}
                    onChange={(e) => updateElProp(el.id, f.k, e.target.value)}
                    style={styles.input}
                  />
                )}
              </div>
            ))}
          </div>
        ))}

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
      </section>

      {/* Preview + Code */}
      <section style={styles.rightCol}>
        <div style={styles.bigPreview}>
          <button onClick={clearAll} style={styles.resetBtn}>
            Reset
          </button>
          <Card {...state}>{cardChildren}</Card>
        </div>

        <button onClick={toggleCode} style={styles.generateBtn}>
          Generate Code
        </button>

        {state.showCode && (
          <>
            <div style={styles.codeBlock}>
              <div style={styles.codeHeader}>
                <span>jsx code file</span>
                <button
                  onClick={() => copyToClipboard(jsxCode)}
                  style={styles.copyBtn}
                >
                  {copied ? "copied ✓" : "Copy"}
                </button>
              </div>
              <pre style={styles.codePre}>{jsxCode}</pre>
            </div>

            <div style={styles.codeBlock}>
              <div style={styles.codeHeader}>
                <span>css code file</span>
                <button
                  onClick={() => copyToClipboard(cssCode)}
                  style={styles.copyBtn}
                >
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
  colTitle: {
    fontSize: 15,
    fontWeight: 600,
    margin: 0,
    textAlign: "center",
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
  colorSwatch: {
    width: "100%",
    height: 34,
    padding: 2,
    border: "1px solid #ccc",
    borderRadius: 6,
    cursor: "pointer",
    backgroundColor: "#fff",
    boxSizing: "border-box",
  },
  addRow: {
    display: "flex",
    gap: 8,
    alignItems: "center",
  },
  plusBtn: {
    width: 40,
    flexShrink: 0,
    background: "#6366f1",
    color: "#fff",
    border: "none",
    borderRadius: 6,
    fontSize: 18,
    cursor: "pointer",
    fontFamily: "inherit",
  },
  elBlock: {
    border: "1px solid #ddd",
    borderRadius: 8,
    padding: 12,
    display: "flex",
    flexDirection: "column",
    gap: 10,
    backgroundColor: "#fafbfc",
  },
  elHead: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    fontWeight: 600,
    fontSize: 13,
  },
  elRemove: {
    background: "transparent",
    border: "none",
    color: "#d1242f",
    fontSize: 16,
    cursor: "pointer",
    lineHeight: 1,
  },
  rightCol: {
    flex: 1,
    minWidth: 320,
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
    background:
      "repeating-conic-gradient(#f0f0f0 0% 25%, #fff 0% 50%) 0 / 24px 24px",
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
    maxHeight: 240,
    overflow: "auto",
    backgroundColor: "#0d1117",
    color: "#e6edf3",
    fontSize: 13,
    lineHeight: 1.5,
  },
};
