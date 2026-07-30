import { defineConfig } from "vite";
import { fileURLToPath } from "node:url";

// Multi-page build: the storefront lives at /reset/ (reset/index.html).
// `base` is configurable for subpath hosts (e.g. project GitHub Pages at
// /elena-web/): set VITE_BASE=/elena-web/ at build time. Defaults to root, which
// is correct for a root-domain host (Netlify/Cloudflare/user Pages site) and
// for local dev/preview/tests. Internal links are relative + BASE_URL-aware so
// they follow whatever base is set.
export default defineConfig({
  base: process.env.VITE_BASE || "/",
  build: {
    rollupOptions: {
      input: {
        main: fileURLToPath(new URL("./index.html", import.meta.url)),
        reset: fileURLToPath(new URL("./reset/index.html", import.meta.url)),
      },
    },
  },
});
