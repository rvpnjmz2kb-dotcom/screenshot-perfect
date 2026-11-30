// @lovable.dev/vite-tanstack-config already includes the required TanStack Start plugins.
import { defineConfig } from "@lovable.dev/vite-tanstack-config";

export default defineConfig({
  tanstackStart: {
    // Build Kyven as a static SPA so it can be previewed on GitHub Pages.
    spa: {
      enabled: true,
    },
    server: { entry: "server" },
  },
  vite: {
    base: "/screenshot-perfect/",
  },
});
