import { Schema } from "effect";
import { Router, UiSchema } from "effect/ui";
import { Html, HtmlHead } from "effect/ui/html";
import { DeployPage } from "../pages/DeployPage.ts";
import { FaqPage } from "../pages/FaqPage.ts";
import { HomePage } from "../pages/HomePage.ts";
import { LinksPage } from "../pages/LinksPage.ts";
import { NotFoundPage } from "../pages/NotFoundPage.ts";
import { QrPage } from "../pages/QrPage.ts";
import { QuizPage } from "../pages/quiz/QuizPage.ts";
import { TrendingPage } from "../pages/TrendingPage.ts";
import { AppRoute, resolveAppRoute } from "../routes.ts";

export const AppMessage = UiSchema.TaggedEnum({
  ChangedRoute: { route: AppRoute },
});

function shouldAnimateVibeTransition(from: AppRoute, to: AppRoute): boolean {
  const prev = resolveAppRoute(from);
  const next = resolveAppRoute(to);
  return (
    prev.kind === "home" &&
    next.kind === "home" &&
    prev.theme.vibe !== next.theme.vibe
  );
}

export const App = Html.component({
  name: "App",
  props: Schema.Struct({ route: AppRoute }),
  model: Schema.Struct({ route: AppRoute }),
  message: AppMessage,
}).make({
  init: ($) => ({ route: $.props.route }),
  update: {
    ChangedRoute: ($, { route }) =>
      shouldAnimateVibeTransition($.model.route, route)
        ? $.set({ route }).viewTransition(["vibe"])
        : $.set({ route }),
  },
  subscriptions: ({ model }) => [
    Router.subscription(AppRoute, model.route, (route) =>
      AppMessage.ChangedRoute({ route }),
    ),
  ],
  head: () => [HtmlHead.lang("en")],
  view: (h, { route }) => {
    const resolved = resolveAppRoute(route);

    switch (resolved.kind) {
      case "home":
        return HomePage(h, {
          key: "home",
          props: {
            theme: resolved.theme,
            deploymentConfiguration: resolved.deploymentConfiguration,
          },
        });
      case "faq":
        return FaqPage(h, {
          key: "faq",
          props: {
            theme: resolved.theme,
            deploymentConfiguration: resolved.deploymentConfiguration,
          },
        });
      case "deploy":
        return DeployPage(h, {
          key: "deploy",
          props: {
            theme: resolved.theme,
            deploymentConfiguration: resolved.deploymentConfiguration,
          },
        });
      case "links":
        return LinksPage(h, {
          key: "links",
          props: {
            theme: resolved.theme,
            deploymentConfiguration: resolved.deploymentConfiguration,
          },
        });
      case "qr":
        return QrPage(h, {
          key: "qr",
          props: {
            theme: resolved.theme,
            deploymentConfiguration: resolved.deploymentConfiguration,
          },
        });
      case "quiz":
        return QuizPage(h, {
          key: `quiz-${resolved.topic ?? "default"}`,
          props: {
            theme: resolved.theme,
            deploymentConfiguration: resolved.deploymentConfiguration,
            initialTopic: resolved.topic ?? null,
            search: resolved.search,
          },
        });
      case "trending":
        return TrendingPage(h, {
          key: `trending-${resolved.mode}-${resolved.snapshotDate ?? "latest"}`,
          props: {
            theme: resolved.theme,
            deploymentConfiguration: resolved.deploymentConfiguration,
            mode: resolved.mode,
            snapshotDate: resolved.snapshotDate ?? null,
            rawSlugs: resolved.rawSlugs,
          },
        });
      case "not-found":
        return NotFoundPage(h, {
          key: `not-found-${resolved.slug.join("/")}`,
          props: {
            theme: resolved.theme,
            deploymentConfiguration: resolved.deploymentConfiguration,
            remainingSlug: resolved.remainingSlug,
            slug: resolved.slug,
          },
        });
    }
  },
});
