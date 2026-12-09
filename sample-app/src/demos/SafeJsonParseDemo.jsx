import { useState } from "react";
import { safeJsonParse } from "@theking_slayer/react-toolkit";
import code from "../../../packages/react-toolkit/src/utils/safeJsonParse.js?raw";

function Demo() {
  const [text, setText] = useState("");
  return (
    <div>
      <input
        aria-label="json input"
        value={text}
        onChange={(e) => setText(e.target.value)}
        placeholder='try {"a":1} or "not json"'
        style={{ width: "100%", marginBottom: 8 }}
      />
      <p>
        result: <code>{JSON.stringify(safeJsonParse(text, null))}</code>
      </p>
    </div>
  );
}

export default {
  component: Demo,
  code,
  file: "packages/react-toolkit/src/utils/safeJsonParse.js",
};
