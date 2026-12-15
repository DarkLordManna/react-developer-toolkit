import { useState, useRef, useEffect, Fragment } from "react";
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
  TEXT_FLOW,
  posCss,
  computeResize,
  snapTo,
  elCss,
  renderElement,
} from "./cardElements.jsx";
import Card from "./Card.jsx";
import ColorPicker from "./ColorPicker.jsx";
import {
  saveCard,
  loadCard,
  listCards,
  deleteCard,
  saveThemePreset,
  listThemePresets,
  deleteThemePreset,
} from "../utils/cardSaver.js";

export { snapTo };
export { Card };

const defaultState = {
  name: "navCard",
  theme: "solid",
  bgColor: "#ffffff",
  glassTint: "#6366f1",
  border: "solid",
  borderColor: "#e0e0e0",
  borderWidth: "1px",
  shadow: "md",
  shadowColor: "#000000",
  padding: "16px",
  width: "",
  height: "",
  elements: [],
  showCode: false,
  pinType: false,
};

const Section = ({ title, open, onToggle, children }) => (
  <div style={styles.section}>
    <div
      style={{
        ...styles.sectionTitle,
        cursor: "pointer",
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        userSelect: "none",
      }}
      onClick={onToggle}
    >
      <span style={{ display: "flex", alignItems: "center", gap: 6 }}>
        {open ? "▾" : "▸"}
        {title}
      </span>
    </div>
    {open && <div style={{ display: "flex", flexDirection: "column", gap: 12 }} onClick={(e) => e.stopPropagation()}>{children}</div>}
  </div>
);

export default function CardBuilder() {
  const [state, setState] = useState(defaultState);
  const [selType, setSelType] = useState(Object.keys(contentElements)[0]);
  const [copied, setCopied] = useState(false);
  const [pinType, setPinType] = useState(false);
  const [selectedId, setSelectedId] = useState(null);
  const [viewLive, setViewLive] = useState(false);
  const [savedList, setSavedList] = useState(() => listCards());
  const [themePresets, setThemePresets] = useState(() => listThemePresets());
  const [openSections, setOpenSections] = useState({
    cardSettings: true,
    borderShadow: true,
    elements: true,
    cardDimensions: true,
    presets: false,
  });

  // drag / resize state
  const [drag, setDrag] = useState(null); // { id, mode, startX, startY, origPos }
  const previewRef = useRef(null);

  // undo/redo history (snapshots of card props + elements)
  const undoRef = useRef([]);
  const redoRef = useRef([]);
  const lastPushRef = useRef(0);
  const snap = (s) =>
    JSON.stringify({
      name: s.name,
      theme: s.theme,
      bgColor: s.bgColor,
      glassTint: s.glassTint,
      gradientFrom: s.gradientFrom,
      gradientTo: s.gradientTo,
      border: s.border,
      borderColor: s.borderColor,
      borderWidth: s.borderWidth,
      shadow: s.shadow,
      shadowColor: s.shadowColor,
      padding: s.padding,
      width: s.width,
      height: s.height,
      elements: s.elements,
    });
  const commit = (updater) => {
    // burst-group: one entry per ~400ms of rapid changes
    if (!undoRef.current.length || Date.now() - lastPushRef.current > 400)
      undoRef.current.push(snap(state));
    lastPushRef.current = Date.now();
    redoRef.current = [];
    setState(updater);
  };
  const undo = () => {
    if (!undoRef.current.length) return;
    redoRef.current.push(snap(state));
    const prev = JSON.parse(undoRef.current.pop());
    setState((s) => ({ ...s, ...prev }));
  };
  const redo = () => {
    if (!redoRef.current.length) return;
    undoRef.current.push(snap(state));
    const next = JSON.parse(redoRef.current.pop());
    setState((s) => ({ ...s, ...next }));
  };

  const updateProp = (key, value) => {
    commit((s) => ({ ...s, [key]: value }));
  };

  const addElement = () => {
    const id = uid();
    commit((s) => {
      const pos = findFreeSpot(selType, s.elements);
      // text elements start auto-sized (shrink-wrap); the box is fixed once
      // the user drags or resizes them
      const auto = TEXT_FLOW.includes(selType);
      return {
        ...s,
        elements: [
          ...s.elements,
          { id, type: selType, props: defaultsFor(selType), pos, auto },
        ],
      };
    });
    setSelectedId(id);
    if (!pinType) setSelType(Object.keys(contentElements)[0]);
  };

  const duplicateElement = (id) => {
    const src = state.elements.find((el) => el.id === id);
    if (!src) return;
    const nid = uid();
    commit((s) => ({
      ...s,
      elements: [
        ...s.elements,
        {
          id: nid,
          type: src.type,
          props: { ...src.props },
          pos: findFreeSpot(src.type, s.elements),
          auto: src.auto,
        },
      ],
    }));
    setSelectedId(nid);
  };

  const removeElement = (id) => {
    commit((s) => ({
      ...s,
      elements: s.elements.filter((el) => el.id !== id),
    }));
    setSelectedId((cur) => (cur === id ? null : cur));
  };

  const updateElProp = (id, key, value) => {
    commit((s) => ({
      ...s,
      elements: s.elements.map((el) =>
        el.id === id ? { ...el, props: { ...el.props, [key]: value } } : el
      ),
    }));
  };

  const clearAll = () => {
    commit(() => ({ ...defaultState }));
    setSelType(Object.keys(contentElements)[0]);
    setPinType(false);
    setSelectedId(null);
  };

  const toggleCode = () => setState((s) => ({ ...s, showCode: !s.showCode }));

  const handleSave = () => {
    if (!state.name.trim()) return; // no empty-name cards
    saveCard({ ...state, name: state.name.trim() });
    setSavedList(listCards());
    setSelectedId(null);
  };

  const handleShare = () => {
    copyToClipboard(JSON.stringify(state));
  };

  const handleSavePreset = () => {
    saveThemePreset({
      name: `theme-${state.name.trim() || "card"}`,
      theme: state.theme,
      bgColor: state.bgColor,
      glassTint: state.glassTint,
      gradientFrom: state.gradientFrom,
      gradientTo: state.gradientTo,
      border: state.border,
      borderColor: state.borderColor,
      borderWidth: state.borderWidth,
      shadow: state.shadow,
      shadowColor: state.shadowColor,
    });
    setThemePresets(listThemePresets());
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

  // ── drag / resize handlers (mouse + touch) ──────────────────────────
  // measure an auto-sized element's real box in % of the card so the clamp
  // uses its actual size, not the stored default
  const autoBoxPct = (node, cardEl) => {
    const r = node.getBoundingClientRect();
    const cr = cardEl.getBoundingClientRect();
    return {
      w: +((r.width / cr.width) * 100).toFixed(1),
      h: +((r.height / cr.height) * 100).toFixed(1),
    };
  };
  const beginDrag = (e, el, mode) => {
    if (e.button != null && e.button !== 0) return;
    e.stopPropagation();
    const pt = e.touches ? e.touches[0] : e;
    const cardEl = previewRef.current;
    if (!cardEl) return;
    let origPos = { ...el.pos };
    // an auto element starts shrink-wrapped: freeze its real box on first
    // touch so it stays movable/resizable but stops following the text
    if (el.auto) {
      const cls = assignClasses(state.name, state.elements).find(
        (c) => c.id === el.id
      )?.cls;
      const node = cls ? cardEl.querySelector(`.${cls}`) : null;
      if (node) origPos = { ...el.pos, ...autoBoxPct(node, cardEl) };
      commit((s) => ({
        ...s,
        elements: s.elements.map((x) =>
          x.id === el.id ? { ...x, auto: false, pos: origPos } : x
        ),
      }));
    }
    setSelectedId(el.id);
    setDrag({
      id: el.id,
      mode,
      startX: pt.clientX,
      startY: pt.clientY,
      origPos,
      cardEl,
      touch: !!e.touches,
    });
  };
  const onElementMouseDown = (e, el) => beginDrag(e, el, "move");
  const onHandleMouseDown = (e, el, handle) => beginDrag(e, el, handle);

  useEffect(() => {
    if (!drag) return;
    const onMove = (e) => {
      const pt = drag.touch ? e.touches[0] : e;
      if (!pt) return;
      const card = drag.cardEl;
      const r = card.getBoundingClientRect();
      if (r.width === 0) return;
      const dxPct = ((pt.clientX - drag.startX) / r.width) * 100;
      const dyPct = ((pt.clientY - drag.startY) / r.height) * 100;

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
    window.addEventListener("touchmove", onMove, { passive: false });
    window.addEventListener("touchend", onUp);
    return () => {
      window.removeEventListener("mousemove", onMove);
      window.removeEventListener("mouseup", onUp);
      window.removeEventListener("touchmove", onMove);
      window.removeEventListener("touchend", onUp);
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

  // escape text for JSX children (single pass: entities + braces as literal)
  const TXT_ENT = {
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    "{": '{\"{\"}',
    "}": '{\"}\"}',
  };
  const txt = (s) => String(s ?? "").replace(/[{}&<>]/g, (c) => TXT_ENT[c]);
  // shortcut: quotes in src/href emit &quot; which JSX renders literally;
  // switch to JSON.stringify form if real URLs ever carry quotes
  const attr = (s) =>
    String(s ?? "")
      .replace(/&/g, "&amp;")
      .replace(/"/g, "&quot;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;");

  function elJsx(type, p, cls) {
    switch (type) {
      case "title":
        return `<h3 className="${cls}">${txt(p.text)}</h3>`;
      case "subtitle":
        return `<p className="${cls}">${txt(p.text)}</p>`;
      case "body":
        return `<p className="${cls}">${txt(p.text)}</p>`;
      case "button":
        return `<button className="${cls}">${txt(p.label)}</button>`;
      case "image":
        return `<img className="${cls}" src="${attr(p.src)}" alt="" />`;
      case "icon":
        return `<span className="${cls}">${txt(p.name)}</span>`;
      case "badge":
        return `<span className="${cls}">${txt(p.text)}</span>`;
      case "divider":
        return `<hr className="${cls}" />`;
      case "list":
        return `<ul className="${cls}">\n${p.items
          .split(",")
          .map((s) => `          <li>${txt(s.trim())}</li>`)
          .join("\n")}\n        </ul>`;
      case "link":
        return `<a className="${cls}" href="${attr(p.href)}">${txt(p.text)}</a>`;
      case "stat":
        return `<div className="${cls}"><div>${txt(p.value)}</div><div>${txt(p.label)}</div></div>`;
      case "rating":
        return `<div className="${cls}">${"★".repeat(+p.value || 0)}${"☆".repeat(Math.max(0, (+p.max || 0) - (+p.value || 0)))}</div>`;
      case "progress": {
        const pct = Math.min(100, Math.max(0, +p.value || 0));
        return `<div className="${cls}"><div style="width: ${pct}%; height: 100%; background: ${p.color || "#6366f1"}; border-radius: 999px;"></div></div>`;
      }
      case "footer":
        return `<p className="${cls}">${txt(p.text)}</p>`;
      case "toggle":
        return `<label className="${cls}"><input type="checkbox" ${
          p.on === "true" ? "checked " : ""
        }readOnly />${txt(p.label)}</label>`;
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
      borderColor: s.borderColor,
      borderWidth: s.borderWidth,
      shadow: s.shadow,
      shadowColor: s.shadowColor,
      glassTint: s.glassTint,
      gradientFrom: s.gradientFrom,
      gradientTo: s.gradientTo,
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
        // untouched text elements shrink-wrap in the exported CSS too
        const autoFill = el.auto ? "\n  width: auto;\n  height: auto;" : "";
        return `.${cls} {\n  ${lines}${autoFill}\n}`;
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
      // auto (untouched) text elements shrink-wrap: boundary hugs the content
      const fill =
        el.type === "divider" || el.auto
          ? ""
          : "\n  width: 100%;\n  height: 100%;";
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
            onTouchStart={(e) => onElementMouseDown(e, el)}
            onTouchMove={(e) => {
              if (drag) e.preventDefault();
            }}
            style={{
              position: "absolute",
              left: `${p.x}%`,
              top: `${p.y}%`,
              // auto text elements hug their content; the box is frozen the
              // moment you grab or resize them (see beginDrag)
              width: el.auto ? undefined : `${p.w}%`,
              height: el.auto ? undefined : `${p.h}%`,
              cursor: "move",
              userSelect: "none",
              touchAction: "none",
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
                  onTouchStart={(e) => onHandleMouseDown(e, el, h)}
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

  const toggleSection = (k) => setOpenSections((s) => ({ ...s, [k]: !s[k] }));

  return (
    <div style={styles.shell}>
      {/* Properties */}
      <section style={styles.propsCol}>
        <h2 style={styles.colTitle}>Properties</h2>

        <Section
          title="Card Settings"
          open={openSections.cardSettings}
          onToggle={() => toggleSection("cardSettings")}
        >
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
          <ColorPicker
            value={state.bgColor}
            onChange={(v) => updateProp("bgColor", v)}
            size={34}
          />
        </div>

        {state.theme === "gradient" && (
          <>
            <div style={styles.propsRow}>
              <label style={styles.label}>Gradient From</label>
              <ColorPicker
                value={state.gradientFrom || "#667eea"}
                onChange={(v) => updateProp("gradientFrom", v)}
                size={34}
              />
            </div>
            <div style={styles.propsRow}>
              <label style={styles.label}>Gradient To</label>
              <ColorPicker
                value={state.gradientTo || "#764ba2"}
                onChange={(v) => updateProp("gradientTo", v)}
                size={34}
              />
            </div>
          </>
        )}
        </Section>

        <Section
          title="Border &amp; Shadow"
          open={openSections.borderShadow}
          onToggle={() => toggleSection("borderShadow")}
        >
          <div style={styles.propsRow}>
          <label style={styles.label}>Border Color</label>
          <ColorPicker
            value={state.borderColor || "#e0e0e0"}
            onChange={(v) => updateProp("borderColor", v)}
            size={34}
          />
        </div>

        <div style={styles.propsRow}>
          <label style={styles.label}>Border Width</label>
          <input
            type="text"
            value={state.borderWidth || "1px"}
            onChange={(e) => updateProp("borderWidth", e.target.value)}
            style={styles.input}
            placeholder="e.g. 1px or 2px"
          />
        </div>

        <div style={styles.propsRow}>
          <label style={styles.label}>Shadow</label>
          <div style={styles.addRow}>
            <select
              value={state.shadow || "md"}
              onChange={(e) => updateProp("shadow", e.target.value)}
              style={styles.input}
            >
              <option value="none">None</option>
              <option value="sm">Small</option>
              <option value="md">Medium</option>
              <option value="lg">Large</option>
              <option value="xl">XL</option>
            </select>
            <ColorPicker
              value={state.shadowColor || "#000000"}
              onChange={(v) => updateProp("shadowColor", v)}
              size={34}
            />
          </div>
        </div>
        </Section>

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

        <Section
          title="Elements"
          open={openSections.elements}
          onToggle={() => toggleSection("elements")}
        >
          {state.elements.map((el, i) => {
          const open = el.id === selectedId;
          return (
            <div
              key={el.id}
              onClick={() => setSelectedId(open ? null : el.id)}
              style={{
                ...styles.elBlock,
                cursor: "pointer",
                border: open ? "1px solid #6366f1" : styles.elBlock.border,
                padding: open ? 12 : 8,
              }}
            >
              <div style={styles.elHead}>
                <span style={{ fontSize: 10, color: "#666" }}>
                  {open ? "▾" : "▸"}
                </span>
                <span>
                  {contentElements[el.type].label} #{i + 1}
                </span>
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    duplicateElement(el.id);
                  }}
                  style={styles.smallBtn}
                  title="Duplicate"
                >
                  ⧉
                </button>
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    removeElement(el.id);
                  }}
                  style={styles.elRemove}
                >
                  ×
                </button>
              </div>
              {open && (
                <div
                  onClick={(e) => e.stopPropagation()}
                  style={{ display: "flex", flexDirection: "column", gap: 8 }}
                >
                  {contentElements[el.type].fields.map((f) =>
                  f.type === "color" ? (
                    <div key={f.k} style={styles.swatchRow}>
                      <label style={styles.label}>{f.k}</label>
                      <ColorPicker
                        value={
                          /^#[0-9a-fA-F]{6}([0-9a-fA-F]{2})?$/.test(el.props[f.k] || "")
                            ? el.props[f.k]
                            : "#000000"
                        }
                        onChange={(v) => updateElProp(el.id, f.k, v)}
                        size={32}
                      />
                    </div>
                  ) : f.type === "size" ? (
                    <div key={f.k} style={styles.swatchRow}>
                      <label style={styles.label}>{f.k}</label>
                      <span style={styles.sizeIcon}>⇡</span>
                      <input
                        type="text"
                        value={el.props[f.k]}
                        onChange={(e) =>
                          updateElProp(el.id, f.k, e.target.value)
                        }
                        style={{ ...styles.input, flex: 1, padding: "4px 8px" }}
                      />
                    </div>
                  ) : f.options ? (
                    <div key={f.k} style={styles.swatchRow}>
                      <label style={styles.label}>{f.k}</label>
                      <select
                        value={el.props[f.k]}
                        onChange={(e) =>
                          updateElProp(el.id, f.k, e.target.value)
                        }
                        style={{ ...styles.input, flex: 1, padding: "4px 8px" }}
                      >
                        {f.options.map((o) => (
                          <option key={o} value={o}>
                            {o}
                          </option>
                        ))}
                      </select>
                    </div>
                  ) : (
                    <div key={f.k} style={styles.propsRow}>
                      <label style={styles.label}>{f.k}</label>
                      <input
                        type="text"
                        value={el.props[f.k]}
                        onChange={(e) =>
                          updateElProp(el.id, f.k, e.target.value)
                        }
                        style={styles.input}
                      />
                    </div>
                  )
                )}
              </div>
              )}
            </div>
          );
        })}
        </Section>

        <Section
          title="Card Dimensions"
          open={openSections.cardDimensions}
          onToggle={() => toggleSection("cardDimensions")}
        >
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
          <select
            value={state.border}
            onChange={(e) => updateProp("border", e.target.value)}
            style={styles.input}
          >
            {Object.entries(cardBorders).map(([k, v]) => (
              <option key={k} value={k}>
                {v.description}
              </option>
            ))}
          </select>
        </div>

        <div style={styles.propsRow}>
          <label style={styles.label}>Padding</label>
          <input
            type="text"
            value={state.padding || ""}
            onChange={(e) => updateProp("padding", e.target.value)}
            style={styles.input}
            placeholder="e.g. 16px — elements are %-positioned, so this pads card content, not element boxes"
          />
        </div>
        </Section>

        <Section
          title="Presets"
          open={openSections.presets}
          onToggle={() => toggleSection("presets")}
        >
          <div style={styles.propsRow}>
          <label style={styles.label}>Theme Presets</label>
          <button onClick={handleSavePreset} style={styles.smallBtn}>
            Save current theme
          </button>
          {themePresets.map((p) => (
            <div key={p.name} style={styles.savedRow}>
              <span style={styles.savedName} title={p.name}>
                {p.name}
              </span>
              <button
                onClick={() =>
                  commit((s) => ({
                    ...s,
                    theme: p.theme,
                    bgColor: p.bgColor,
                    glassTint: p.glassTint,
                    gradientFrom: p.gradientFrom,
                    gradientTo: p.gradientTo,
                    border: p.border,
                    borderColor: p.borderColor,
                    borderWidth: p.borderWidth,
                    shadow: p.shadow,
                    shadowColor: p.shadowColor,
                  }))
                }
                style={styles.smallBtn}
              >
                Apply
              </button>
              <button
                onClick={() => {
                  deleteThemePreset(p.name);
                  setThemePresets(listThemePresets());
                }}
                style={styles.elRemove}
              >
                ×
              </button>
            </div>
          ))}
        </div>

        <div style={styles.propsRow}>
          <label style={styles.label}>Saved Cards</label>
          <button
            onClick={handleSave}
            style={{
              ...styles.saveBtn,
              opacity: state.name.trim() ? 1 : 0.5,
              cursor: state.name.trim() ? "pointer" : "not-allowed",
            }}
          >
            {state.name.trim()
              ? `Save “${state.name.trim()}”`
              : "Name the card to save"}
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
        </Section>
      </section>

      {/* Preview + Code */}
      <section style={styles.rightCol}>
        <div style={styles.bigPreview}>
          <style>{cssCode + "\n" + previewOverride}</style>
          <button onClick={clearAll} style={styles.resetBtn}>
            Reset
          </button>
          <div style={styles.undoRow}>
            <button
              onClick={undo}
              style={styles.undoBtn}
              title="Undo"
              disabled={!undoRef.current.length}
            >
              ↶
            </button>
            <button
              onClick={redo}
              style={styles.undoBtn}
              title="Redo"
              disabled={!redoRef.current.length}
            >
              ↷
            </button>
          </div>
          <Card {...state} relative className={state.name} ref={previewRef}>
            {cardChildren}
            {snapGuides}
          </Card>
        </div>

        <div style={{ display: "flex", gap: 8 }}>
          <button onClick={toggleCode} style={styles.generateBtn}>
            Generate Code
          </button>
          <button
            onClick={() => setViewLive(true)}
            style={{ ...styles.generateBtn, background: "#0ea5e9" }}
          >
            View Live
          </button>
          <button onClick={handleShare} style={styles.shareBtn}>
            Share
          </button>
        </div>

        {viewLive && (
          <div style={styles.liveOverlay}>
            <button
              onClick={() => setViewLive(false)}
              style={styles.liveClose}
              title="Back to editor"
            >
              ×
            </button>
            {/* the generated CSS positions each element by its class */}
            <style>{cssCode}</style>
            <Card {...state} relative className={state.name}>
              {state.elements.length ? (
                state.elements.map((el) => {
                  const cls = elementClasses.find((c) => c.id === el.id)
                    ?.cls;
                  return (
                    <Fragment key={el.id}>
                      {renderElement(el.type, el.props, cls)}
                    </Fragment>
                  );
                })
              ) : (
                "Hello World"
              )}
            </Card>
          </div>
        )}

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
  section: {
    display: "flex",
    flexDirection: "column",
    gap: 12,
    marginBottom: 16,
    borderBottom: "1px solid #eee",
    paddingBottom: 16,
  },
  sectionTitle: {
    fontSize: 13,
    fontWeight: 600,
    color: "#555",
    padding: "0 4px",
    marginBottom: 4,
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
  swatchRow: {
    display: "flex",
    gap: 8,
    alignItems: "center",
  },
  sizeIcon: {
    fontSize: 13,
    color: "#666",
    flexShrink: 0,
    userSelect: "none",
  },
  miniSwatch: {
    width: 32,
    height: 32,
    padding: 2,
    border: "1px solid #ccc",
    borderRadius: 6,
    cursor: "pointer",
    backgroundColor: "#fff",
    flexShrink: 0,
    boxSizing: "border-box",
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
    // clear the card by ~100px top and bottom so the full card shows
    padding: "100px 16px",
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
  undoRow: {
    position: "absolute",
    top: 12,
    left: 12,
    display: "flex",
    gap: 4,
  },
  undoBtn: {
    width: 28,
    height: 28,
    background: "#fff",
    border: "1px solid #ccc",
    borderRadius: 6,
    fontSize: 14,
    cursor: "pointer",
    fontFamily: "inherit",
  },
  shareBtn: {
    background: "#238636",
    color: "#fff",
    border: "none",
    borderRadius: 6,
    padding: "10px 16px",
    fontSize: 14,
    cursor: "pointer",
    fontFamily: "inherit",
  },
  liveOverlay: {
    position: "fixed",
    inset: 0,
    zIndex: 50,
    background:
      "repeating-conic-gradient(#f0f0f0 0% 25%, #fff 0% 50%) 0 / 24px 24px",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
  },
  liveClose: {
    position: "absolute",
    top: 16,
    right: 20,
    width: 40,
    height: 40,
    background: "#fff",
    border: "1px solid #ccc",
    borderRadius: 8,
    fontSize: 20,
    cursor: "pointer",
    fontFamily: "inherit",
    lineHeight: 1,
  },
};
