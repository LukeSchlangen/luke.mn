import { Schema } from "effect";
import { Html } from "effect/ui/html";
import { Footer } from "../components/Footer.ts";
import { Navbar } from "../components/Navbar.ts";
import { ProseContainer } from "../components/ProseContainer.ts";
import { DeploymentConfigurationSchema, ThemeSchema } from "../types/index.ts";
import colorValues from "../utils/color-values.ts";
import { buildPageHead } from "../utils/metadata.ts";
import { SHORT_LINKS } from "../utils/short-links.ts";

export const LinksPage = Html.component({
  name: "LinksPage",
  props: Schema.Struct({
    theme: ThemeSchema,
    deploymentConfiguration: DeploymentConfigurationSchema,
  }),
  model: Schema.Null,
  message: Schema.Never,
}).make({
  init: () => null,
  update: ($) => $.model,
  head: ({ props: { theme } }) =>
    buildPageHead({
      title: "Links | Luke Schlangen",
      description: "A list of short links that redirect to other pages.",
      theme,
      canonicalPath: "/links",
    }),
  view: (h) => {
    const { theme, deploymentConfiguration } = h.props;
    const { textColorClass } = colorValues(theme);

    return h.div.class(`min-h-screen w-full ${textColorClass}`).children(
      Navbar(h, theme, deploymentConfiguration),
      h.div.class("m-auto max-w-prose").children(
        h.header.class("my-16").children(
          ProseContainer(h, {
            theme,
            children: [
              h.h1.class("m-2 text-4xl").children("Short Links"),
              h.h2
                .class("m-2")
                .children("A list of short links that redirect to other pages."),
            ],
          }),
        ),
        h.main.class("space-y-8").children(
          ProseContainer(h, {
            theme,
            children: [
              h.ul.class("space-y-4").children(
                Object.entries(SHORT_LINKS).map(([shortId, url]) =>
                  h.li
                    .key(shortId)
                    .class("flex flex-col gap-2 sm:flex-row sm:items-center")
                    .children(
                      h.span.class("font-bold").children(`/${shortId}`),
                      h.span.class("hidden sm:inline").children("→"),
                      h.a
                        .attr("href", url)
                        .class("break-all underline")
                        .children(url),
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
