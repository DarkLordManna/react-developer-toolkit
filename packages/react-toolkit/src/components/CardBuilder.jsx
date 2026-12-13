import { useState, useRef, useEffect, useCallback } from "react";
import {
  cardShadows,
  cardThemes,
  cardBorders,
  themeStyle,
  themeDecls,
} from "./cardThemes.js";
import {
  contentElements,
  defaultsFor,
  uid,
  assignClasses,
  clamp,
  boxesOverlap,
  findFreeSpot,
  posCss,
  computeResize,
  snapTo,
  elCss,
  renderElement,
} from "./cardElements.jsx";
import Card from "./Card.jsx";
import {
  saveCard,
  loadCard,
  listCards,
  deleteCard,
} from "../utils/cardSaver.js";

export { snapTo };
export { Card };

const defaultState = {
  name: "navCard",
  theme: "solid",
  bgColor: "#ffffff",
  glassTint: "#6366f1",
  border: "solid",
  shadow: cardShadows.md,
  padding: "16px",
  fontSize: "14px",
  width: "",
  height: "",
  elements: [],
  showCode: false,
  pinType: false,
};

export default function CardBuilder() {
  const [state, setState] = useState(defaultState);
  const [selType, setSelType] = useState(Object.keys(contentElements)[0]);
  const [copied, setCopied] = useState(false);
  const [pinType, setPinType] = useState(false);
  const [selectedId, setSelectedId] = useState(null);
  const [savedList, setSavedList] = useState(() => listCards());

  // drag / resize state
  const [drag, setDrag] = useState(null); // { id, mode, startX, startY, origPos }
  const previewRef = useRef(null);

  const updateProp = useCallback((key, value) => {
    setState((s) => ({ ...s, [key]: value }));
  }, []);

  const addElement = () => {
    const id = uid();
    setState((s) => {
      const pos = findFreeSpot(selType, s.elements);
      return {
        ...s,
        elements: [
          ...s.elements,
          { id, type: selType, props: defaultsFor(selType), pos },
        ],
      };
    });
    setSelectedId(id);
    if (!pinType) setSelType(Object.keys(contentElements)[0]);
  };

  const removeElement = (id) => {
    setState((s) => ({
      ...s,
      elements: s.elements.filter((el) => el.id !== id),
    }));
    setSelectedId((cur) => (cur === id ? null : cur));
  };

  const updateElProp = (id, key, value) => {
    setState((s) => ({
      ...s,
      elements: s.elements.map((el) =>
        el.id === id ? { ...el, props: { ...el.props, [key]: value } } : el
      ),
    }));
  };

  const clearAll = () => {
    setState(defaultState);
    setSelType(Object.keys(contentElements)[0]);
    setPinType(false);
    setSelectedId(null);
  };

  const toggleCode = () => setState((s) => ({ ...s, showCode: !s.showCode }));

  const handleSave = () => {
    saveCard(state);
    setSavedList(listCards());
    setSelectedId(null);
  };

  const handleLoad = (name) => {
    const loaded = loadCard(name);
    if (!loaded) return;
    // keep the ids the loader assigned; clear selection state
    setState({ ...defaultState, ...loaded, showCode: false });
    setSelType(Object.keys(contentElements)[0]);
    setPinType(false);
    setSelectedId(null);
  };

  const handleDeleteCard = (name) => {
    deleteCard(name);
    setSavedList(listCards());
  };

  // ── drag / resize handlers ─────────────────────────────────────────
  const onElementMouseDown = (e, el) => {
    if (e.button !== 0) return;
    e.stopPropagation();
    const cardEl = previewRef.current;
    if (!cardEl) return;
    setSelectedId(el.id);
    setDrag({
      id: el.id,
      mode: "move",
      startX: e.clientX,
      startY: e.clientY,
      origPos: { ...el.pos },
      cardEl,
    });
  };

  const onHandleMouseDown = (e, el, handle) => {
    if (e.button !== 0) return;
    e.stopPropagation();
    const cardEl = previewRef.current;
    if (!cardEl) return;
    setSelectedId(el.id);
    setDrag({
      id: el.id,
      mode: handle,
      startX: e.clientX,
      startY: e.clientY,
      origPos: { ...el.pos },
      cardEl,
    });
  };

  useEffect(() => {
    if (!drag) return;
    const onMove = (e) => {
      const card = drag.cardEl;
      const r = card.getBoundingClientRect();
      if (r.width === 0) return;
      const dxPct = ((e.clientX - drag.startX) / r.width) * 100;
      const dyPct = ((e.clientY - drag.startY) / r.height) * 100;

      setState((s) => ({
        ...s,
        elements: s.elements.map((el) => {
          if (el.id !== drag.id) return el;
          let pos;
          if (drag.mode === "move") {
            const nx = clamp(drag.origPos.x + dxPct, 0, 100 - drag.origPos.w);
            const ny = clamp(drag.origPos.y + dyPct, 0, 100 - drag.origPos.h);
            pos = {
              ...el.pos,
              // snap to the card's 0/50/100% guides
              x: snapTo(nx) ?? +nx.toFixed(1),
              y: snapTo(ny) ?? +ny.toFixed(1),
            };
          } else {
            pos = computeResize(drag.origPos, drag.mode, dxPct, dyPct);
            // snap the dragged edge to the card's 0/50/100% guides
            const h = drag.mode;
            if (h.includes("w") && h !== "e") {
              const s = snapTo(pos.x);
              if (s !== null && pos.w - s + pos.x >= 5)
                pos = { ...pos, x: s, w: +(pos.w - s + pos.x).toFixed(1) };
            }
            if (h.includes("e") && h !== "w") {
              const s = snapTo(pos.x + pos.w);
              if (s !== null && s - pos.x >= 5)
                pos = { ...pos, w: +(s - pos.x).toFixed(1) };
            }
            if (h.includes("n") && h !== "s") {
              const s = snapTo(pos.y);
              if (s !== null && pos.h - s + pos.y >= 5)
                pos = { ...pos, y: s, h: +(pos.h - s + pos.y).toFixed(1) };
            }
            if (h.includes("s") && h !== "n") {
              const s = snapTo(pos.y + pos.h);
              if (s !== null && s - pos.y >= 5)
                pos = { ...pos, h: +(s - pos.y).toFixed(1) };
            }
          }
          // collision check — revert if overlapping
          const others = s.elements.filter((o) => o.id !== el.id);
          if (others.some((o) => boxesOverlap(pos, o.pos))) return el;
          return { ...el, pos };
        }),
      }));
    };
    const onUp = () => setDrag(null);
    window.addEventListener("mousemove", onMove);
    window.addEventListener("mouseup", onUp);
    return () => {
      window.removeEventListener("mousemove", onMove);
      window.removeEventListener("mouseup", onUp);
    };
  }, [drag]);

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

  function elJsx(type, p, cls) {
    switch (type) {
      case "title":
        return `<h3 className="${cls}">${p.text}</h3>`;
      case "subtitle":
        return `<p className="${cls}">${p.text}</p>`;
      case "body":
        return `<p className="${cls}">${p.text}</p>`;
      case "button":
        return `<button className="${cls}">${p.label}</button>`;
      case "image":
        return `<img className="${cls}" src="${p.src}" alt="" />`;
      case "icon":
        return `<span className="${cls}">${p.name}</span>`;
      case "badge":
        return `<span className="${cls}">${p.text}</span>`;
      case "divider":
        return `<hr className="${cls}" />`;
      case "list":
        return `<ul className="${cls}">\n${p.items
          .split(",")
          .map((s) => `          <li>${s.trim()}</li>`)
          .join("\n")}\n        </ul>`;
      case "link":
        return `<a className="${cls}" href="${p.href}">${p.text}</a>`;
      case "stat":
        return `<div className="${cls}"><div>${p.value}</div><div>${p.label}</div></div>`;
      case "rating":
        return `<div className="${cls}">${"★".repeat(+p.value || 0)}</div>`;
      case "progress":
        return `<div className="${cls}"><div></div></div>`;
      case "footer":
        return `<p className="${cls}">${p.text}</p>`;
      case "toggle":
        return `<label className="${cls}"><input type="checkbox" ${
          p.on === "true" ? "checked" : ""
        } />${p.label}</label>`;
      default:
        return null;
    }
  }

  function generateJsx() {
    const inner = state.elements
      .map((el) => {
        const cls = assignClasses(state.name, [el])[0].cls;
        return elJsx(el.type, el.props, cls);
      })
      .filter(Boolean);
    const body = inner.length
      ? inner.map((l) => "      " + l).join("\n")
      : '      {children || "Hello World"}';
    return `export default function Card({ children }) {
  return (
    <div className="${state.name}">
${body}
    </div>
  );
}`;
  }

  function generateCss() {
    const s = state;
    const surface = themeStyle(s.theme, {
      bgColor: s.bgColor,
      border: s.border,
      shadow: s.shadow,
      glassTint: s.glassTint,
    });

    const elementClasses = assignClasses(s.name, s.elements);
    const elCssParts = s.elements
      .map((el, i) => {
        const cls = elementClasses[i].cls;
        const decl = elCss(el.type, el.props);
        const pcss = posCss(el.pos);
        const lines = [pcss, decl ? decl.replace(/\n/g, "\n  ") : ""]
          .filter(Boolean)
          .join("\n  ");
        return `.${cls} {\n  ${lines}\n}`;
      })
      .join("\n\n");

    let css = `.${s.name} {
  position: relative;
  width: 300px;
  min-height: 300px;
${themeDecls(surface)}
  font-family: system-ui, sans-serif;
`;
    if (s.padding) css += `  padding: ${s.padding};\n`;
    if (s.fontSize) css += `  font-size: ${s.fontSize};\n`;
    if (s.width) css += `  width: ${s.width};\n`;
    if (s.height) css += `  min-height: ${s.height};\n`;
    css += `}`;
    if (elCssParts) css += `\n\n${elCssParts}`;
    return css;
  }

  // card-level snap guides (left/right/center) shown while an element is
  // selected, so moves and resizes stick to 0/50/100%
  const snapGuides =
    selectedId != null ? (
      <div
        style={{
          position: "absolute",
          inset: 0,
          pointerEvents: "none",
          zIndex: 1,
        }}
      >
        {[0, 50, 100].map((t) => (
          <div
            key={`v${t}`}
            style={{
              position: "absolute",
              left: `${t}%`,
              top: 0,
              bottom: 0,
              width: 1,
              background: "rgba(99, 102, 241, 0.4)",
            }}
          />
        ))}
        {[0, 50, 100].map((t) => (
          <div
            key={`h${t}`}
            style={{
              position: "absolute",
              top: `${t}%`,
              left: 0,
              right: 0,
              height: 1,
              background: "rgba(99, 102, 241, 0.4)",
            }}
          />
        ))}
      </div>
    ) : null;

  const jsxCode = generateJsx();
  const cssCode = generateCss();

  const elementClasses = assignClasses(state.name, state.elements);
  // preview-only: in the preview the element sits inside its (positioned)
  // wrapper, but the generated CSS gives each element position:absolute +
  // % left/top, which would resolve against the wrapper and drift away from
  // the box. Neutralize them and fill the wrapper: the wrapper owns the box.
  const previewOverride = state.elements
    .map((el, i) => {
      const fill =
        el.type === "divider" ? "" : "\n  width: 100%;\n  height: 100%;";
      return `.${elementClasses[i].cls} {\n  position: static;\n  left: auto;\n  top: auto;${fill}\n}`;
    })
    .join("\n");

  const cardChildren = state.elements.length
    ? state.elements.map((el) => {
        const cls = elementClasses.find((c) => c.id === el.id)?.cls;
        const p = el.pos;
        const selected = el.id === selectedId;
        return (
          <div
            key={el.id}
            onMouseDown={(e) => onElementMouseDown(e, el)}
            style={{
              position: "absolute",
              left: `${p.x}%`,
              top: `${p.y}%`,
              width: `${p.w}%`,
              height: `${p.h}%`,
              cursor: "move",
              userSelect: "none",
              outline: selected ? "1px dashed #6366f1" : "none",
            }}
          >
            {renderElement(el.type, el.props, cls)}
            {/* resize handles */}
            {selected &&
              ["nw", "n", "ne", "w", "e", "sw", "s", "se"].map((h) => (
                <div
                  key={h}
                  onMouseDown={(e) => onHandleMouseDown(e, el, h)}
                  style={{
                    position: "absolute",
                    ...(h.includes("n") ? { top: -4 } : {}),
                    ...(h.includes("s") ? { bottom: -4 } : {}),
                    ...(h.includes("w") ? { left: -4 } : {}),
                    ...(h.includes("e") ? { right: -4 } : {}),
                    ...(h === "n" || h === "s"
                      ? { left: "50%", transform: "translateX(-50%)" }
                      : {}),
                    ...(h === "w" || h === "e"
                      ? { top: "50%", transform: "translateY(-50%)" }
                      : {}),
                    width: 8,
                    height: 8,
                    background: "#6366f1",
                    borderRadius: 2,
                    cursor:
                      h === "nw" || h === "se"
                        ? "nwse-resize"
                        : h === "ne" || h === "sw"
                          ? "nesw-resize"
                          : h === "n" || h === "s"
                            ? "ns-resize"
                            : "ew-resize",
                    zIndex: 2,
                  }}
                />
              ))}
          </div>
        );
      })
    : "Hello World";

  return (
    <div style={styles.shell}>
      {/* Properties */}
      <section style={styles.propsCol}>
        <h2 style={styles.colTitle}>Properties</h2>

        <div style={styles.propsRow}>
          <label style={styles.label}>Card Name</label>
          <input
            type="text"
            value={state.name}
            onChange={(e) => updateProp("name", e.target.value)}
            style={styles.input}
            placeholder="e.g. navCard"
          />
        </div>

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

        {state.theme === "glass" && (
          <div style={styles.propsRow}>
            <label style={styles.label}>Glass Tint</label>
            <input
              type="color"
              value={state.glassTint}
              onChange={(e) => updateProp("glassTint", e.target.value)}
              style={styles.colorSwatch}
            />
          </div>
        )}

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
            <button
              onClick={() => setPinType((v) => !v)}
              style={{
                ...styles.pinBtn,
                background: pinType ? "#6366f1" : "#fff",
                color: pinType ? "#fff" : "#666",
              }}
              title={pinType ? "Unpin type" : "Pin type"}
            >
              📌
            </button>
          </div>
        </div>

        {state.elements.map((el, i) => (
          <div
            key={el.id}
            onClick={() => setSelectedId(el.id)}
            style={{
              ...styles.elBlock,
              cursor: "pointer",
              border:
                el.id === selectedId
                  ? "1px solid #6366f1"
                  : styles.elBlock.border,
            }}
          >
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

        <div style={styles.propsRow}>
          <label style={styles.label}>Saved Cards</label>
          <button onClick={handleSave} style={styles.saveBtn}>
            Save “{state.name}”
          </button>
          {savedList.length === 0 && (
            <span style={styles.savedEmpty}>none saved yet</span>
          )}
          {savedList.map((c) => (
            <div key={c.name} style={styles.savedRow}>
              <span style={styles.savedName} title={c.name}>
                {c.name}
              </span>
              <button
                onClick={() => handleLoad(c.name)}
                style={styles.smallBtn}
              >
                Load
              </button>
              <button
                onClick={() => handleDeleteCard(c.name)}
                style={styles.elRemove}
              >
                ×
              </button>
            </div>
          ))}
        </div>
      </section>

      {/* Preview + Code */}
      <section style={styles.rightCol}>
        <div style={styles.bigPreview}>
          <style>{cssCode + "\n" + previewOverride}</style>
          <button onClick={clearAll} style={styles.resetBtn}>
            Reset
          </button>
          <Card {...state} relative className={state.name} ref={previewRef}>
            {cardChildren}
            {snapGuides}
          </Card>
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
  pinBtn: {
    width: 34,
    flexShrink: 0,
    border: "1px solid #ccc",
    borderRadius: 6,
    cursor: "pointer",
    fontSize: 14,
    fontFamily: "inherit",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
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
    minHeight: 380,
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
  saveBtn: {
    background: "#1f6feb",
    color: "#fff",
    border: "none",
    borderRadius: 6,
    padding: "6px 10px",
    fontSize: 13,
    cursor: "pointer",
    fontFamily: "inherit",
  },
  savedEmpty: {
    fontSize: 12,
    color: "#888",
  },
  savedRow: {
    display: "flex",
    alignItems: "center",
    gap: 6,
  },
  savedName: {
    flex: 1,
    fontSize: 13,
    fontWeight: 500,
    overflow: "hidden",
    textOverflow: "ellipsis",
    whiteSpace: "nowrap",
  },
  smallBtn: {
    border: "1px solid #ccc",
    background: "#fff",
    borderRadius: 4,
    padding: "2px 8px",
    fontSize: 12,
    cursor: "pointer",
    fontFamily: "inherit",
  },
};
