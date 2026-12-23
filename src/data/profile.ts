import type { TenseOption, VerbosityOption } from "../types/index.ts";

export const SITE_BASE_URL = "https://www.luke.mn";
export const SITE_BADGE_COLOR = "FCC83F";

export type BioLinkStyle =
  | "plain"
  | "italic"
  | "google-brand"
  | "code-championship";

export interface BioLink {
  readonly href: string;
  readonly label: string;
  readonly style: BioLinkStyle;
}

export const BIO_LINKS = {
  developerAdvocateAtGoogle: {
    href: "https://developers.google.com/profile/u/lukeschlangen",
    label: "developer advocate at Google",
    style: "google-brand",
  },
  builders: {
    href: "https://goo.gle/builders",
    label: "builders",
    style: "plain",
  },
  googleAiStudio: {
    href: "https://aistudio.google.com/",
    label: "Google AI Studio",
    style: "plain",
  },
  firebase: {
    href: "https://firebase.google.com/",
    label: "Firebase",
    style: "plain",
  },
  cloudRun: {
    href: "https://cloud.google.com/run",
    label: "Cloud Run",
    style: "plain",
  },
  learningFollowsExcitement: {
    href: "https://youtu.be/n4L4gWoZJBU",
    label: "learning follows excitement",
    style: "plain",
  },
  theAgentFactory: {
    href: "https://www.youtube.com/playlist?list=PLIivdWyY5sqLXR1eSkiM5bE6pFlXC-OSs",
    label: "The Agent Factory",
    style: "italic",
  },
  handsOnLabs: {
    href: "https://www.youtube.com/playlist?list=PLUk8t_ZJSGq0",
    label: "creating hands-on labs",
    style: "plain",
  },
  speakingAtConferences: {
    href: "https://www.youtube.com/watch?v=eemS-UTjdb0&list=PLfvLx11x5oR1foMXSlPgwVhWzVGKRzjKR",
    label: "speaking at conferences",
    style: "plain",
  },
  codeChampionship: {
    href: "https://www.codechampionship.com/",
    label: "co-founder of Code Championship",
    style: "code-championship",
  },
} as const satisfies Record<string, BioLink>;

export type BioLinkId = keyof typeof BIO_LINKS;

export type BioSegment =
  | { readonly type: "text"; readonly value: string }
  | { readonly type: "link"; readonly id: BioLinkId }
  | { readonly type: "sup"; readonly value: string };

export type BioParagraph = ReadonlyArray<BioSegment>;

const text = (value: string): BioSegment => ({ type: "text", value });
const link = (id: BioLinkId): BioSegment => ({ type: "link", id });
const sup = (value: string): BioSegment => ({ type: "sup", value });

function introParagraph(isFirstPerson: boolean): BioParagraph {
  return [
    text(isFirstPerson ? "I am a " : "Luke is a "),
    link("developerAdvocateAtGoogle"),
    text(" with a focus on "),
    link("builders"),
    text(isFirstPerson ? ". I help " : ". He helps "),
    text("people turn their ideas into real, helpful tools. "),
    text("Right now, that's a lot of "),
    link("googleAiStudio"),
    text(", "),
    link("firebase"),
    text(", and "),
    link("cloudRun"),
    text("."),
  ];
}

function backgroundParagraph(isFirstPerson: boolean): BioParagraph {
  return [
    text(
      `Previously, ${isFirstPerson ? "I " : "he "}taught at a coding bootcamp and led software engineer onboarding at a Fortune 500 company.`,
    ),
  ];
}

function codeChampionshipParagraph(isFirstPerson: boolean): BioParagraph {
  return [
    text(`Outside of Google, ${isFirstPerson ? "I am a " : "he is a "}`),
    link("codeChampionship"),
    text(
      isFirstPerson
        ? " where I lead competitive computer coding programs for 3"
        : " where he leads competitive computer coding programs for 3",
    ),
    sup("rd"),
    text(" to 9"),
    sup("th"),
    text(" grade students."),
  ];
}

export function getBioParagraphs(
  verbosity: VerbosityOption,
  tense: TenseOption,
): ReadonlyArray<BioParagraph> {
  const isFirstPerson = tense === "first-person";

  if (verbosity === "short") {
    return [
      [
        text(isFirstPerson ? "I am a " : "Luke is a "),
        link("developerAdvocateAtGoogle"),
        text(" with a focus on "),
        link("builders"),
        text("."),
      ],
      [
        text(isFirstPerson ? "I am a " : "He is a "),
        link("codeChampionship"),
        text("."),
      ],
      [
        text(isFirstPerson ? "I believe " : "He believes "),
        link("learningFollowsExcitement"),
        text("."),
      ],
    ];
  }

  if (verbosity === "long") {
    return [
      introParagraph(isFirstPerson),
      [
        text(isFirstPerson ? "I believe " : "He believes "),
        link("learningFollowsExcitement"),
        text(". Whether hosting video series like "),
        link("theAgentFactory"),
        text(", "),
        link("handsOnLabs"),
        text(", or "),
        link("speakingAtConferences"),
        text(
          `, ${isFirstPerson ? "I love " : "he loves "}to make technology approachable, because everyone is a beginner at something.`,
        ),
      ],
      backgroundParagraph(isFirstPerson),
      codeChampionshipParagraph(isFirstPerson),
    ];
  }

  return [
    introParagraph(isFirstPerson),
    [
      text(isFirstPerson ? "I believe " : "He believes "),
      link("learningFollowsExcitement"),
      text(
        ` and ${isFirstPerson ? "enjoy " : "enjoys "}giving approachable talks for beginners, because everyone is a beginner at something.`,
      ),
    ],
    backgroundParagraph(isFirstPerson),
    codeChampionshipParagraph(isFirstPerson),
  ];
}

function paragraphToPlainText(paragraph: BioParagraph): string {
  return paragraph
    .map((segment) => {
      if (segment.type === "link") {
        return BIO_LINKS[segment.id].label;
      }
      return segment.value;
    })
    .join("")
    .trim();
}

export function countBioWords(
  verbosity: VerbosityOption,
  tense: TenseOption = "first-person",
): number {
  return getBioParagraphs(verbosity, tense).reduce((total, paragraph) => {
    const plain = paragraphToPlainText(paragraph);
    if (!plain) return total;
    return total + plain.split(/\s+/).length;
  }, 0);
}

export const BIO_WORD_COUNTS: Record<VerbosityOption, number> = {
  short: countBioWords("short"),
  medium: countBioWords("medium"),
  long: countBioWords("long"),
};

export interface SocialLink {
  readonly id: "youtube" | "linkedin";
  readonly label: string;
  readonly handle: string;
  readonly href: string;
  readonly ariaLabel: string;
  readonly brandColor: string;
  readonly badgeLogo: string;
}

export type SocialLinkId = SocialLink["id"];

export const SOCIAL_LINKS: ReadonlyArray<SocialLink> = [
  {
    id: "youtube",
    label: "YouTube",
    handle: "@LukeSchlangen",
    href: "https://www.youtube.com/@LukeSchlangen",
    ariaLabel: "Luke Schlangen on YouTube",
    brandColor: "#FF0000",
    badgeLogo: "youtube",
  },
  {
    id: "linkedin",
    label: "LinkedIn",
    handle: "lukeschlangen",
    href: "https://www.linkedin.com/in/lukeschlangen",
    ariaLabel: "Luke Schlangen on LinkedIn",
    brandColor: "#007FB1",
    badgeLogo: "linkedin",
  },
];

export const GITHUB_PROFILE_HEADER_COMMENT =
  '<!-- Generated from LukeSchlangen/luke.mn (src/data/profile.ts). Edit luke.mn and run "pnpm profile:sync". -->';

function renderParagraphToMarkdown(paragraph: BioParagraph): string {
  return paragraph
    .map((segment) => {
      if (segment.type === "text") {
        return segment.value;
      }
      if (segment.type === "sup") {
        return `<sup>${segment.value}</sup>`;
      }
      const bioLink = BIO_LINKS[segment.id];
      const label =
        bioLink.style === "italic" ? `*${bioLink.label}*` : bioLink.label;
      return `[${label}](${bioLink.href})`;
    })
    .join("")
    .trim();
}

export function renderGithubProfileReadme(): string {
  const bioMarkdown = getBioParagraphs("long", "first-person")
    .map(renderParagraphToMarkdown)
    .join("\n\n");

  const siteBadge = `  <a href="${SITE_BASE_URL}/"><img src="https://img.shields.io/badge/luke.mn-Full_Site-${SITE_BADGE_COLOR}?style=for-the-badge&labelColor=18181B" alt="luke.mn — Full Site" /></a>`;
  const socialBadges = SOCIAL_LINKS.map((item) => {
    const color = item.brandColor.replace(/^#/, "");
    return `  <a href="${item.href}"><img src="https://img.shields.io/badge/${item.label}-${item.handle}-${color}?style=for-the-badge&logo=${item.badgeLogo}&logoColor=white&labelColor=18181B" alt="${item.ariaLabel}" /></a>`;
  });

  return [
    GITHUB_PROFILE_HEADER_COMMENT,
    bioMarkdown,
    `<p>\n${[siteBadge, ...socialBadges].join("\n")}\n</p>`,
  ].join("\n\n") + "\n";
}
