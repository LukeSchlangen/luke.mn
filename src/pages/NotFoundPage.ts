import { Schema } from "effect";
import { Html } from "effect/ui/html";
import { Footer } from "../components/Footer.ts";
import { Navbar } from "../components/Navbar.ts";
import { ProseContainer } from "../components/ProseContainer.ts";
import { DeploymentConfigurationSchema, ThemeSchema } from "../types/index.ts";
import colorValues from "../utils/color-values.ts";
import { buildPageHead } from "../utils/metadata.ts";

export const NotFoundPage = Html.component({
  name: "NotFoundPage",
  props: Schema.Struct({
    theme: ThemeSchema,
    deploymentConfiguration: DeploymentConfigurationSchema,
    remainingSlug: Schema.Array(Schema.String),
    slug: Schema.Array(Schema.String),
  }),
  model: Schema.Null,
  message: Schema.Never,
}).make({
  init: () => null,
  update: ($) => $.model,
  head: ({ props: { theme } }) =>
    buildPageHead({
      title: "404 | Luke Schlangen",
      description: "This page does not exist.",
      theme,
    }),
  view: (h) => {
    const { theme, deploymentConfiguration, remainingSlug, slug } = h.props;
    const { textColorClass } = colorValues(theme);

    return h.div.class(`min-h-screen w-full ${textColorClass}`).children(
      Navbar(h, theme, deploymentConfiguration),
      h.div.class("m-auto max-w-prose").children(
        h.header.class("my-16").children(
          ProseContainer(h, {
            theme,
            children: [
              h.h1.class("m-2 text-4xl").children("404"),
              h.h2.class("m-2").children("This page does not exist!"),
            ],
          }),
        ),
        h.main.class("space-y-8").children(
          ProseContainer(h, {
            theme,
            children: [
              h.section.class("space-y-4").children(
                h.h3
                  .class("text-3xl")
                  .children("There were unrecognized pieces of the URL"),
                h.p("I am not sure what these mean:"),
                h.pre(JSON.stringify(remainingSlug, null, 2)),
                h.p("The full path was:"),
                h.pre(JSON.stringify(slug, null, 2)),
              ),
            ],
          }),
        ),
      ),
      Footer(h),
    );
  },
});
