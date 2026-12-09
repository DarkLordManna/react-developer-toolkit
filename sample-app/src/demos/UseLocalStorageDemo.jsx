import { useLocalStorage } from "@theking_slayer/react-toolkit";
import code from "../../../packages/react-toolkit/src/hooks/useLocalStorage.js?raw";

function Demo() {
  const [count, setCount] = useLocalStorage("demo-count", 0);
  return (
    <div>
      <p style={{ marginBottom: 8 }}>
        Clicks (persisted in localStorage): <strong>{count}</strong>
      </p>
      <button onClick={() => setCount(count + 1)}>increment</button>{" "}
      <button onClick={() => setCount(0)}>reset</button>
    </div>
  );
}

export default {
  component: Demo,
  code,
  file: "packages/react-toolkit/src/hooks/useLocalStorage.js",
};
