import { Readable } from "node:stream";
import { pipeline } from "node:stream/promises";
import { handler } from "../dist/server/index.js";

/**
 * Node.js HTTP request handler for the Vercel Build Output API v3 SSR function.
 * Bridges Node's IncomingMessage / ServerResponse to Effect UI's Web Fetch handler.
 */
export default async function vercelSsrHandler(req, res) {
  try {
    const protoHeader = req.headers["x-forwarded-proto"];
    const proto =
      (Array.isArray(protoHeader) ? protoHeader[0] : protoHeader)
        ?.split(",")[0]
        ?.trim() || "https";
    const hostHeader =
      req.headers["x-forwarded-host"] || req.headers.host || "www.luke.mn";
    const host = (Array.isArray(hostHeader) ? hostHeader[0] : hostHeader)
      .split(",")[0]
      .trim();
    const url = new URL(req.url || "/", `${proto}://${host}`);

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

    const setCookies =
      typeof response.headers.getSetCookie === "function"
        ? response.headers.getSetCookie()
        : [];
    response.headers.forEach((value, key) => {
      if (key.toLowerCase() === "set-cookie") return;
      res.setHeader(key, value);
    });
    if (setCookies.length > 0) {
      res.setHeader("set-cookie", setCookies);
    }

    if (method === "HEAD" || !response.body) {
      res.end();
      return;
    }

    await pipeline(Readable.fromWeb(response.body), res);
  } catch (error) {
    if (
      res.headersSent &&
      (error?.code === "ERR_STREAM_PREMATURE_CLOSE" ||
        error?.name === "AbortError")
    ) {
      res.destroy();
      return;
    }
    console.error("Unhandled Vercel SSR error:", error);
    if (!res.headersSent) {
      res.statusCode = 500;
      res.setHeader("Content-Type", "text/plain; charset=utf-8");
    }
    if (!res.writableEnded) {
      res.end("Internal Server Error");
    }
  }
}
