import type { Html } from "effect/ui/html";

export function Footer<M>(h: Html.H<M>) {
  return h.footer
    .class("text-center")
    .children("The content and opinions on this website are my own.");
}
