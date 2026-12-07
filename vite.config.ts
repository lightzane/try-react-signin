import react from "@vitejs/plugin-react";
import { fileURLToPath } from "node:url";
import { defineConfig } from "vite";

import tailwindcss from "@tailwindcss/vite";

// https://vite.dev/config/
export default defineConfig(({ mode }) => {
  const isGhPages = mode === "gh-pages";

  return {
    // Only the gh-pages CI build (pnpm build:pages) serves from a subpath —
    // local dev/build/preview stay at root.
    base: isGhPages ? "/try-react-signin/" : "/",
    plugins: [react(), tailwindcss()],
    resolve: {
      alias: {
        "@": fileURLToPath(new URL("./src", import.meta.url)),
      },
    },
  };
});
