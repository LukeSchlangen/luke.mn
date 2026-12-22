import type { Html } from "effect/ui/html";
import type { Theme } from "../types/index.ts";

export function SocialIconBar<M>(h: Html.H<M>, theme: Theme) {
  const isLight = theme.color === "light";
  const youtubeBg = isLight ? "#FF0000" : "#FFFFFF";
  const youtubeFg = isLight ? "#FFFFFF" : "#FF0000";
  const linkedinBg = isLight ? "#007FB1" : "#FFFFFF";
  const linkedinFg = isLight ? "#FFFFFF" : "#007FB1";

  return h.div.class("m-2 flex justify-end space-x-2").children(
    h.a
      .attrs({
        href: "https://www.youtube.com/@LukeSchlangen",
        "aria-label": "Luke Schlangen on YouTube",
        target: "_blank",
        rel: "noopener noreferrer",
      })
      .class(
        "inline-flex h-[50px] w-[50px] items-center justify-center rounded-full transition-transform hover:scale-105",
      )
      .style({ backgroundColor: youtubeBg, color: youtubeFg })
      .children(
        h.svg
          .attrs({
            viewBox: "0 0 64 64",
            width: "32",
            height: "32",
            fill: "currentColor",
            "aria-hidden": "true",
          })
          .children(
            h.path.attr(
              "d",
              "M54.2,21.2c-0.5-2-2.1-3.5-4.1-4.1C46.5,16.1,32,16.1,32,16.1s-14.5,0-18.1,1c-2,0.5-3.5,2.1-4.1,4.1C8.8,24.8,8.8,32,8.8,32s0,7.2,1,10.8c0.5,2,2.1,3.5,4.1,4.1c3.6,1,18.1,1,18.1,1s14.5,0,18.1-1c2-0.5,3.5-2.1,4.1-4.1c1-3.6,1-10.8,1-10.8S55.2,24.8,54.2,21.2z M27.3,38.9V25.1L39.4,32L27.3,38.9z",
            ),
          ),
      ),
    h.a
      .attrs({
        href: "https://www.linkedin.com/in/lukeschlangen",
        "aria-label": "Luke Schlangen on LinkedIn",
        target: "_blank",
        rel: "noopener noreferrer",
      })
      .class(
        "inline-flex h-[50px] w-[50px] items-center justify-center rounded-full transition-transform hover:scale-105",
      )
      .style({ backgroundColor: linkedinBg, color: linkedinFg })
      .children(
        h.svg
          .attrs({
            viewBox: "0 0 64 64",
            width: "32",
            height: "32",
            fill: "currentColor",
            "aria-hidden": "true",
          })
          .children(
            h.path.attr(
              "d",
              "M20.4,44h5.4V26.6h-5.4V44z M23.1,18c-1.7,0-3.1,1.4-3.1,3.1c0,1.7,1.4,3.1,3.1,3.1c1.7,0,3.1-1.4,3.1-3.1C26.2,19.4,24.8,18,23.1,18z M39.5,26.2c-2.6,0-4.4,1.4-5.1,2.8h-0.1v-2.4h-5.2V44h5.4v-8.6c0-2.3,0.4-4.5,3.2-4.5c2.8,0,2.8,2.6,2.8,4.6V44H46v-9.5C46,29.8,45,26.2,39.5,26.2z",
            ),
          ),
      ),
  );
}
