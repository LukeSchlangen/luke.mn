import type { Html } from "effect/ui/html";
import {
  BIO_LINKS,
  BIO_WORD_COUNTS,
  type BioLinkId,
  type BioSegment,
  getBioParagraphs,
} from "../data/profile.ts";
import type { DeploymentConfiguration, Theme } from "../types/index.ts";
import { TenseToggle, VerbosityToggle } from "./Navbar.ts";

const blueLinkClass = "underline decoration-blue-400 hover:decoration-blue-600";

const GOOGLE_LETTERS = [
  { char: "G", color: "#4285F4" },
  { char: "o", color: "#DB4437" },
  { char: "o", color: "#F4B400" },
  { char: "g", color: "#4285F4" },
  { char: "l", color: "#0F9D58" },
  { char: "e", color: "#DB4437" },
] as const;

function renderGoogleWord<M>(h: Html.H<M>) {
  return h.span
    .class("font-jost")
    .children(
      GOOGLE_LETTERS.map(({ char, color }) =>
        h.span.style({ color }).children(char),
      ),
    );
}

function renderBioLink<M>(h: Html.H<M>, id: BioLinkId) {
  const bioLink = BIO_LINKS[id];

  if (bioLink.style === "italic") {
    return h.a
      .attr("href", bioLink.href)
      .class(blueLinkClass)
      .children(h.em(bioLink.label));
  }

  if (bioLink.style === "google-brand") {
    const [prefix, suffix = ""] = bioLink.label.split("Google");
    return h.a
      .attr("href", bioLink.href)
      .class(blueLinkClass)
      .children(prefix || undefined, renderGoogleWord(h), suffix || undefined);
  }

  if (bioLink.style === "code-championship") {
    const [prefix, suffix = ""] = bioLink.label.split("Code Championship");
    return h.a
      .attr("href", bioLink.href)
      .class(blueLinkClass)
      .children(
        prefix || undefined,
        h.span.class("font-orbitron").children("Code Championship"),
        suffix || undefined,
      );
  }

  return h.a
    .attr("href", bioLink.href)
    .class(blueLinkClass)
    .children(bioLink.label);
}

function renderBioSegment<M>(h: Html.H<M>, segment: BioSegment) {
  if (segment.type === "text") {
    return segment.value;
  }
  if (segment.type === "sup") {
    return h.sup(segment.value);
  }
  return renderBioLink(h, segment.id);
}

export function Bio<M>(
  h: Html.H<M>,
  theme: Theme,
  deploymentConfiguration: DeploymentConfiguration,
) {
  const paragraphs = getBioParagraphs(theme.verbosity, theme.tense).map(
    (paragraph) =>
      h.p.children(paragraph.map((segment) => renderBioSegment(h, segment))),
  );

  return [
    h.div
      .class(
        "mb-4 flex flex-wrap items-center justify-between gap-x-4 gap-y-1 text-sm font-light",
      )
      .children(
        TenseToggle(h, theme, deploymentConfiguration),
        VerbosityToggle(h, theme, deploymentConfiguration, BIO_WORD_COUNTS),
      ),
    h.div
      .class("space-y-4 sm:text-lg md:text-2xl lg:text-3xl")
      .children(paragraphs),
  ];
}
