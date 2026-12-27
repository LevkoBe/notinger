import { defineConfig } from "vitest/config";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";

const addressThatOwnsTheNotes = { host: "localhost", port: 7412, strictPort: true };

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
    alias: { "react-compiler-runtime": "react/compiler-runtime" },
    server: { deps: { inline: [/c7one-dev/] } },
  },
});
