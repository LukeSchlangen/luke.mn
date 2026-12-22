import tailwindcss from "@tailwindcss/vite";
import { DevToolsVite } from "@effect/ui-devtools/node";
import * as HtmlServerVite from "effect/ui/html/HtmlServerVite";
import { defineConfig } from "vite";

export default defineConfig({
  plugins: [
    tailwindcss(),
    DevToolsVite.plugin(),
    HtmlServerVite.plugin({
      entry: "/src/entry.server.ts",
      origin: "https://www.luke.mn",
      serverOutDir: "dist/server",
    }),
  ],
  build: {
    outDir: "dist/client",
  },
});
