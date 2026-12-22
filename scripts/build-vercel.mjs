import { execFileSync } from "node:child_process";
import * as fs from "node:fs";
import * as path from "node:path";
import { fileURLToPath } from "node:url";
import { build } from "vite";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, "..");
const clientDistDir = path.resolve(rootDir, "dist/client");
const outputDir = path.resolve(rootDir, ".vercel/output");
const staticDir = path.resolve(outputDir, "static");
const funcDir = path.resolve(outputDir, "functions/ssr.func");

// 1. Run standard Vite client + Effect UI SSR build
const viteBin = path.resolve(rootDir, "node_modules/vite/bin/vite.js");
execFileSync(process.execPath, [viteBin, "build"], {
  cwd: rootDir,
  stdio: "inherit",
});

// 2. Clean and recreate .vercel/output (preserving sibling .vercel/project.json if present)
fs.rmSync(outputDir, { recursive: true, force: true });
fs.mkdirSync(staticDir, { recursive: true });
fs.mkdirSync(funcDir, { recursive: true });

// 3. Copy built static assets & public files to .vercel/output/static
fs.cpSync(clientDistDir, staticDir, { recursive: true });

// 4. Bundle the SSR serverless function as a self-contained ESM module in production mode
await build({
  configFile: false,
  root: rootDir,
  publicDir: false,
  mode: "production",
  resolve: {
    conditions: ["production", "node", "import"],
  },
  ssr: {
    noExternal: true,
    target: "node",
    resolve: {
      conditions: ["production", "node", "import"],
    },
  },
  build: {
    ssr: path.resolve(rootDir, "scripts/vercel-entry.mjs"),
    outDir: funcDir,
    emptyOutDir: true,
    minify: false,
    rolldownOptions: {
      output: {
        entryFileNames: "index.mjs",
        format: "es",
        codeSplitting: false,
      },
    },
  },
});

// 5. Write Vercel Node.js function metadata
fs.writeFileSync(
  path.join(funcDir, "package.json"),
  JSON.stringify({ type: "module" }, null, 2) + "\n",
);

fs.writeFileSync(
  path.join(funcDir, ".vc-config.json"),
  JSON.stringify(
    {
      runtime: "nodejs22.x",
      handler: "index.mjs",
      launcherType: "Nodejs",
      shouldAddHelpers: false,
      supportsResponseStreaming: true,
    },
    null,
    2,
  ) + "\n",
);

// 6. Write Vercel Build Output API v3 routing config
fs.writeFileSync(
  path.join(outputDir, "config.json"),
  JSON.stringify(
    {
      version: 3,
      routes: [
        {
          src: "^/assets/(.*)$",
          headers: {
            "Cache-Control": "public, max-age=31536000, immutable",
          },
          continue: true,
        },
        {
          handle: "filesystem",
        },
        {
          src: "/(.*)",
          dest: "/ssr",
        },
      ],
    },
    null,
    2,
  ) + "\n",
);

console.log("Vercel Build Output API v3 bundle written to .vercel/output");
