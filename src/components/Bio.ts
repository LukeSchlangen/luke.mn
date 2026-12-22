import type { Html } from "effect/ui/html";
import type {
  DeploymentConfiguration,
  TenseOption,
  Theme,
  VerbosityOption,
} from "../types/index.ts";
import { TenseToggle, VerbosityToggle } from "./Navbar.ts";

const BIO_WORD_COUNTS: Record<VerbosityOption, number> = {
  short: 24,
  medium: 94,
  long: 108,
};

const blueLinkClass = "underline decoration-blue-400 hover:decoration-blue-600";

function Builders<M>(h: Html.H<M>) {
  return h.a
    .attr("href", "https://goo.gle/builders")
    .class(blueLinkClass)
    .children("builders");
}

function CloudRun<M>(h: Html.H<M>) {
  return h.a
    .attr("href", "https://cloud.google.com/run")
    .class(blueLinkClass)
    .children("Cloud Run");
}

function Firebase<M>(h: Html.H<M>) {
  return h.a
    .attr("href", "https://firebase.google.com/")
    .class(blueLinkClass)
    .children("Firebase");
}

function GoogleAIStudio<M>(h: Html.H<M>) {
  return h.a
    .attr("href", "https://aistudio.google.com/")
    .class(blueLinkClass)
    .children("Google AI Studio");
}

function LearningFollowsExcitement<M>(h: Html.H<M>) {
  return h.a
    .attr("href", "https://youtu.be/n4L4gWoZJBU")
    .class(blueLinkClass)
    .children("learning follows excitement");
}

function TheAgentFactory<M>(h: Html.H<M>) {
  return h.a
    .attr(
      "href",
      "https://www.youtube.com/playlist?list=PLIivdWyY5sqLXR1eSkiM5bE6pFlXC-OSs",
    )
    .class(blueLinkClass)
    .children(h.em("The Agent Factory"));
}

function CoFounderOfCodeChampionship<M>(h: Html.H<M>) {
  return h.a
    .attr("href", "https://www.codechampionship.com/")
    .class(blueLinkClass)
    .children(
      "co-founder of ",
      h.span.class("font-orbitron").children("Code Championship"),
    );
}

function DeveloperAdvocateAtGoogle<M>(h: Html.H<M>) {
  return h.a
    .attr("href", "https://developers.google.com/profile/u/lukeschlangen")
    .class(blueLinkClass)
    .children(
      "developer advocate at ",
      h.span
        .class("font-jost")
        .children(
          h.span.style({ color: "#4285F4" }).children("G"),
          h.span.style({ color: "#DB4437" }).children("o"),
          h.span.style({ color: "#F4B400" }).children("o"),
          h.span.style({ color: "#4285F4" }).children("g"),
          h.span.style({ color: "#0F9D58" }).children("l"),
          h.span.style({ color: "#DB4437" }).children("e"),
        ),
    );
}

function ShortBio<M>(h: Html.H<M>, tense: TenseOption) {
  const isFirstPerson = tense === "first-person";
  return [
    h.p.children(
      isFirstPerson ? "I am a " : "Luke is a ",
      DeveloperAdvocateAtGoogle(h),
      " with a focus on ",
      Builders(h),
      ". ",
    ),
    h.p.children(
      isFirstPerson ? "I am a " : "He is a ",
      CoFounderOfCodeChampionship(h),
      ". ",
    ),
    h.p.children(
      isFirstPerson ? "I believe " : "He believes ",
      LearningFollowsExcitement(h),
      ".",
    ),
  ];
}

function MediumBio<M>(h: Html.H<M>, tense: TenseOption) {
  const isFirstPerson = tense === "first-person";
  return [
    h.p.children(
      isFirstPerson ? "I am a " : "Luke is a ",
      DeveloperAdvocateAtGoogle(h),
      " with a focus on ",
      Builders(h),
      ". ",
      isFirstPerson ? "I help " : "He helps ",
      "people turn their ideas into real, helpful tools. ",
      "Right now, that's a lot of ",
      GoogleAIStudio(h),
      ", ",
      Firebase(h),
      ", and ",
      CloudRun(h),
      ".",
    ),
    h.p.children(
      isFirstPerson ? "I believe " : "He believes ",
      LearningFollowsExcitement(h),
      " and ",
      isFirstPerson ? "enjoy " : "enjoys ",
      "giving approachable talks for beginners, because everyone is a beginner at something.",
    ),
    h.p.children(
      "Previously, ",
      isFirstPerson ? "I " : "he ",
      "taught at a coding bootcamp and led software engineer onboarding at a Fortune 500 company.",
    ),
    h.p.children(
      "Outside of Google, ",
      isFirstPerson ? "I am a " : "he is a ",
      CoFounderOfCodeChampionship(h),
      isFirstPerson ? " where I lead " : " where he leads ",
      "competitive computer coding programs for 3",
      h.sup("rd"),
      " to 9",
      h.sup("th"),
      " grade students.",
    ),
  ];
}

function LongBio<M>(h: Html.H<M>, tense: TenseOption) {
  const isFirstPerson = tense === "first-person";
  return [
    h.p.children(
      isFirstPerson ? "I am a " : "Luke is a ",
      DeveloperAdvocateAtGoogle(h),
      " with a focus on ",
      Builders(h),
      ". ",
      isFirstPerson ? "I help " : "He helps ",
      "people turn their ideas into real, helpful tools. ",
      "Right now, that's a lot of ",
      GoogleAIStudio(h),
      ", ",
      Firebase(h),
      ", and ",
      CloudRun(h),
      ".",
    ),
    h.p.children(
      isFirstPerson ? "I believe " : "He believes ",
      LearningFollowsExcitement(h),
      ". Whether hosting video series like ",
      TheAgentFactory(h),
      ", ",
      h.a
        .attr("href", "https://www.youtube.com/playlist?list=PLUk8t_ZJSGq0")
        .class(blueLinkClass)
        .children("creating hands-on labs"),
      ", or ",
      h.a
        .attr(
          "href",
          "https://www.youtube.com/watch?v=eemS-UTjdb0&list=PLfvLx11x5oR1foMXSlPgwVhWzVGKRzjKR",
        )
        .class(blueLinkClass)
        .children("speaking at conferences"),
      ", ",
      isFirstPerson ? "I love " : "he loves ",
      "to make technology approachable, because everyone is a beginner at something.",
    ),
    h.p.children(
      "Previously, ",
      isFirstPerson ? "I " : "he ",
      "taught at a coding bootcamp and led software engineer onboarding at a Fortune 500 company. ",
    ),
    h.p.children(
      "Outside of Google, ",
      isFirstPerson ? "I am a " : "he is a ",
      CoFounderOfCodeChampionship(h),
      isFirstPerson ? " where I lead " : " where he leads ",
      "competitive computer coding programs for 3",
      h.sup("rd"),
      " to 9",
      h.sup("th"),
      " grade students.",
    ),
  ];
}

export function Bio<M>(
  h: Html.H<M>,
  theme: Theme,
  deploymentConfiguration: DeploymentConfiguration,
) {
  const paragraphs =
    theme.verbosity === "short"
      ? ShortBio(h, theme.tense)
      : theme.verbosity === "long"
        ? LongBio(h, theme.tense)
        : MediumBio(h, theme.tense);

  return [
    h.div
      .class("mb-4 flex justify-between text-sm font-light")
      .children(
        TenseToggle(h, theme, deploymentConfiguration),
        VerbosityToggle(h, theme, deploymentConfiguration, BIO_WORD_COUNTS),
      ),
    h.div
      .class("space-y-4 sm:text-lg md:text-2xl lg:text-3xl")
      .children(paragraphs),
  ];
}
