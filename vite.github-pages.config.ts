import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";

export default defineConfig({
  base: process.env.GITHUB_PAGES_BASE_PATH ?? "./",
  build: {
    emptyOutDir: true,
    outDir: "../dist-github-pages",
  },
  plugins: [react()],
  publicDir: "../public",
  root: "github-pages",
});
