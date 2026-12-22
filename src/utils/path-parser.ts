import { Effect, Option, Schema } from "effect";
import {
  ColorOptionSchema,
  FrameworkOptionSchema,
  PageOptionSchema,
  SourceOptionSchema,
  TargetOptionSchema,
  TenseOptionSchema,
  VerbosityOptionSchema,
  VibeOptionSchema,
  type ColorOption,
  type DeploymentConfiguration,
  type FrameworkOption,
  type PageOption,
  type SourceOption,
  type TargetOption,
  type TenseOption,
  type Theme,
  type VerbosityOption,
  type VibeOption,
} from "../types/index.ts";

export const QUIZ_TOPIC_SLUGS = [
  "agentic-harness",
  "cloud-digital-leader",
  "associate-cloud-engineer",
  "professional-cloud-architect",
  "professional-data-engineer",
  "professional-cloud-security-engineer",
  "ai-token-economics",
  "ai-token-economics-finops",
] as const;

export const QuizTopicSlugSchema = Schema.Literals(QUIZ_TOPIC_SLUGS);
export type QuizTopicSlug = typeof QuizTopicSlugSchema.Type;

export interface PathParserResult {
  readonly theme: Theme;
  readonly deploymentConfiguration: DeploymentConfiguration;
  readonly remainingSlug: ReadonlyArray<string>;
  readonly topic: QuizTopicSlug | undefined;
}

const decodePage = Schema.decodeUnknownOption(PageOptionSchema);
const decodeVibe = Schema.decodeUnknownOption(VibeOptionSchema);
const decodeColor = Schema.decodeUnknownOption(ColorOptionSchema);
const decodeTense = Schema.decodeUnknownOption(TenseOptionSchema);
const decodeVerbosity = Schema.decodeUnknownOption(VerbosityOptionSchema);
const decodeFramework = Schema.decodeUnknownOption(FrameworkOptionSchema);
const decodeTarget = Schema.decodeUnknownOption(TargetOptionSchema);
const decodeSource = Schema.decodeUnknownOption(SourceOptionSchema);
const isQuizTopicSlug = Schema.is(QuizTopicSlugSchema);

export const consumeOption = <A>(
  slugs: ReadonlyArray<string>,
  decode: (input: unknown) => Option.Option<A>,
): { readonly result: Option.Option<A>; readonly remaining: ReadonlyArray<string> } => {
  if (slugs.length === 0) {
    return { result: Option.none(), remaining: slugs };
  }

  const decodeResult = decode(slugs[0]);
  if (Option.isSome(decodeResult)) {
    return { result: decodeResult, remaining: slugs.slice(1) };
  }

  return { result: Option.none(), remaining: slugs };
};

export const parseSlugEffect = (
  slug?: ReadonlyArray<string>,
): Effect.Effect<PathParserResult> =>
  Effect.sync(() => {
    let workingSlugs: ReadonlyArray<string> = slug ? [...slug] : [];

    let page: PageOption = "not-found";
    let vibe: VibeOption = "standard";
    let color: ColorOption = "light";
    let tense: TenseOption = "first-person";
    let verbosity: VerbosityOption = "medium";

    let framework: FrameworkOption = "angular-ssr";
    let target: TargetOption = "cloud-run";
    let source: SourceOption = "local";

    if (workingSlugs[0] === "index") {
      page = "home";
      workingSlugs = workingSlugs.slice(1);
    }

    const pageCons = consumeOption(workingSlugs, decodePage);
    if (Option.isSome(pageCons.result)) {
      page = pageCons.result.value;
      workingSlugs = pageCons.remaining;
    }

    let extractedTopic: QuizTopicSlug | undefined = undefined;
    const topicIdx = workingSlugs.findIndex((s) => isQuizTopicSlug(s));
    if (topicIdx !== -1) {
      const matchedSlug = workingSlugs[topicIdx];
      if (isQuizTopicSlug(matchedSlug)) {
        extractedTopic = matchedSlug;
      }
      workingSlugs = [
        ...workingSlugs.slice(0, topicIdx),
        ...workingSlugs.slice(topicIdx + 1),
      ];
    }

    const vibeCons = consumeOption(workingSlugs, decodeVibe);
    if (Option.isSome(vibeCons.result)) {
      vibe = vibeCons.result.value;
      workingSlugs = vibeCons.remaining;
    }

    const colorCons = consumeOption(workingSlugs, decodeColor);
    if (Option.isSome(colorCons.result)) {
      color = colorCons.result.value;
      workingSlugs = colorCons.remaining;
    }

    const tenseCons = consumeOption(workingSlugs, decodeTense);
    if (Option.isSome(tenseCons.result)) {
      tense = tenseCons.result.value;
      workingSlugs = tenseCons.remaining;
    }

    const verbosityCons = consumeOption(workingSlugs, decodeVerbosity);
    if (Option.isSome(verbosityCons.result)) {
      verbosity = verbosityCons.result.value;
      workingSlugs = verbosityCons.remaining;
    }

    const frameworkCons = consumeOption(workingSlugs, decodeFramework);
    if (Option.isSome(frameworkCons.result)) {
      framework = frameworkCons.result.value;
      workingSlugs = frameworkCons.remaining;
    }

    const targetCons = consumeOption(workingSlugs, decodeTarget);
    if (Option.isSome(targetCons.result)) {
      target = targetCons.result.value;
      workingSlugs = targetCons.remaining;
    }

    const sourceCons = consumeOption(workingSlugs, decodeSource);
    if (Option.isSome(sourceCons.result)) {
      source = sourceCons.result.value;
      workingSlugs = sourceCons.remaining;
    }

    return {
      theme: { page, vibe, color, tense, verbosity },
      deploymentConfiguration: { framework, target, source },
      remainingSlug: workingSlugs,
      topic: extractedTopic,
    };
  });

export default function pathParser(slug?: ReadonlyArray<string>): PathParserResult {
  return Effect.runSync(parseSlugEffect(slug));
}
