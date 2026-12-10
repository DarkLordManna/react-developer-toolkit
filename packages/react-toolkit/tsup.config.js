import { defineConfig } from "tsup";

export default defineConfig({
  entry: [
    "src/index.js",
    "src/utils/index.js",
    "src/hooks/index.js",
    "src/components/index.js",
  ],
  format: ["esm"],
  dts: false,
  clean: true,
  sourcemap: true,
  splitting: false,
  minify: false,
  esbuildOptions(options) {
    options.jsx = "automatic";
  },
});
