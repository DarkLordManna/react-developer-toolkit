import { groupBy } from "@theking_slayer/react-toolkit";
import code from "../../../packages/react-toolkit/src/utils/groupBy.js?raw";

const fruits = ["apple", "banana", "cherry", "date", "elderberry", "fig"];
const byLength = groupBy(fruits, (f) => (f.length > 4 ? "long" : "short"));

function Demo() {
  return (
    <div>
      <p style={{ marginBottom: 8 }}>{fruits.join(", ")} — grouped by length (&gt;4 = long)</p>
      {Object.entries(byLength).map(([key, arr]) => (
        <p key={key}>
          <strong>{key}:</strong> {arr.join(", ")}
        </p>
      ))}
    </div>
  );
}

export default {
  component: Demo,
  code,
  file: "packages/react-toolkit/src/utils/groupBy.js",
};
