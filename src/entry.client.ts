import { Effect, Layer } from "effect";
import { Router } from "effect/ui";
import { BrowserHost, BrowserRouter, HtmlHydrate } from "effect/ui/html";
import { App } from "./components/App.ts";
import { AppRoute } from "./routes.ts";

window.addEventListener("vite:preloadError", () => {
  window.location.reload();
});

const rootEl = document.getElementById("app");
if (!rootEl) {
  throw new Error("Missing #app container");
}

const stateEl = document.getElementById("state");
const routerLayer = BrowserRouter.layer({
  routes: AppRoute,
  base: import.meta.env.BASE_URL,
});

const Main = stateEl?.textContent
  ? HtmlHydrate.hydrate(
      App,
      Router.props(AppRoute),
      rootEl,
      JSON.parse(stateEl.textContent),
    ).pipe(Layer.provide(routerLayer))
  : BrowserHost.mount(App, Router.props(AppRoute), rootEl).pipe(
      Layer.provide(routerLayer),
    );

Layer.launch(Main).pipe(Effect.runFork);
