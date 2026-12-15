import { useState, useRef, useEffect, Fragment, forwardRef } from "react";

export function hsvToRgb(h, s, v) {
  const i = Math.floor(h * 6);
  const f = h * 6 - i;
  const p = v * (1 - s);
  const q = v * (1 - f * s);
  const t = v * (1 - (1 - f) * s);
  const mod = i % 6;
  const r = [v, q, p, p, t, v][mod];
  const g = [t, v, v, q, p, p][mod];
  const b = [p, p, t, v, v, q][mod];
  return {
    r: Math.round(r * 255),
    g: Math.round(g * 255),
    b: Math.round(b * 255),
  };
}

export function rgbToHsv(r, g, b) {
  r /= 255; g /= 255; b /= 255;
  const max = Math.max(r, g, b), min = Math.min(r, g, b);
  const d = max - min;
  let h = 0;
  if (d !== 0) {
    if (max === r) h = (g - b) / d + (g < b ? 6 : 0);
    else if (max === g) h = (b - r) / d + 2;
    else h = (r - g) / d + 4;
    h /= 6;
  }
  const s = max === 0 ? 0 : d / max;
  const v = max;
  return { h, s, v };
}

export function hexToRgb(hex) {
  const m = hex.replace("#", "").match(/.{2}/g);
  if (!m || m.length < 3) return null;
  return { r: parseInt(m[0], 16), g: parseInt(m[1], 16), b: parseInt(m[2], 16) };
}

export function rgbToHex(r, g, b) {
  return "#" + [r, g, b].map(x => x.toString(16).padStart(2, "0")).join("");
}

export function parseColor(str) {
  const hex = str.trim().startsWith("#") ? str.trim() : "#" + str.trim();
  if (!/^#[0-9a-fA-F]{6}([0-9a-fA-F]{2})?$/.test(hex)) return null;
  return hexToRgb(hex);
}

const styles = {
  overlay: {
    position: "fixed",
    inset: 0,
    background: "rgba(0,0,0,0.3)",
    zIndex: 1000,
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
  },
  panel: {
    background: "#fff",
    borderRadius: 10,
    boxShadow: "0 10px 40px rgba(0,0,0,0.2)",
    padding: 16,
    width: 320,
    fontFamily: "system-ui, sans-serif",
    userSelect: "none",
  },
  header: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 12,
    fontWeight: 600,
    fontSize: 14,
  },
  closeBtn: {
    background: "none",
    border: "none",
    fontSize: 18,
    cursor: "pointer",
    color: "#666",
    lineHeight: 1,
    padding: 0,
  },
  satBox: {
    position: "relative",
    width: 260,
    height: 180,
    borderRadius: 6,
    cursor: "crosshair",
    background: "linear-gradient(to right, #fff, #f00)",
  },
  satOverlay: {
    position: "absolute",
    inset: 0,
    borderRadius: 6,
    background: "linear-gradient(to top, #000, transparent)",
  },
  satHandle: {
    position: "absolute",
    width: 14,
    height: 14,
    border: "2px solid #fff",
    borderRadius: "50%",
    boxShadow: "0 0 0 1px #000, 0 0 4px rgba(0,0,0,0.5)",
    transform: "translate(-50%, -50%)",
    pointerEvents: "none",
  },
  hueSlider: {
    position: "relative",
    width: 260,
    height: 16,
    marginTop: 10,
    borderRadius: 8,
    cursor: "pointer",
    background: "linear-gradient(to right, #f00, #ff0, #0f0, #0ff, #00f, #f0f, #f00)",
  },
  hueHandle: {
    position: "absolute",
    top: -4,
    width: 24,
    height: 24,
    border: "2px solid #fff",
    borderRadius: "50%",
    boxShadow: "0 0 0 1px #000, 0 0 4px rgba(0,0,0,0.5)",
    transform: "translateX(-50%)",
    pointerEvents: "none",
  },
  alphaSlider: {
    position: "relative",
    width: 260,
    height: 16,
    marginTop: 10,
    borderRadius: 8,
    cursor: "pointer",
    background: "repeating-conic-gradient(#ccc 0 25%, transparent 0 50%) 50%/20px 20px",
  },
  alphaOverlay: {
    position: "absolute",
    inset: 0,
    borderRadius: 8,
  },
  alphaHandle: {
    position: "absolute",
    top: -4,
    width: 24,
    height: 24,
    border: "2px solid #fff",
    borderRadius: "50%",
    boxShadow: "0 0 0 1px #000, 0 0 4px rgba(0,0,0,0.5)",
    transform: "translateX(-50%)",
    pointerEvents: "none",
  },
  previewRow: {
    display: "flex",
    alignItems: "center",
    gap: 12,
    marginTop: 14,
  },
  previewBox: {
    width: 48,
    height: 36,
    borderRadius: 6,
    border: "1px solid #ddd",
    background: "repeating-conic-gradient(#ccc 0 25%, transparent 0 50%) 50%/20px 20px",
  },
  hexInput: {
    flex: 1,
    padding: "8px 12px",
    borderRadius: 6,
    border: "1px solid #ccc",
    fontSize: 13,
    fontFamily: "monospace",
    textTransform: "uppercase",
    boxSizing: "border-box",
  },
  actions: {
    display: "flex",
    justifyContent: "flex-end",
    gap: 8,
    marginTop: 14,
  },
  btn: {
    padding: "8px 16px",
    borderRadius: 6,
    border: "1px solid #ccc",
    background: "#fff",
    cursor: "pointer",
    fontSize: 13,
    fontFamily: "inherit",
  },
  btnPrimary: {
    background: "#6366f1",
    color: "#fff",
    borderColor: "#6366f1",
  },
};

const ColorPickerPanel = forwardRef(function ColorPickerPanel({ color, onChange, onClose }, ref) {
  const [hsv, setHsv] = useState(() => {
    const rgb = parseColor(color);
    return rgb ? rgbToHsv(rgb.r, rgb.g, rgb.b) : { h: 0, s: 1, v: 1 };
  });
  const [alpha, setAlpha] = useState(() => {
    const m = color.match(/^#[0-9a-fA-F]{6}([0-9a-fA-F]{2})?$/);
    return m && m[1] ? parseInt(m[1], 16) / 255 : 1;
  });
  const satBoxRef = useRef(null);
  const hueSliderRef = useRef(null);
  const alphaSliderRef = useRef(null);
  const [dragging, setDragging] = useState(null);

  useEffect(() => {
    const rgb = parseColor(color);
    if (rgb) setHsv(rgbToHsv(rgb.r, rgb.g, rgb.b));
    const m = color.match(/^#[0-9a-fA-F]{6}([0-9a-fA-F]{2})?$/);
    setAlpha(m && m[1] ? parseInt(m[1], 16) / 255 : 1);
  }, [color]);

  const rgb = hsvToRgb(hsv.h, hsv.s, hsv.v);
  const hex = rgbToHex(rgb.r, rgb.g, rgb.b);
  const hueColor = hsvToRgb(hsv.h, 1, 1);
  const satBoxBg = `linear-gradient(to right, #fff, rgb(${hueColor.r}, ${hueColor.g}, ${hueColor.b}))`;

  const updateFromSatBox = (e) => {
    const rect = satBoxRef.current.getBoundingClientRect();
    const x = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
    const y = Math.max(0, Math.min(1, (e.clientY - rect.top) / rect.height));
    setHsv(prev => ({ ...prev, s: x, v: 1 - y }));
  };

  const updateFromHueSlider = (e) => {
    const rect = hueSliderRef.current.getBoundingClientRect();
    const x = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
    setHsv(prev => ({ ...prev, h: x }));
  };

  const updateFromAlphaSlider = (e) => {
    const rect = alphaSliderRef.current.getBoundingClientRect();
    const x = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
    setAlpha(x);
  };

  const onMouseDown = (type) => (e) => {
    e.preventDefault();
    setDragging(type);
    if (type === "sat") updateFromSatBox(e);
    else if (type === "hue") updateFromHueSlider(e);
    else if (type === "alpha") updateFromAlphaSlider(e);
  };

  useEffect(() => {
    if (!dragging) return;
    const onMove = (e) => {
      if (dragging === "sat") updateFromSatBox(e);
      else if (dragging === "hue") updateFromHueSlider(e);
      else if (dragging === "alpha") updateFromAlphaSlider(e);
    };
    const onUp = () => setDragging(null);
    window.addEventListener("mousemove", onMove);
    window.addEventListener("mouseup", onUp);
    return () => {
      window.removeEventListener("mousemove", onMove);
      window.removeEventListener("mouseup", onUp);
    };
  }, [dragging]);

  const handleHexChange = (e) => {
    const val = e.target.value.toUpperCase();
    if (/^#[0-9A-F]{6,8}$/.test(val)) {
      const rgb = parseColor(val);
      if (rgb) setHsv(rgbToHsv(rgb.r, rgb.g, rgb.b));
      // parse alpha if present (8 digits = #RRGGBBAA)
      if (val.length === 9) {
        const a = parseInt(val.slice(7), 16) / 255;
        setAlpha(a);
      }
    }
  };

  const handleHexBlur = () => {
    const hexWithAlpha = alpha < 1 ? hex + Math.round(alpha * 255).toString(16).padStart(2, "0") : hex;
    onChange(hexWithAlpha);
    onClose();
  };

  const satHandleStyle = { ...styles.satHandle, left: `${hsv.s * 100}%`, top: `${(1 - hsv.v) * 100}%` };
  const hueHandleStyle = { ...styles.hueHandle, left: `${hsv.h * 100}%` };
  const alphaHandleStyle = { ...styles.alphaHandle, left: `${alpha * 100}%` };
  const alphaOverlayStyle = { ...styles.alphaOverlay, background: `linear-gradient(to right, transparent, ${hex})` };
  const hexWithAlpha = alpha < 1 ? hex + Math.round(alpha * 255).toString(16).padStart(2, "0") : hex;
  const previewStyle = { ...styles.previewBox, background: `linear-gradient(90deg, ${hexWithAlpha} ${alpha * 100}%, transparent ${alpha * 100}%), repeating-conic-gradient(#ccc 0 25%, transparent 0 50%) 50%/20px 20px` };

  return (
    <div style={styles.overlay}>
      <div
        ref={ref}
        style={styles.panel}
        onMouseDown={e => e.stopPropagation()}
        onClick={e => e.stopPropagation()}
      >
        <div style={styles.header}>
          <span>Color Picker</span>
          <button style={styles.closeBtn} onClick={onClose}>×</button>
        </div>
        <div ref={satBoxRef} style={{ ...styles.satBox, background: satBoxBg }} onMouseDown={e => onMouseDown("sat")(e)}>
          <div style={styles.satOverlay} />
          <div style={satHandleStyle} />
        </div>
        <div ref={hueSliderRef} style={styles.hueSlider} onMouseDown={e => onMouseDown("hue")(e)}>
          <div style={hueHandleStyle} />
        </div>
        <div ref={alphaSliderRef} style={styles.alphaSlider} onMouseDown={e => onMouseDown("alpha")(e)}>
          <div style={alphaOverlayStyle} />
          <div style={alphaHandleStyle} />
        </div>
        <div style={styles.previewRow}>
          <div style={previewStyle} />
          <input
            style={styles.hexInput}
            value={hex}
            onChange={handleHexChange}
            onBlur={handleHexBlur}
            autoFocus
          />
        </div>
        <div style={styles.actions}>
          <button style={styles.btn} onClick={(e) => { e.stopPropagation(); onClose(); }}>Cancel</button>
          <button style={{ ...styles.btn, ...styles.btnPrimary }} onClick={(e) => { e.stopPropagation(); const hexWithAlpha = alpha < 1 ? hex + Math.round(alpha * 255).toString(16).padStart(2, "0") : hex; onChange(hexWithAlpha); onClose(); }}>OK</button>
        </div>
      </div>
    </div>
  );
});

export default function ColorPicker({ value, onChange, size = 32 }) {
  const [open, setOpen] = useState(false);
  const btnRef = useRef(null);
  const panelRef = useRef(null);

  useEffect(() => {
    if (!open) return;
    const onClick = (e) => {
      if (panelRef.current && !panelRef.current.contains(e.target) && btnRef.current && !btnRef.current.contains(e.target)) {
        setOpen(false);
      }
    };
    document.addEventListener("mousedown", onClick);
    return () => document.removeEventListener("mousedown", onClick);
  }, [open]);

  const rgb = parseColor(value);
  const aMatch = value.match(/^#[0-9a-fA-F]{6}([0-9a-fA-F]{2})$/);
  const a = aMatch && aMatch[1] ? parseInt(aMatch[1], 16) / 255 : 1;
  const bg = rgb ? `rgba(${rgb.r}, ${rgb.g}, ${rgb.b}, ${a})` : value;

  return (
    <Fragment>
      <button
        ref={btnRef}
        style={{
          width: size,
          height: size,
          padding: 2,
          border: "1px solid #ccc",
          borderRadius: 6,
          cursor: "pointer",
          background: `linear-gradient(${bg}, ${bg}), repeating-conic-gradient(#ccc 0 25%, transparent 0 50%) 50%/20px 20px`,
          boxSizing: "border-box",
        }}
        onClick={(e) => { e.stopPropagation(); setOpen(true); }}
        aria-label="Open color picker"
      />
      {open && (
        <ColorPickerPanel
          ref={panelRef}
          color={value}
          onChange={onChange}
          onClose={() => setOpen(false)}
        />
      )}
    </Fragment>
  );
}