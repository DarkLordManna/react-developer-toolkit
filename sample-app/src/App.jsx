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
      {/* Left: page tabs */}
      <aside style={styles.left}>
        <h1 style={styles.title}>react-developer-toolkit</h1>
        <ul style={styles.list}>
          {pages.map((p) => (
            <li key={p.key}>
              <button
                onClick={() => setActivePage(p.key)}
                style={{
                  ...styles.listBtn,
                  ...(p.key === activePage ? styles.listBtnActive : {}),
                }}
              >
                {p.name}
              </button>
            </li>
          ))}
        </ul>

        {activePage === "demos" && (
          <ul style={{ ...styles.list, marginTop: 8 }}>
            {demos.map((d) => (
              <li key={d.key}>
                <button
                  onClick={() => setActiveKey(d.key)}
                  style={{
                    ...styles.listBtn,
                    ...(d.key === activeKey ? styles.listBtnActive : {}),
                  }}
                >
                  {d.name}
                </button>
              </li>
            ))}
          </ul>
        )}
      </aside>

      {/* Right: live component + code */}
      <section style={styles.right}>
        {activePage === "demos" ? (
          <>
            <div style={styles.demoCard}>
              <h2 style={styles.demoTitle}>{activeDemo?.name || ""}</h2>
              {ActiveDemo && <ActiveDemo />}
            </div>

            <div style={{ ...styles.codeCard, ...(activeDemo ? {} : { display: "none" }) }}>
              <div style={styles.codeHeader}>
                <code style={styles.codeFile}>{activeDemo?.file || ""}</code>
                <button onClick={() => handleCopy(activeDemo?.code)} style={styles.copyBtn}>
                  {copied ? "copied ✓" : "copy"}
                </button>
              </div>
              <pre style={styles.codePre}>
                <code>{activeDemo?.code || ""}</code>
              </pre>
            </div>
          </>
        ) : (
          <div style={{ height: "100%", width: "100%", padding: 0 }}>
            <CardBuilder />
          </div>
        )}
      </section>
    </div>
  );
}

const styles = {
  shell: {
    display: "flex",
    height: "100vh",
    fontFamily: "system-ui, sans-serif",
    color: "#1a1a1a",
  },
  left: {
    width: "220px",
    flexShrink: 0,
    borderRight: "1px solid #ddd",
    padding: "16px",
    boxSizing: "border-box",
    overflowY: "auto",
    backgroundColor: "#f6f8fa",
  },
  title: { fontSize: 15, fontWeight: 700, margin: "0 0 16px", wordBreak: "break-word" },
  list: { listStyle: "none", margin: 0, padding: 0, display: "flex", flexDirection: "column", gap: 6 },
  listBtn: {
    width: "100%",
    textAlign: "left",
    borderWidth: 1,
    borderStyle: "solid",
    borderColor: "#ccc",
    background: "#fff",
    borderRadius: 8,
    padding: "10px 12px",
    fontSize: 14,
    cursor: "pointer",
    fontFamily: "inherit",
  },
  listBtnActive: { background: "#eef2ff", borderColor: "#6366f1", fontWeight: 600 },
  right: { flex: 1, overflowY: "auto", padding: 20, boxSizing: "border-box" },
  demoCard: {
    border: "1px solid #ddd",
    borderRadius: 10,
    padding: 16,
    marginBottom: 16,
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