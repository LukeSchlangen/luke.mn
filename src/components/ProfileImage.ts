import { HtmlHead, type Html } from "effect/ui/html";
import type { Theme, VibeOption } from "../types/index.ts";

export const HEADSHOTS: Record<
  VibeOption,
  { readonly src: string; readonly alt: string }
> = {
  professional: {
    src: "/headshots/luke-schlangen-headshot-black-suit-no-background.png",
    alt: "Luke Schlangen in a Black Suit",
  },
  standard: {
    src: "/headshots/luke-schlangen-headshot-grey-sweater-no-background.png",
    alt: "Luke Schlangen in a Grey Sweater",
  },
  fun: {
    src: "/headshots/luke-schlangen-headshot-yellow-sweater-no-background.png",
    alt: "Luke Schlangen in a Yellow Sweater",
  },
};

export function headshotPreloadLinks(
  activeVibe: VibeOption,
): ReadonlyArray<HtmlHead.Entry> {
  return (Object.entries(HEADSHOTS) as Array<[VibeOption, { readonly src: string }]>)
    .filter(([vibe]) => vibe !== activeVibe)
    .map(([vibe, { src }]) =>
      HtmlHead.link({
        rel: "preload",
        as: "image",
        href: src,
        key: `preload-headshot-${vibe}`,
      }),
    );
}

export function ProfileImage<M>(h: Html.H<M>, theme: Theme) {
  const activeHeadshot = HEADSHOTS[theme.vibe];

  return h.div
    .class("relative flex h-[400px] w-full justify-center overflow-hidden")
    .children(
      h.img
        .key(theme.vibe)
        .class(
          "profile-image absolute top-0 left-1/2 h-[400px] w-auto -translate-x-1/2",
        )
        .attrs({
          src: activeHeadshot.src,
          alt: activeHeadshot.alt,
          height: "400",
          fetchpriority: "high",
        }),
    );
}
