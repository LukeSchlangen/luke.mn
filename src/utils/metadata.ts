import { Head } from "effect/ui";
import { HtmlHead } from "effect/ui/html";
import type { Theme, VibeOption } from "../types/index.ts";

import { SITE_BASE_URL } from "../data/profile.ts";

export { SITE_BASE_URL };

export function getVibeIcon(vibe: VibeOption): string {
  if (vibe === "professional") {
    return "/favicons/briefcase.svg";
  }
  if (vibe === "fun") {
    return "/favicons/party-popper.svg";
  }
  return "/favicons/smiling-face.svg";
}

export function buildPageHead({
  title,
  description,
  theme,
  canonicalPath,
}: {
  readonly title: string;
  readonly description: string;
  readonly theme: Theme;
  readonly canonicalPath?: string | undefined;
}): ReadonlyArray<HtmlHead.Entry> {
  const entries: Array<HtmlHead.Entry> = [
    Head.title(title),
    HtmlHead.meta({ name: "description", content: description }),
    HtmlHead.link({
      rel: "icon",
      href: getVibeIcon(theme.vibe),
      type: "image/svg+xml",
      key: "favicon",
    }),
    HtmlHead.htmlData("data-color", theme.color),
    HtmlHead.htmlData("data-vibe", theme.vibe),
  ];

  if (canonicalPath !== undefined) {
    entries.push(
      HtmlHead.link({
        rel: "canonical",
        href: `${SITE_BASE_URL}${canonicalPath}`,
      }),
    );
  }

  return entries;
}
