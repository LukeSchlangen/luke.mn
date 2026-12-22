import { Effect, Schema } from "effect";
import { Command } from "effect/ui";

export const CopyText = Command.make(
  "shared/CopyText",
  { args: { text: Schema.String } },
  ({ text }) =>
    Effect.tryPromise({
      try: async () => {
        if (typeof navigator !== "undefined" && navigator.clipboard) {
          await navigator.clipboard.writeText(text);
          return true;
        }
        return false;
      },
      catch: () => false,
    }).pipe(Effect.catch(() => Effect.succeed(false))),
);
