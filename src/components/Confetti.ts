import { Effect, Schema } from "effect";
import { Component, Mount } from "effect/ui";
import { Html } from "effect/ui/html";

export const LaunchConfetti = Mount.make(
  "home/LaunchConfetti",
  {},
  (_node: HTMLElement) =>
    Effect.tryPromise({
      try: async () => {
        if (
          typeof window !== "undefined" &&
          window.matchMedia?.("(prefers-reduced-motion: reduce)").matches
        ) {
          return;
        }
        const { confetti } = await import("@tsparticles/confetti");
        await confetti({
          particleCount: 100,
          spread: 70,
          origin: { y: 0.6 },
        });
      },
      catch: () => undefined,
    }).pipe(Effect.catch(() => Effect.void), Effect.as(Component.noop)),
);

export const Confetti = Html.component({
  name: "Confetti",
  model: Schema.Null,
  message: Schema.Never,
}).make({
  init: () => null,
  update: ($) => $.model,
  view: (h) => h.span.onMount(LaunchConfetti()),
});
