// @lovable.dev/vite-tanstack-config already includes the required TanStack Start plugins.
import { defineConfig } from "@lovable.dev/vite-tanstack-config";

// GitHub Pages serves this project from a repository subpath.
// Vercel serves it from the domain root, so its assets must use "/".
const base = process.env["VERCEL"] ? "/" : "/screenshot-perfect/";

export default defineConfig({
  tanstackStart: {
    spa: {
      enabled: true,
    },
    server: { entry: "server" },
  },
  vite: {
    base,
  },
});
