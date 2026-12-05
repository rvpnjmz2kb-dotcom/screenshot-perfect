// @lovable.dev/vite-tanstack-config already includes the required TanStack Start plugins.
import { defineConfig } from "@lovable.dev/vite-tanstack-config";
import { nitro } from "nitro/vite";

// GitHub Pages serves this project from a repository subpath.
// Vercel serves it from the domain root and needs Nitro server output.
const isVercel = Boolean(process.env["VERCEL"]);
const base = isVercel ? "/" : "/screenshot-perfect/";

export default defineConfig({
  tanstackStart: {
    spa: {
      enabled: true,
    },
    server: { entry: "server" },
  },
  vite: {
    base,
    plugins: isVercel ? [nitro()] : [],
  },
});
