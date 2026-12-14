import { useState } from "react";
import UseLocalStorageDemo from "./demos/UseLocalStorageDemo.jsx";
import UseDebounceDemo from "./demos/UseDebounceDemo.jsx";
import SafeJsonParseDemo from "./demos/SafeJsonParseDemo.jsx";
import GroupByDemo from "./demos/GroupByDemo.jsx";
import { CardBuilder } from "@theking_slayer/react-toolkit/components";

const demos = [
  { key: "useLocalStorage", name: "useLocalStorage", ...UseLocalStorageDemo },
  { key: "useDebounce", name: "useDebounce", ...UseDebounceDemo },
  { key: "safeJsonParse", name: "safeJsonParse", ...SafeJsonParseDemo },
  { key: "groupBy", name: "groupBy", ...GroupByDemo },
];

const pages = [
  { key: "demos", name: "Demos" },
  { key: "builder", name: "Card Builder" },
];

async function copyText(text) {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    const ta = document.createElement("textarea");
    ta.value = text;
    ta.style.position = "fixed";
    ta.style.opacity = "0";
    document.body.appendChild(ta);
    ta.select();
    const ok = document.execCommand("copy");
    document.body.removeChild(ta);
    return ok;
  }
}

export default function App() {
  const [activePage, setActivePage] = useState("demos");
  const [activeKey, setActiveKey] = useState(demos[0].key);
  const [copied, setCopied] = useState(false);

  const activeDemo = demos.find((d) => d.key === activeKey);
  const ActiveDemo = activeDemo?.component;

  const handleCopy = async (code) => {
    const ok = await copyText(code);
    setCopied(ok);
    if (ok) setTimeout(() => setCopied(false), 1500);
  };

  return (
    <div style={styles.shell}>
      {/* Top: brand + horizontal page nav */}
      <header style={styles.nav}>
        <h1 style={styles.title}>react-developer-toolkit</h1>
        <nav style={styles.tabs}>
          {pages.map((p) => (
            <button
              key={p.key}
              onClick={() => setActivePage(p.key)}
              style={{
                ...styles.tab,
                ...(p.key === activePage ? styles.tabActive : {}),
              }}
            >
              {p.name}
            </button>
          ))}
        </nav>
      </header>

      {/* Horizontal demo sub-tabs (only on the Demos page) */}
      {activePage === "demos" && (
        <div style={styles.subTabs}>
          {demos.map((d) => (
            <button
              key={d.key}
              onClick={() => setActiveKey(d.key)}
              style={{
                ...styles.tab,
                ...(d.key === activeKey ? styles.tabActive : {}),
              }}
            >
              {d.name}
            </button>
          ))}
        </div>
      )}

      {/* Content below the nav */}
      <main style={styles.content}>
        {activePage === "demos" ? (
          <div style={styles.demoWrap}>
            <div style={styles.demoCard}>
              <h2 style={styles.demoTitle}>{activeDemo?.name || ""}</h2>
              {ActiveDemo && <ActiveDemo />}
            </div>

            {activeDemo && (
              <div style={styles.codeCard}>
                <div style={styles.codeHeader}>
                  <code style={styles.codeFile}>{activeDemo.file}</code>
                  <button
                    onClick={() => handleCopy(activeDemo.code)}
                    style={styles.copyBtn}
                  >
                    {copied ? "copied ✓" : "copy"}
                  </button>
                </div>
                <pre style={styles.codePre}>
                  <code>{activeDemo.code}</code>
                </pre>
              </div>
            )}
          </div>
        ) : (
          <CardBuilder />
        )}
      </main>
    </div>
  );
}

const styles = {
  shell: {
    display: "flex",
    flexDirection: "column",
    height: "100vh",
    overflow: "hidden",
    fontFamily: "system-ui, sans-serif",
    color: "#1a1a1a",
    background: "#fff",
  },
  nav: {
    display: "flex",
    alignItems: "center",
    gap: 16,
    flexShrink: 0,
    padding: "10px 16px",
    borderBottom: "1px solid #ddd",
    backgroundColor: "#fff",
  },
  title: { fontSize: 15, fontWeight: 700, margin: 0, whiteSpace: "nowrap" },
  tabs: {
    display: "flex",
    gap: 6,
    marginLeft: 8,
  },
  tab: {
    border: "1px solid #ccc",
    background: "#fff",
    borderRadius: 8,
    padding: "6px 14px",
    fontSize: 14,
    cursor: "pointer",
    fontFamily: "inherit",
  },
  tabActive: {
    border: "1px solid #6366f1",
    background: "#eef2ff",
    color: "#3730a3",
    fontWeight: 600,
  },
  subTabs: {
    display: "flex",
    gap: 6,
    flexShrink: 0,
    padding: "8px 16px",
    borderBottom: "1px solid #eee",
    backgroundColor: "#f6f8fa",
    overflowX: "auto",
  },
  content: {
    flex: 1,
    overflowY: "auto",
    padding: 20,
    boxSizing: "border-box",
    display: "flex",
    flexDirection: "column",
    minHeight: 0,
  },
  demoWrap: {
    display: "flex",
    flexDirection: "column",
    gap: 16,
    width: "100%",
  },
  demoCard: {
    border: "1px solid #ddd",
    borderRadius: 10,
    padding: 16,
    background: "#fff",
  },
  demoTitle: { fontSize: 16, margin: "0 0 12px" },
  codeCard: {
    border: "1px solid #ddd",
    borderRadius: 10,
    overflow: "hidden",
    background: "#0d1117",
    marginBottom: 12,
  },
  codeHeader: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    gap: 8,
    padding: "8px 12px",
    background: "#161b22",
    borderBottom: "1px solid #30363d",
  },
  codeFile: { color: "#8b949e", fontSize: 12, overflow: "hidden", textOverflow: "ellipsis" },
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
    maxHeight: 320,
    overflowY: "auto",
    color: "#e6edf3",
    fontSize: 13,
    lineHeight: 1.5,
  },
};