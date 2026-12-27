import type { Html } from "effect/ui/html";

export function Footer<M>(h: Html.H<M>) {
  return h.footer
    .class("w-full px-4 py-2 text-center text-balance")
    .children("The content and opinions on this website are my own.");
}
