// registry of content elements addable into the card.
// field types: "color" → square swatch, "size" → size-icon + input,
// options → dropdown, default → text input
const contentElements = {
  title: {
    label: "Title",
    fields: [
      { k: "text", d: "Title" },
      { k: "color", d: "inherit", type: "color" },
      { k: "size", d: "1.4rem", type: "size" },
      { k: "align", d: "left", options: ["left", "center", "right"] },
    ],
  },
  subtitle: {
    label: "Subtitle",
    fields: [
      { k: "text", d: "Subtitle" },
      { k: "color", d: "inherit", type: "color" },
      { k: "size", d: "0.9rem", type: "size" },
      { k: "align", d: "left", options: ["left", "center", "right"] },
    ],
  },
  body: {
    label: "Body",
    fields: [
      { k: "text", d: "Body text here." },
      { k: "color", d: "inherit", type: "color" },
      { k: "size", d: "0.95rem", type: "size" },
      { k: "align", d: "left", options: ["left", "center", "right"] },
    ],
  },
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
      { k: "shape", d: "square", options: ["square", "circle"] },
    ],
  },
  icon: {
    label: "Icon",
    fields: [
      { k: "name", d: "★" },
      { k: "color", d: "#6366f1", type: "color" },
      { k: "size", d: "1.4rem", type: "size" },
    ],
  },
  badge: {
    label: "Badge",
    fields: [
      { k: "text", d: "New" },
      { k: "color", d: "#238636", type: "color" },
      { k: "size", d: "12px", type: "size" },
    ],
  },
  divider: {
    label: "Divider",
    fields: [{ k: "color", d: "#c4c4c4", type: "color" }],
  },
  list: {
    label: "List",
    fields: [
      { k: "items", d: "first, second, third" },
      { k: "size", d: "0.95rem", type: "size" },
    ],
  },
  link: {
    label: "Link",
    fields: [
      { k: "text", d: "Learn more" },
      { k: "href", d: "https://example.com" },
      { k: "color", d: "inherit", type: "color" },
      { k: "size", d: "0.9rem", type: "size" },
      { k: "align", d: "left", options: ["left", "center", "right"] },
    ],
  },
  stat: {
    label: "Stat",
    fields: [
      { k: "value", d: "42" },
      { k: "label", d: "Users" },
      { k: "color", d: "inherit", type: "color" },
      { k: "size", d: "1.6rem", type: "size" },
      { k: "align", d: "center", options: ["left", "center", "right"] },
    ],
  },
  rating: {
    label: "Rating",
    fields: [
      { k: "value", d: "4" },
      { k: "max", d: "5" },
      { k: "color", d: "#f5a623", type: "color" },
      { k: "size", d: "1rem", type: "size" },
    ],
  },
  progress: {
    label: "Progress",
    fields: [
      { k: "value", d: "60" },
      { k: "color", d: "#6366f1", type: "color" },
      { k: "color2", d: "#e6e6e6", type: "color" },
    ],
  },
  footer: {
    label: "Footer",
    fields: [
      { k: "text", d: "Powered by toolkit" },
      { k: "color", d: "inherit", type: "color" },
      { k: "size", d: "12px", type: "size" },
      { k: "align", d: "left", options: ["left", "center", "right"] },
    ],
  },
  toggle: {
    label: "Toggle",
    fields: [
      { k: "label", d: "Enabled" },
      { k: "on", d: "true", options: ["true", "false"] },
      { k: "size", d: "14px", type: "size" },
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

// assign a className to every element: `${name}-${type}`, with a -2/-3/...
// suffix for duplicate types (first of a type has no suffix)
function assignClasses(name, elements) {
  const counts = {};
  return elements.map((el) => {
    counts[el.type] = (counts[el.type] || 0) + 1;
    const n = counts[el.type];
    const cls = n === 1 ? `${name}-${el.type}` : `${name}-${el.type}-${n}`;
    return { id: el.id, cls };
  });
}

// default position (% of card) for new elements of each type
const defaultPos = {
  title: { x: 5, y: 5, w: 90, h: 12 },
  subtitle: { x: 5, y: 17, w: 90, h: 8 },
  body: { x: 5, y: 25, w: 90, h: 30 },
  button: { x: 5, y: 60, w: 30, h: 10 },
  image: { x: 55, y: 5, w: 40, h: 40 },
  icon: { x: 5, y: 5, w: 12, h: 12 },
  badge: { x: 70, y: 5, w: 20, h: 8 },
  divider: { x: 5, y: 50, w: 90, h: 2 },
  list: { x: 5, y: 5, w: 60, h: 40 },
  link: { x: 5, y: 85, w: 40, h: 8 },
  stat: { x: 5, y: 5, w: 25, h: 25 },
  rating: { x: 5, y: 5, w: 30, h: 8 },
  progress: { x: 5, y: 70, w: 90, h: 5 },
  footer: { x: 5, y: 90, w: 90, h: 8 },
  toggle: { x: 5, y: 5, w: 35, h: 10 },
};

// text element types: in the preview these shrink-wrap to their content so
// the selection boundary hugs the text in all four directions (not the box)
const TEXT_FLOW = ["title", "subtitle", "body", "list", "link", "footer"];

function clamp(v, min, max) {
  return Math.max(min, Math.min(max, v));
}

function boxesOverlap(a, b) {
  return (
    a.x < b.x + b.w && b.x < a.x + a.w && a.y < b.y + b.h && b.y < a.y + a.h
  );
}

function findFreeSpot(type, elements) {
  const d = { ...defaultPos[type] };
  let y = d.y;
  while (y <= 100 - d.h) {
    if (!elements.some((el) => boxesOverlap({ ...d, y }, el.pos)))
      return { ...d, y };
    y += 5;
  }
  return { ...d, y: 100 - d.h };
}

function posCss(pos) {
  if (!pos) return "";
  return `position: absolute;\n  left: ${pos.x}%;\n  top: ${pos.y}%;\n  width: ${pos.w}%;\n  height: ${pos.h}%;`;
}

function computeResize(orig, handle, dxPct, dyPct) {
  let { x, y, w, h } = orig;
  const MIN = 5;
  if (handle.includes("w") && handle !== "e") {
    const nx = clamp(x + dxPct, 0, x + w - MIN);
    w -= nx - x;
    x = nx;
  }
  if (handle.includes("e") && handle !== "w") {
    w = clamp(w + dxPct, MIN, 100 - x);
  }
  if (handle.includes("n") && handle !== "s") {
    const ny = clamp(y + dyPct, 0, y + h - MIN);
    h -= ny - y;
    y = ny;
  }
  if (handle.includes("s") && handle !== "n") {
    h = clamp(h + dyPct, MIN, 100 - y);
  }
  return {
    x: +x.toFixed(1),
    y: +y.toFixed(1),
    w: +w.toFixed(1),
    h: +h.toFixed(1),
  };
}

// snap a value to the card's edges / center (0/50/100%); null if not near one
function snapTo(v) {
  for (const t of [0, 50, 100]) if (Math.abs(v - t) < 2) return t;
  return null;
}

// css declarations for one element type (used for the generated CSS file).
// every element fills its positioned box exactly, so the control squares
// line up with the element's visual edges (no margin/padding gaps)
function elCss(type, p) {
  switch (type) {
    case "title":
      return `color: ${p.color || "inherit"};\n  font-size: ${p.size || "1.4rem"};\n  margin: 0;\n  box-sizing: border-box;\n  display: flex;\n  flex-direction: column;\n  justify-content: center;\n  text-align: ${p.align || "left"};`;
    case "subtitle":
      return `color: ${p.color || "inherit"};\n  font-size: ${p.size || "0.9rem"};\n  opacity: 0.7;\n  margin: 0;\n  box-sizing: border-box;\n  display: flex;\n  flex-direction: column;\n  justify-content: center;\n  text-align: ${p.align || "left"};`;
    case "body":
      return `color: ${p.color || "inherit"};\n  font-size: ${p.size || "0.95rem"};\n  margin: 0;\n  box-sizing: border-box;\n  text-align: ${p.align || "left"};`;
    case "button":
      return `box-sizing: border-box;\n  display: flex;\n  align-items: center;\n  justify-content: center;\n  background: ${p.color};\n  color: #fff;\n  border: none;\n  border-radius: 6px;\n  cursor: pointer;`;
    case "image":
      return `box-sizing: border-box;\n  object-fit: cover;\n  border-radius: ${
        p.shape === "circle" ? "50%" : "8px"
      };`;
    case "icon":
      return `box-sizing: border-box;\n  display: flex;\n  align-items: center;\n  color: ${p.color};\n  font-size: ${p.size || "1.4rem"};`;
    case "badge":
      return `box-sizing: border-box;\n  display: flex;\n  align-items: center;\n  justify-content: center;\n  background: ${p.color};\n  color: #fff;\n  border-radius: 999px;\n  font-size: ${p.size || "12px"};`;
    case "divider":
      return `width: 100%;\n  height: 1px;\n  margin: auto 0;\n  border: none;\n  background: ${p.color || "#c4c4c4"};`;
    case "list":
      return `margin: 0;\n  box-sizing: border-box;\n  padding-left: 20px;\n  font-size: ${p.size || "0.95rem"};`;
    case "link":
      return `display: block;\n  box-sizing: border-box;\n  color: ${p.color || "inherit"};\n  font-size: ${p.size || "0.9rem"};\n  text-align: ${p.align || "left"};`;
    case "stat":
      return `box-sizing: border-box;\n  color: ${p.color || "inherit"};\n  font-size: ${p.size || "1.6rem"};\n  display: flex;\n  flex-direction: column;\n  align-items: center;\n  justify-content: center;\n  text-align: ${p.align || "left"};`;
    case "rating":
      return `box-sizing: border-box;\n  display: flex;\n  align-items: center;\n  color: ${p.color || "#f5a623"};\n  font-size: ${p.size || "1rem"};`;
    case "progress":
      return `box-sizing: border-box;\n  background: ${p.color2 || "#e6e6e6"};\n  border-radius: 999px;`;
    case "footer":
      return `color: ${p.color || "inherit"};\n  font-size: ${p.size || "12px"};\n  opacity: 0.6;\n  margin: 0;\n  box-sizing: border-box;\n  display: flex;\n  align-items: center;\n  text-align: ${p.align || "left"};`;
    case "toggle":
      return `box-sizing: border-box;\n  display: flex;\n  align-items: center;\n  gap: 6px;\n  cursor: pointer;\n  font-size: ${p.size || "14px"};`;
    default:
      return null;
  }
}

// live renderer for each element type (className carries styling; the
// generated CSS file provides those declarations)
function renderElement(type, p, cls) {
  switch (type) {
    case "title":
      return <h3 className={cls}>{p.text}</h3>;
    case "subtitle":
      return <p className={cls}>{p.text}</p>;
    case "body":
      return <p className={cls}>{p.text}</p>;
    case "button":
      return <button className={cls}>{p.label}</button>;
    case "image":
      return <img className={cls} src={p.src} alt="" />;
    case "icon":
      return <span className={cls}>{p.name}</span>;
    case "badge":
      return <span className={cls}>{p.text}</span>;
    case "divider":
      return <hr className={cls} style={{ background: p.color }} />;
    case "list":
      return (
        <ul className={cls}>
          {p.items.split(",").map((s, i) => (
            <li key={i}>{s.trim()}</li>
          ))}
        </ul>
      );
    case "link":
      // preview-only: block navigation so links stay inert inside the builder
      return (
        <a className={cls} href={p.href} onClick={(e) => e.preventDefault()}>
          {p.text}
        </a>
      );
    case "stat":
      return (
        <div className={cls}>
          <div>{p.value}</div>
          <div>{p.label}</div>
        </div>
      );
    case "rating":
      return (
        <div className={cls}>
          {"★".repeat(+p.value || 0)}
          {"☆".repeat(Math.max(0, (+p.max || 0) - (+p.value || 0)))}
        </div>
      );
    case "progress":
      return (
        <div className={cls}>
          <div
            style={{
              width: `${Math.min(100, Math.max(0, +p.value || 0))}%`,
              height: "100%",
              background: p.color || "#6366f1",
              borderRadius: "999px",
            }}
          />
        </div>
      );
    case "footer":
      return <p className={cls}>{p.text}</p>;
    case "toggle":
      return (
        <label className={cls}>
          <input type="checkbox" checked={p.on === "true"} readOnly />
          {p.label}
        </label>
      );
    default:
      return null;
  }
}

export {
  contentElements,
  defaultsFor,
  uid,
  assignClasses,
  defaultPos,
  clamp,
  boxesOverlap,
  findFreeSpot,
  TEXT_FLOW,
  posCss,
  computeResize,
  snapTo,
  elCss,
  renderElement,
};
