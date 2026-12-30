import { defineConfig } from "vitest/config";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";

const addressThatOwnsTheNotes = { host: "localhost", port: 7412, strictPort: true };

const radixDependenciesWithEsModules = [
  "react-remove-scroll",
  "react-remove-scroll-bar",
  "react-style-singleton",
  "use-callback-ref",
  "use-sidecar",
];

const dndKitPackages = ["accessibility", "core", "sortable", "utilities"];

export default defineConfig({
  plugins: [react(), tailwindcss()],
  resolve: {
    dedupe: ["react", "react-dom", "motion", "lucide-react"],
  },
  server: {
    ...addressThatOwnsTheNotes,
    fs: { allow: [".", "../c7one-dev"] },
  },
  preview: addressThatOwnsTheNotes,
  test: {
    environment: "jsdom",
    testTimeout: 20_000,
    alias: [
      { find: "react-compiler-runtime", replacement: "react/compiler-runtime" },
      ...radixDependenciesWithEsModules.map((name) => ({ find: new RegExp(`^${name}$`), replacement: `${name}/dist/es2015/index.js` })),
      ...dndKitPackages.map((name) => ({ find: `@dnd-kit/${name}`, replacement: `@dnd-kit/${name}/dist/${name}.esm.js` })),
    ],
    server: { deps: { inline: [/c7one-dev/] } },
  },
});
