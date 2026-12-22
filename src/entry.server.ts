import { Layer } from "effect";
import { HttpRouter, HttpServerResponse } from "effect/http";
import { layerHttp } from "effect/ui/html/HtmlServerHttp";
import { document } from "virtual:effect/ui/document";
import { App } from "./components/App.ts";
import { getSnapshot, getSnapshotDates } from "./data/trending/data.ts";
import { AppRoute, resolveAppRoute } from "./routes.ts";
import { SITE_BASE_URL } from "./utils/metadata.ts";
import { QUIZ_TOPIC_SLUGS } from "./utils/path-parser.ts";
import { SHORT_LINKS } from "./utils/short-links.ts";

function buildRobotsTxt(): string {
  return [
    "User-agent: *",
    "Allow: /",
    `Sitemap: ${SITE_BASE_URL}/sitemap.xml`,
    "",
  ].join("\n");
}

function escapeXml(value: string): string {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&apos;");
}

function buildSitemapXml(): string {
  const staticRoutes = [
    "",
    "/faq",
    "/deploy",
    "/links",
    "/qr",
    "/quiz",
    "/trending",
    "/trending/history",
  ];

  const entries: Array<{
    loc: string;
    lastmod?: string;
    changefreq: string;
    priority: string;
  }> = [
    ...staticRoutes.map((route) => ({
      loc: `${SITE_BASE_URL}${route}`,
      changefreq: route.startsWith("/trending") ? "daily" : "weekly",
      priority: route === "" ? "1.0" : "0.8",
    })),
    ...QUIZ_TOPIC_SLUGS.map((slug) => ({
      loc: `${SITE_BASE_URL}/quiz/${slug}`,
      changefreq: "weekly",
      priority: "0.7",
    })),
    ...getSnapshotDates().map((date) => ({
      loc: `${SITE_BASE_URL}/trending/${date}`,
      lastmod: `${date}T00:00:00.000Z`,
      changefreq: "monthly",
      priority: "0.6",
    })),
  ];

  const urls = entries
    .map((entry) => {
      const lastmod = entry.lastmod
        ? `\n    <lastmod>${escapeXml(entry.lastmod)}</lastmod>`
        : "";
      return `  <url>\n    <loc>${escapeXml(entry.loc)}</loc>${lastmod}\n    <changefreq>${entry.changefreq}</changefreq>\n    <priority>${entry.priority}</priority>\n  </url>`;
    })
    .join("\n");

  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`;
}

const RobotsRoute = HttpRouter.add(
  "GET",
  "/robots.txt",
  HttpServerResponse.text(buildRobotsTxt(), {
    contentType: "text/plain; charset=utf-8",
  }),
);

const SitemapRoute = HttpRouter.add(
  "GET",
  "/sitemap.xml",
  HttpServerResponse.text(buildSitemapXml(), {
    contentType: "application/xml; charset=utf-8",
  }),
);

const ShortLinkRoutes = Object.entries(SHORT_LINKS).map(([shortId, targetUrl]) =>
  HttpRouter.add(
    "GET",
    `/${shortId}` as `/${string}`,
    HttpServerResponse.redirect(targetUrl, { status: 307 }),
  ),
);

const Pages = layerHttp(App, {
  routes: AppRoute,
  base: import.meta.env.BASE_URL,
  document,
  budget: "300 millis",
  status: (route) => {
    const resolved = resolveAppRoute(route);
    if (resolved.kind === "not-found") return 404;
    if (
      resolved.kind === "trending" &&
      resolved.mode === "snapshot" &&
      resolved.snapshotDate &&
      !getSnapshot(resolved.snapshotDate)
    ) {
      return 404;
    }
    return 200;
  },
});

export const prerender: ReadonlyArray<string> = [];

export default Layer.mergeAll(
  RobotsRoute,
  SitemapRoute,
  ...ShortLinkRoutes,
  Pages,
);
