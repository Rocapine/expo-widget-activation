import { defineConfig } from "tsup";

export default defineConfig({
  entry: ["src/index.ts", "src/video.tsx"],
  format: ["cjs", "esm"],
  dts: true,
  sourcemap: true,
  clean: true,
  target: "es2020",
  external: [
    "react",
    "react-native",
    "expo",
    "expo-modules-core",
    "expo-video",
  ],
});
