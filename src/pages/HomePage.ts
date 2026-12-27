import { Schema } from "effect";
import { Html } from "effect/ui/html";
import { Bio } from "../components/Bio.ts";
import { Confetti } from "../components/Confetti.ts";
import { Footer } from "../components/Footer.ts";
import { Navbar } from "../components/Navbar.ts";
import {
  headshotPreloadLinks,
  ProfileImage,
} from "../components/ProfileImage.ts";
import { SocialIconBar } from "../components/SocialIconBar.ts";
import { DeploymentConfigurationSchema, ThemeSchema } from "../types/index.ts";
import colorValues from "../utils/color-values.ts";
import { buildPageHead } from "../utils/metadata.ts";

export const HomePage = Html.component({
  name: "HomePage",
  props: Schema.Struct({
    theme: ThemeSchema,
    deploymentConfiguration: DeploymentConfigurationSchema,
  }),
  model: Schema.Null,
  message: Schema.Never,
}).make({
  init: () => null,
  update: ($) => $.model,
  head: ({ props: { theme } }) => [
    ...buildPageHead({
      title: "Luke Schlangen | Lead AI Builder Advocate",
      description:
        "Luke Schlangen's personal website. Developer Advocate at Google focused on builders, helping people turn ideas into real, helpful tools with Google AI Studio, Firebase, and Cloud Run.",
      theme,
      canonicalPath: "/",
    }),
    ...headshotPreloadLinks(theme.vibe),
  ],
  view: (h) => {
    const { theme, deploymentConfiguration } = h.props;
    const { textColorClass, textBackgroundColorClass } = colorValues(theme);

    return h.div
      .class(`min-h-screen w-full overflow-x-clip ${textColorClass}`)
      .children(
        Navbar(h, theme, deploymentConfiguration),
        ProfileImage(h, theme),
        h.div
          .class("m-auto -mt-20 w-full max-w-prose px-2")
          .children(
            SocialIconBar(h, theme),
            h.div
              .class(
                `bio-card relative z-10 rounded-lg p-2 drop-shadow-xl md:p-4 ${textBackgroundColorClass}`,
              )
              .children(
                h.header(
                  h.h1
                    .class("mb-2 pr-3 text-4xl sm:text-7xl")
                    .children("Luke Schlangen"),
                ),
                h.main(Bio(h, theme, deploymentConfiguration)),
              ),
          ),
        theme.vibe === "fun" && Confetti(h, { key: "fun-confetti" }),
        Footer(h),
      );
  },
});
