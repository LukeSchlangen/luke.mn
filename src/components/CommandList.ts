import type { Html } from "effect/ui/html";

export function CommandList<M>(h: Html.H<M>, steps: ReadonlyArray<string>) {
  return h.ul
    .class("command-list")
    .children(steps.map((step, index) => h.li.key(`${index}_${step}`).children(step)));
}
