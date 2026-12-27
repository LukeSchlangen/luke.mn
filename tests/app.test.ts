// @vitest-environment happy-dom
import { assert, it } from "@effect/vitest";
import { Effect, Layer } from "effect";
import { Router } from "effect/ui";
import { HtmlHead } from "effect/ui/html";
import { HtmlLocator, HtmlPlay, ssr } from "effect/ui/html/testing";
import { Locator, TestHost } from "effect/ui/testing";
import { App } from "../src/components/App.ts";
import { AppRoute, resolveAppRoute } from "../src/routes.ts";

function testLayerFor(url: string) {
  return Router.memory({ routes: AppRoute, url }).pipe(
    Layer.provideMerge(TestHost.layer()),
  );
}

it.effect("renders and hydrates HomePage with theme and vibe navigation", () =>
  Effect.gen(function* () {
    const result = yield* ssr(App, Router.props(AppRoute));
    assert.include(result.html, "Luke Schlangen");
    assert.include(result.html, "developer advocate at");
    assert.strictEqual(result.head.html.data["data-color"], "light");
    assert.strictEqual(result.head.html.data["data-vibe"], "standard");

    const play = yield* HtmlPlay.make(App, Router.props(AppRoute));
    assert.strictEqual(
      play.root.head().title,
      "Luke Schlangen | Lead AI Builder Advocate",
    );
    yield* play
      .expect(HtmlLocator.role("link", { name: "Dark mode" }))
      .toHaveAttribute("href", "/dark");
    yield* play
      .expect(HtmlLocator.role("link", { name: "Fun vibe" }))
      .toHaveAttribute("href", "/fun");

    const router = yield* Router.Router;
    yield* router.push(AppRoute.CatchAll({ params: { "*": "dark" } }));
    yield* TestHost.settle;
    assert.strictEqual(
      (play.root.head() as HtmlHead.HtmlHead).html.data["data-color"],
      "dark",
    );

    yield* router.push(AppRoute.CatchAll({ params: { "*": "fun/dark" } }));
    yield* TestHost.settle;
    assert.strictEqual(
      (play.root.head() as HtmlHead.HtmlHead).html.data["data-vibe"],
      "fun",
    );

    yield* router.push(AppRoute.FaqSlug({ params: { "*": "fun/dark" } }));
    yield* TestHost.settle;
    assert.strictEqual(play.root.head().title, "FAQ | Luke Schlangen");
  }).pipe(Effect.provide(testLayerFor("/"))),
);

it.effect(
  "renders themed Home route (/professional/dark/third-person/short)",
  () =>
    Effect.gen(function* () {
      const result = yield* ssr(App, Router.props(AppRoute));
      assert.include(result.html, "Luke is a ");
      assert.strictEqual(result.head.html.data["data-color"], "dark");
      assert.strictEqual(result.head.html.data["data-vibe"], "professional");
    }).pipe(
      Effect.provide(testLayerFor("/professional/dark/third-person/short")),
    ),
);

it.effect("renders and hydrates DeployPage and updates application name", () =>
  Effect.gen(function* () {
    const result = yield* ssr(App, Router.props(AppRoute));
    assert.include(result.html, "npx create-next-app@latest nextjs-app");

    const play = yield* HtmlPlay.make(App, Router.props(AppRoute));
    const appNameInput = HtmlLocator.role("textbox", {
      name: "Application Name",
    });
    yield* play.type(appNameInput, "my-effect-app");
    yield* play
      .expect(Locator.text("npx create-next-app@latest my-effect-app"))
      .toExist();
  }).pipe(Effect.provide(testLayerFor("/deploy/nextjs/vercel"))),
);

it.effect("renders and hydrates LinksPage", () =>
  Effect.gen(function* () {
    const result = yield* ssr(App, Router.props(AppRoute));
    assert.include(result.html, "Short Links");
    assert.include(result.html, "/builders");
  }).pipe(Effect.provide(testLayerFor("/links"))),
);

it.effect("renders and hydrates QrPage", () =>
  Effect.gen(function* () {
    const result = yield* ssr(App, Router.props(AppRoute));
    assert.include(result.html, "QR Code Generator");
  }).pipe(Effect.provide(testLayerFor("/qr"))),
);

it.effect("renders and hydrates QuizPage with topic and search params", () =>
  Effect.gen(function* () {
    const result = yield* ssr(App, Router.props(AppRoute));
    assert.include(result.html, "Quiz Collections");
    assert.include(result.html, "Presenter Panel");
  }).pipe(
    Effect.provide(
      testLayerFor("/quiz/agentic-harness?q=1&phase=0&theme=Firebase"),
    ),
  ),
);

it.effect("renders and hydrates TrendingPage (latest)", () =>
  Effect.gen(function* () {
    const latest = yield* ssr(App, Router.props(AppRoute));
    assert.include(latest.html, "Trending Topics");
  }).pipe(Effect.provide(testLayerFor("/trending"))),
);

it.effect("renders TrendingPage history archive", () =>
  Effect.gen(function* () {
    const history = yield* ssr(App, Router.props(AppRoute));
    assert.include(history.html, "Trending Topics History");
    assert.include(history.html, "Vault Archives");
  }).pipe(Effect.provide(testLayerFor("/trending/history"))),
);

it.effect(
  "renders NotFoundPage for unknown routes and marks resolved kind as not-found",
  () =>
    Effect.gen(function* () {
      const route = AppRoute.parse("/totally-unknown-route");
      assert.strictEqual(route._tag, "Some");
      if (route._tag === "Some") {
        assert.strictEqual(resolveAppRoute(route.value).kind, "not-found");
      }
      const result = yield* ssr(App, Router.props(AppRoute));
      assert.include(result.html, "This page does not exist!");
      assert.include(result.html, "totally-unknown-route");
    }).pipe(Effect.provide(testLayerFor("/totally-unknown-route"))),
);

it.effect("renders HomePage with mobile horizontal overflow guards", () =>
  Effect.gen(function* () {
    const result = yield* ssr(App, Router.props(AppRoute));
    const doc = new DOMParser().parseFromString(result.html, "text/html");

    const longTooltip = doc.getElementById("verbosity-tooltip-long");
    assert.isNotNull(longTooltip);
    assert.include(longTooltip!.className, "right-0");
    assert.notInclude(longTooltip!.className, "-translate-x-1/2");

    const shortTooltip = doc.getElementById("verbosity-tooltip-short");
    assert.isNotNull(shortTooltip);
    assert.include(shortTooltip!.className, "left-0");

    const nav = doc.querySelector("nav");
    assert.isNotNull(nav);
    assert.notInclude(nav!.className, "min-w-fit");

    const footer = doc.querySelector("footer");
    assert.isNotNull(footer);
    assert.include(footer!.className, "px-4");
    assert.include(footer!.className, "text-balance");

    const root = doc.body.firstElementChild;
    assert.isNotNull(root);
    assert.include(root!.className, "overflow-x-clip");
  }).pipe(Effect.provide(testLayerFor("/"))),
);
