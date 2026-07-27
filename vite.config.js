import { defineConfig } from "vite";
import { fileURLToPath } from "node:url";

// Multi-page build: the storefront lives at /reset/ (reset/index.html).
export default defineConfig({
  build: {
    rollupOptions: {
      input: {
        main: fileURLToPath(new URL("./index.html", import.meta.url)),
        reset: fileURLToPath(new URL("./reset/index.html", import.meta.url)),
      },
    },
  },
});
