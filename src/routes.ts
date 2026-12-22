import { Schema } from "effect";
import { Route } from "effect/ui";
import type { DeploymentConfiguration, Theme } from "./types/index.ts";
import pathParser, { type QuizTopicSlug } from "./utils/path-parser.ts";

const ISO_DATE_REGEX = /^\d{4}-\d{2}-\d{2}$/;

const QUIZ_SEARCH_FIELDS = {
  q: Schema.optional(Schema.String),
  question: Schema.optional(Schema.String),
  phase: Schema.optional(Schema.String),
  step: Schema.optional(Schema.String),
  fullscreen: Schema.optional(Schema.String),
  hidePanels: Schema.optional(Schema.String),
  recording: Schema.optional(Schema.String),
  colorTheme: Schema.optional(Schema.String),
  color_theme: Schema.optional(Schema.String),
  theme: Schema.optional(Schema.String),
  color: Schema.optional(Schema.String),
  aspectRatio: Schema.optional(Schema.String),
  aspect_ratio: Schema.optional(Schema.String),
  aspect: Schema.optional(Schema.String),
  ambientAnimation: Schema.optional(Schema.String),
  ambient_animation: Schema.optional(Schema.String),
  anim: Schema.optional(Schema.String),
  animation: Schema.optional(Schema.String),
  animationSpeed: Schema.optional(Schema.String),
  animation_speed: Schema.optional(Schema.String),
  speed: Schema.optional(Schema.String),
  transitionTime: Schema.optional(Schema.String),
  transition_time: Schema.optional(Schema.String),
  transition: Schema.optional(Schema.String),
} as const;

export const QuizSearchSchema = Schema.Struct(QUIZ_SEARCH_FIELDS);
export type QuizSearchParams = typeof QuizSearchSchema.Type;

export const AppRoute = Route.union({
  Home: Route.make("/"),
  Faq: Route.make("/faq"),
  FaqSlug: Route.make("/faq/*"),
  Deploy: Route.make("/deploy"),
  DeploySlug: Route.make("/deploy/*"),
  Links: Route.make("/links"),
  LinksSlug: Route.make("/links/*"),
  Qr: Route.make("/qr"),
  QrSlug: Route.make("/qr/*"),
  Quiz: Route.make("/quiz", { search: QUIZ_SEARCH_FIELDS }),
  QuizSlug: Route.make("/quiz/*", { search: QUIZ_SEARCH_FIELDS }),
  Trending: Route.make("/trending"),
  TrendingSlug: Route.make("/trending/*"),
  CatchAll: Route.make("/*"),
});

export type AppRoute = typeof AppRoute.Type;

export type ResolvedPage =
  | {
      readonly kind: "home";
      readonly theme: Theme;
      readonly deploymentConfiguration: DeploymentConfiguration;
    }
  | {
      readonly kind: "faq";
      readonly theme: Theme;
      readonly deploymentConfiguration: DeploymentConfiguration;
    }
  | {
      readonly kind: "deploy";
      readonly theme: Theme;
      readonly deploymentConfiguration: DeploymentConfiguration;
    }
  | {
      readonly kind: "links";
      readonly theme: Theme;
      readonly deploymentConfiguration: DeploymentConfiguration;
    }
  | {
      readonly kind: "qr";
      readonly theme: Theme;
      readonly deploymentConfiguration: DeploymentConfiguration;
    }
  | {
      readonly kind: "quiz";
      readonly theme: Theme;
      readonly deploymentConfiguration: DeploymentConfiguration;
      readonly topic: QuizTopicSlug | undefined;
      readonly search: QuizSearchParams;
    }
  | {
      readonly kind: "trending";
      readonly theme: Theme;
      readonly deploymentConfiguration: DeploymentConfiguration;
      readonly mode: "latest" | "history" | "snapshot";
      readonly snapshotDate: string | undefined;
      readonly rawSlugs: ReadonlyArray<string>;
    }
  | {
      readonly kind: "not-found";
      readonly theme: Theme;
      readonly deploymentConfiguration: DeploymentConfiguration;
      readonly remainingSlug: ReadonlyArray<string>;
      readonly slug: ReadonlyArray<string>;
    };

function splitWildcard(raw: string): ReadonlyArray<string> {
  return raw
    .split("/")
    .map((segment) => segment.trim())
    .filter((segment) => segment.length > 0);
}

export function resolveAppRoute(route: AppRoute): ResolvedPage {
  switch (route._tag) {
    case "Home": {
      const { theme, deploymentConfiguration } = pathParser([]);
      return {
        kind: "home",
        theme: { ...theme, page: "home" },
        deploymentConfiguration,
      };
    }
    case "Faq":
    case "FaqSlug": {
      const slugs =
        route._tag === "FaqSlug" ? splitWildcard(route.params["*"]) : [];
      const { theme, remainingSlug, deploymentConfiguration } =
        pathParser(slugs);
      if (remainingSlug.length > 0) {
        return {
          kind: "not-found",
          theme: { ...theme, page: "not-found" },
          deploymentConfiguration,
          remainingSlug,
          slug: slugs,
        };
      }
      return {
        kind: "faq",
        theme: { ...theme, page: "faq" },
        deploymentConfiguration,
      };
    }
    case "Deploy":
    case "DeploySlug": {
      const slugs =
        route._tag === "DeploySlug" ? splitWildcard(route.params["*"]) : [];
      const { theme, remainingSlug, deploymentConfiguration } =
        pathParser(slugs);
      if (remainingSlug.length > 0) {
        return {
          kind: "not-found",
          theme: { ...theme, page: "not-found" },
          deploymentConfiguration,
          remainingSlug,
          slug: slugs,
        };
      }
      return {
        kind: "deploy",
        theme: { ...theme, page: "deploy" },
        deploymentConfiguration,
      };
    }
    case "Links":
    case "LinksSlug": {
      const slugs =
        route._tag === "LinksSlug" ? splitWildcard(route.params["*"]) : [];
      const { theme, remainingSlug, deploymentConfiguration } =
        pathParser(slugs);
      if (remainingSlug.length > 0) {
        return {
          kind: "not-found",
          theme: { ...theme, page: "not-found" },
          deploymentConfiguration,
          remainingSlug,
          slug: slugs,
        };
      }
      return {
        kind: "links",
        theme: { ...theme, page: "links" },
        deploymentConfiguration,
      };
    }
    case "Qr":
    case "QrSlug": {
      const slugs =
        route._tag === "QrSlug" ? splitWildcard(route.params["*"]) : [];
      const { theme, remainingSlug, deploymentConfiguration } =
        pathParser(slugs);
      if (remainingSlug.length > 0) {
        return {
          kind: "not-found",
          theme: { ...theme, page: "not-found" },
          deploymentConfiguration,
          remainingSlug,
          slug: slugs,
        };
      }
      return {
        kind: "qr",
        theme: { ...theme, page: "qr" },
        deploymentConfiguration,
      };
    }
    case "Quiz":
    case "QuizSlug": {
      const slugs =
        route._tag === "QuizSlug" ? splitWildcard(route.params["*"]) : [];
      const { theme, remainingSlug, deploymentConfiguration, topic } =
        pathParser(slugs);
      if (remainingSlug.length > 0) {
        return {
          kind: "not-found",
          theme: { ...theme, page: "not-found" },
          deploymentConfiguration,
          remainingSlug,
          slug: slugs,
        };
      }
      return {
        kind: "quiz",
        theme: { ...theme, page: "quiz" },
        deploymentConfiguration,
        topic,
        search: route.search,
      };
    }
    case "Trending":
    case "TrendingSlug": {
      const rawSlugs =
        route._tag === "TrendingSlug" ? splitWildcard(route.params["*"]) : [];
      const isHistory = rawSlugs.includes("history");
      const dateMatch = rawSlugs.find((s) => ISO_DATE_REGEX.test(s));
      const cleanedSlug = rawSlugs.filter(
        (s) => s !== "history" && !ISO_DATE_REGEX.test(s),
      );
      const { theme, remainingSlug, deploymentConfiguration } =
        pathParser(cleanedSlug);
      if (remainingSlug.length > 0) {
        return {
          kind: "not-found",
          theme: { ...theme, page: "not-found" },
          deploymentConfiguration,
          remainingSlug,
          slug: rawSlugs,
        };
      }
      if (dateMatch) {
        return {
          kind: "trending",
          theme: { ...theme, page: "trending" },
          deploymentConfiguration,
          mode: "snapshot",
          snapshotDate: dateMatch,
          rawSlugs,
        };
      }
      if (isHistory) {
        return {
          kind: "trending",
          theme: { ...theme, page: "trending" },
          deploymentConfiguration,
          mode: "history",
          snapshotDate: undefined,
          rawSlugs,
        };
      }
      return {
        kind: "trending",
        theme: { ...theme, page: "trending" },
        deploymentConfiguration,
        mode: "latest",
        snapshotDate: undefined,
        rawSlugs,
      };
    }
    case "CatchAll": {
      const slugs = splitWildcard(route.params["*"]);
      const { theme, remainingSlug, deploymentConfiguration } =
        pathParser(slugs);
      if (remainingSlug.length > 0) {
        return {
          kind: "not-found",
          theme: { ...theme, page: "not-found" },
          deploymentConfiguration,
          remainingSlug,
          slug: slugs,
        };
      }
      return {
        kind: "home",
        theme: { ...theme, page: "home" },
        deploymentConfiguration,
      };
    }
  }
}
