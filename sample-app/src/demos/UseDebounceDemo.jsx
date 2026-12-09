import { useState } from "react";
import { useDebounce } from "@theking_slayer/react-toolkit";
import code from "../../../packages/react-toolkit/src/hooks/useDebounce.js?raw";

function Demo() {
  const [input, setInput] = useState("");
  const [debounced, , isDebouncing] = useDebounce(input, 500);
  return (
    <div>
      <input
        aria-label="debounced input"
        value={input}
        onChange={(e) => setInput(e.target.value)}
        placeholder="type something…"
        style={{ width: "100%", marginBottom: 8 }}
      />
      <p>
        {isDebouncing
          ? "debouncing…"
          : `debounced value: "${debounced}"`}
      </p>
    </div>
  );
}

export default {
  component: Demo,
  code,
  file: "packages/react-toolkit/src/hooks/useDebounce.js",
};
