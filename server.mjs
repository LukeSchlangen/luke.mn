import * as fs from "node:fs";
import * as http from "node:http";
import * as path from "node:path";
import { Readable } from "node:stream";
import { fileURLToPath } from "node:url";
import { dispose, handler } from "./dist/server/index.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const clientDir = path.resolve(__dirname, "dist/client");
const port = Number(process.env.PORT || 3000);
const hostname = process.env.HOSTNAME || "0.0.0.0";

const MIME_TYPES = {
  ".css": "text/css; charset=utf-8",
  ".gif": "image/gif",
  ".html": "text/html; charset=utf-8",
  ".ico": "image/x-icon",
  ".jpeg": "image/jpeg",
  ".jpg": "image/jpeg",
  ".js": "text/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".mjs": "text/javascript; charset=utf-8",
  ".png": "image/png",
  ".svg": "image/svg+xml",
  ".txt": "text/plain; charset=utf-8",
  ".webp": "image/webp",
  ".woff": "font/woff",
  ".woff2": "font/woff2",
  ".xml": "application/xml; charset=utf-8",
};

function tryResolveStaticFile(pathname) {
  let decoded;
  try {
    decoded = decodeURIComponent(pathname);
  } catch {
    return null;
  }
  const relative = decoded.replace(/^\/+/, "");
  if (!relative) return null;
  const resolved = path.resolve(clientDir, relative);
  if (!resolved.startsWith(clientDir + path.sep)) return null;
  try {
    const stat = fs.statSync(resolved);
    if (stat.isFile()) return resolved;
  } catch {
    return null;
  }
  return null;
}

const server = http.createServer(async (req, res) => {
  try {
    const host = req.headers.host || `localhost:${port}`;
    const url = new URL(req.url || "/", `http://${host}`);

    if (req.method === "GET" || req.method === "HEAD") {
      const staticFile = tryResolveStaticFile(url.pathname);
      if (staticFile) {
        const ext = path.extname(staticFile).toLowerCase();
        const contentType = MIME_TYPES[ext] || "application/octet-stream";
        const isImmutableAsset = url.pathname.startsWith("/assets/");
        res.statusCode = 200;
        res.setHeader("Content-Type", contentType);
        res.setHeader(
          "Cache-Control",
          isImmutableAsset
            ? "public, max-age=31536000, immutable"
            : "public, max-age=3600",
        );
        if (req.method === "HEAD") {
          res.end();
          return;
        }
        fs.createReadStream(staticFile).pipe(res);
        return;
      }
    }

    const headers = new Headers();
    for (const [key, value] of Object.entries(req.headers)) {
      if (value === undefined) continue;
      if (Array.isArray(value)) {
        for (const v of value) headers.append(key, v);
      } else {
        headers.set(key, value);
      }
    }

    const method = req.method || "GET";
    const init = { method, headers };
    if (method !== "GET" && method !== "HEAD") {
      init.body = Readable.toWeb(req);
      init.duplex = "half";
    }

    const response = await handler(new Request(url, init));
    res.statusCode = response.status;
    response.headers.forEach((value, key) => {
      res.setHeader(key, value);
    });

    if (req.method === "HEAD" || !response.body) {
      res.end();
      return;
    }

    Readable.fromWeb(response.body).pipe(res);
  } catch (error) {
    console.error("Unhandled server error:", error);
    if (!res.headersSent) {
      res.statusCode = 500;
      res.setHeader("Content-Type", "text/plain; charset=utf-8");
    }
    res.end("Internal Server Error");
  }
});

server.listen(port, hostname, () => {
  console.log(`luke.mn Effect UI server listening on http://${hostname}:${port}`);
});

async function shutdown() {
  server.close();
  await dispose();
  process.exit(0);
}

process.on("SIGINT", shutdown);
process.on("SIGTERM", shutdown);
