import { Schema } from "effect";
import { Html } from "effect/ui/html";
import { CopyLinkIcon } from "../components/CopyLinkIcon.ts";
import { Footer } from "../components/Footer.ts";
import { Navbar } from "../components/Navbar.ts";
import { ProseContainer } from "../components/ProseContainer.ts";
import {
  getLatestSnapshot,
  getSnapshot,
  getSnapshotDates,
  LATEST_SNAPSHOT_DATE,
  TRENDING_SNAPSHOTS,
  type TrendingTopic,
} from "../data/trending/data.ts";
import { DeploymentConfigurationSchema, ThemeSchema } from "../types/index.ts";
import colorValues from "../utils/color-values.ts";
import { buildPageHead } from "../utils/metadata.ts";
import pathBuilder from "../utils/path-builder.ts";

import { NotFoundPage } from "./NotFoundPage.ts";

export const TrendingPage = Html.component({
  name: "TrendingPage",
  props: Schema.Struct({
    theme: ThemeSchema,
    deploymentConfiguration: DeploymentConfigurationSchema,
    mode: Schema.Literals(["latest", "history", "snapshot"]),
    snapshotDate: Schema.NullOr(Schema.String),
    rawSlugs: Schema.Array(Schema.String),
  }),
  model: Schema.Null,
  message: Schema.Never,
}).make({
  init: () => null,
  update: ($) => $.model,
  head: ({ props: { theme, mode, snapshotDate } }) => {
    if (mode === "snapshot" && snapshotDate && !getSnapshot(snapshotDate)) {
      return buildPageHead({
        title: "404 | Luke Schlangen",
        description: "This page does not exist.",
        theme,
      });
    }
    let title = "Trending Topics | Luke Schlangen";
    let description =
      "A curated list of trending topics and content ideas relevant to Luke Schlangen's work.";
    let canonicalPath = "/trending";

    if (mode === "history") {
      title = "Trending Topics History | Luke Schlangen";
      description =
        "A historical archive of trending topics and content idea snapshots over time.";
      canonicalPath = "/trending/history";
    } else if (mode === "snapshot" && snapshotDate) {
      title = `Trending Topics (${snapshotDate}) | Luke Schlangen`;
      description = `Snapshot of trending technical topics from ${snapshotDate}.`;
      canonicalPath = `/trending/${snapshotDate}`;
    }

    return buildPageHead({ title, description, theme, canonicalPath });
  },
  view: (h) => {
    const { theme, deploymentConfiguration, mode, snapshotDate, rawSlugs } =
      h.props;
    if (mode === "snapshot" && snapshotDate && !getSnapshot(snapshotDate)) {
      return NotFoundPage(h, {
        key: `trending-not-found-${snapshotDate}`,
        props: {
          theme: { ...theme, page: "not-found" },
          deploymentConfiguration,
          remainingSlug: [snapshotDate],
          slug: rawSlugs,
        },
      });
    }
    const { textColorClass } = colorValues(theme);
    const allSnapshotDates = getSnapshotDates();

    const baseTrendingPath = pathBuilder({
      ...theme,
      page: "trending",
      ...deploymentConfiguration,
    });
    const themeSuffix = baseTrendingPath.replace(/^\/trending/, "");
    const buildTrendingHref = (subpath?: string) =>
      subpath ? `/trending/${subpath}${themeSuffix}` : baseTrendingPath;

    if (mode === "history") {
      return h.div.class(`min-h-screen w-full ${textColorClass}`).children(
        Navbar(h, theme, deploymentConfiguration),
        h.div.class("m-auto max-w-prose").children(
          h.header.class("my-16").children(
            ProseContainer(h, {
              theme,
              children: [
                h.div.class("mb-4").children(
                  h.a
                    .attr("href", buildTrendingHref())
                    .class(
                      "inline-flex items-center gap-1 text-sm opacity-80 hover:underline hover:opacity-100",
                    )
                    .children("← Back to Latest Trending Topics"),
                ),
                h.div.class("flex items-center gap-3").children(
                  h.h1
                    .class("m-2 text-4xl")
                    .children("Trending Topics History"),
                  h.span
                    .class(
                      "rounded border border-amber-500/30 bg-amber-500/20 px-2.5 py-0.5 text-xs font-semibold text-amber-500",
                    )
                    .children("Vault Archives"),
                ),
                h.h2
                  .class("m-2")
                  .children(
                    "A historical log of trending technical topics and content idea snapshots over time.",
                  ),
              ],
            }),
          ),
          h.main.class("space-y-6").children(
            ProseContainer(h, {
              theme,
              children: [
                h.div.class("space-y-4").children(
                  allSnapshotDates.map((date) => {
                    const snapshot = TRENDING_SNAPSHOTS[date];
                    const isLatest = date === LATEST_SNAPSHOT_DATE;
                    return h.div
                      .key(date)
                      .class("space-y-3 border p-5 transition-colors")
                      .children(
                        h.div
                          .class(
                            "flex flex-wrap items-center justify-between gap-2",
                          )
                          .children(
                            h.div.class("flex items-center gap-2").children(
                              h.span.class("text-xl font-bold").children(date),
                              isLatest
                                ? h.span
                                    .class(
                                      "rounded border border-emerald-500/30 bg-emerald-500/20 px-2 py-0.5 text-xs font-semibold text-emerald-500",
                                    )
                                    .children("Current")
                                : h.span
                                    .class(
                                      "rounded border border-gray-500/30 bg-gray-500/20 px-2 py-0.5 text-xs font-semibold text-gray-400",
                                    )
                                    .children("Archived"),
                            ),
                            h.span
                              .class("rounded border px-2 py-0.5 text-xs opacity-80")
                              .children(`${snapshot.topics.length} Topics`),
                          ),
                        h.p
                          .class("text-sm leading-relaxed opacity-90")
                          .children(snapshot.description),
                        h.div.class("flex justify-end pt-2").children(
                          h.a
                            .attr("href", buildTrendingHref(date))
                            .class(
                              "flex items-center gap-1 text-sm font-semibold hover:underline",
                            )
                            .children("View Snapshot →"),
                        ),
                      );
                  }),
                ),
              ],
            }),
          ),
        ),
        Footer(h),
      );
    }

    const targetDate = mode === "snapshot" ? snapshotDate : LATEST_SNAPSHOT_DATE;
    const snapshot =
      (targetDate ? getSnapshot(targetDate) : undefined) ?? getLatestSnapshot();
    const isHistorical = snapshot.date !== LATEST_SNAPSHOT_DATE;

    const displayTopics: ReadonlyArray<TrendingTopic> =
      mode === "latest" ? snapshot.topics.slice(0, 5) : snapshot.topics;

    return h.div.class(`min-h-screen w-full ${textColorClass}`).children(
      Navbar(h, theme, deploymentConfiguration),
      h.div.class("m-auto max-w-prose").children(
        h.header.class("my-16").children(
          ProseContainer(h, {
            theme,
            children: [
              isHistorical &&
                h.div
                  .class("mb-4 flex items-center justify-between text-sm")
                  .children(
                    h.a
                      .attr("href", buildTrendingHref())
                      .class("opacity-80 hover:underline hover:opacity-100")
                      .children("← Back to Current Trending"),
                    h.a
                      .attr("href", buildTrendingHref("history"))
                      .class("opacity-80 hover:underline hover:opacity-100")
                      .children("View All History →"),
                  ),
              h.div.class("flex flex-wrap items-center gap-3").children(
                h.h1
                  .class("m-2 text-4xl")
                  .children(
                    isHistorical
                      ? `Trending Topics (${snapshot.date})`
                      : "Trending Topics",
                  ),
                h.span
                  .class(
                    "rounded border border-amber-500/30 bg-amber-500/20 px-2.5 py-0.5 text-xs font-semibold text-amber-500",
                  )
                  .children(
                    isHistorical ? "Historical Snapshot" : "Luke's Idea Vault",
                  ),
                h.a
                  .attr("href", buildTrendingHref("history"))
                  .class(
                    "flex items-center gap-1 rounded border border-blue-500/30 bg-blue-500/20 px-2.5 py-0.5 text-xs font-semibold text-blue-400 hover:underline",
                  )
                  .children("📜 History"),
              ),
              h.h2.class("m-2").children(snapshot.description),
              h.div
                .class(
                  "mt-6 space-y-2 border-t border-dashed border-current/20 pt-4",
                )
                .children(
                  h.div
                    .class(
                      "flex items-center justify-between text-xs font-semibold tracking-wider uppercase opacity-70",
                    )
                    .children(
                      h.span("📅 Snapshot Archives & Dates"),
                      h.a
                        .attr("href", buildTrendingHref("history"))
                        .class("font-medium text-blue-400 normal-case hover:underline")
                        .children("View All History →"),
                    ),
                  h.div.class("flex flex-wrap gap-2 text-xs").children(
                    allSnapshotDates.map((date) => {
                      const isActive = date === snapshot.date;
                      const isLatestDate = date === LATEST_SNAPSHOT_DATE;
                      return h.a
                        .key(date)
                        .attrs({
                          href: buildTrendingHref(date),
                          "aria-current": isActive ? "page" : undefined,
                        })
                        .class(
                          `rounded border px-2.5 py-1 transition-colors ${
                            isActive
                              ? "border-amber-500 bg-amber-500 font-bold text-black"
                              : "border-current/30 opacity-80 hover:border-current hover:opacity-100"
                          }`,
                        )
                        .children(`${date} ${isLatestDate ? "(Latest)" : ""}`);
                    }),
                  ),
                ),
            ],
          }),
        ),
        h.main.class("space-y-8").children(
          ProseContainer(h, {
            theme,
            children: [
              h.section.class("space-y-6").children(
                displayTopics.map((topic) =>
                  h.details
                    .key(topic.id)
                    .attr("open", "")
                    .class("space-y-4 border p-4 transition-colors")
                    .children(
                      h.summary
                        .class(
                          "flex cursor-pointer list-none flex-wrap items-center justify-between gap-2 text-xl font-bold",
                        )
                        .children(
                          h.span
                            .class("flex items-center gap-2")
                            .children(
                              h.span(topic.title),
                              CopyLinkIcon(h, {
                                key: topic.id,
                                props: { id: topic.id },
                              }),
                            ),
                          h.div.class("flex items-center gap-2 text-xs").children(
                            h.span
                              .class("rounded border px-2 py-0.5 opacity-80")
                              .children(topic.category),
                            h.span
                              .class(
                                `rounded px-2 py-0.5 font-semibold ${
                                  topic.status === "Hot"
                                    ? "border border-red-500/30 bg-red-500/20 text-red-500"
                                    : topic.status === "Emerging"
                                      ? "border border-blue-500/30 bg-blue-500/20 text-blue-500"
                                      : "border border-emerald-500/30 bg-emerald-500/20 text-emerald-500"
                                }`,
                              )
                              .children(topic.status),
                          ),
                        ),
                      h.p
                        .class("mt-2 text-sm leading-relaxed opacity-90")
                        .children(topic.description),
                      h.div
                        .class(
                          "space-y-2 border-t border-dashed border-current/20 pt-2",
                        )
                        .children(
                          h.h4
                            .class(
                              "text-sm font-semibold tracking-wider uppercase opacity-70",
                            )
                            .children("Key Technical Focus:"),
                          h.ul
                            .class("list-disc space-y-1 pl-5 text-sm opacity-90")
                            .children(
                              topic.keyPoints.map((point, i) =>
                                h.li.key(String(i)).children(point),
                              ),
                            ),
                        ),
                      h.div
                        .class(
                          "space-y-2 border-t border-dashed border-current/20 pt-2",
                        )
                        .children(
                          h.h4
                            .class(
                              "text-sm font-semibold tracking-wider uppercase opacity-70",
                            )
                            .children("Potential Content Ideas:"),
                          h.ul
                            .class("list-disc space-y-1 pl-5 text-sm opacity-90")
                            .children(
                              topic.contentIdeas.map((idea, i) =>
                                h.li
                                  .key(String(i))
                                  .class("font-medium")
                                  .children(`“${idea}”`),
                              ),
                            ),
                        ),
                      topic.sourceUrl !== undefined &&
                        h.div
                          .class(
                            "border-t border-dashed border-current/20 pt-2 text-xs opacity-75",
                          )
                          .children(
                            h.span
                              .class("font-medium")
                              .children("Web Grounding: "),
                            h.a
                              .attrs({
                                href: topic.sourceUrl,
                                target: "_blank",
                                rel: "noopener noreferrer",
                              })
                              .class("underline hover:opacity-100")
                              .children(topic.sourceUrl),
                          ),
                    ),
                ),
              ),
            ],
          }),
        ),
      ),
      Footer(h),
    );
  },
});
