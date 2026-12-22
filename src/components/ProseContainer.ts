import type { View } from "effect/ui";
import type { Html } from "effect/ui/html";
import type { Theme } from "../types/index.ts";
import colorValues from "../utils/color-values.ts";

export function ProseContainer<M, C extends View.Children<M>>(
  h: Html.H<M>,
  options: {
    readonly theme: Theme;
    readonly children: C;
  },
) {
  const { textBackgroundColorClass } = colorValues(options.theme);

  return h.div
    .class("w-full max-w-prose")
    .children(
      h.div
        .class(
          `m-2 rounded-lg p-2 drop-shadow-xl md:p-4 ${textBackgroundColorClass}`,
        )
        .children(options.children),
    );
}
