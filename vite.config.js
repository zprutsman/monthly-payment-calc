import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

// The calculator ships as ONE self-contained script with a fixed name
// (build/calculator.js) so the embed code on the website never has to change.
// Styles are bundled inside the script and injected into a Shadow DOM.
export default defineConfig(({ mode }) => ({
  plugins: [react()],
  define: {
    // Library builds don't replace this automatically; React needs it.
    "process.env.NODE_ENV": JSON.stringify(
      mode === "production" ? "production" : "development"
    ),
  },
  server: {
    open: "/dev.html",
  },
  build: {
    outDir: "build",
    emptyOutDir: true,
    lib: {
      entry: "src/embed.jsx",
      name: "MortgageCalculator",
      formats: ["iife"],
      fileName: () => "calculator.js",
    },
  },
  test: {
    environment: "jsdom",
  },
}));
