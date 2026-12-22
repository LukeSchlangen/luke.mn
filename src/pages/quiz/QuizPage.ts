import { Effect, Schema } from "effect";
import { Command, Component, UiSchema } from "effect/ui";
import { Html, HtmlSubscription } from "effect/ui/html";
import { Footer } from "../../components/Footer.ts";
import { Navbar } from "../../components/Navbar.ts";
import { GCP_EXAMS_PRESETS, getTopicSlug } from "../../data/quiz/presets.ts";
import {
  formatMarkdown,
  formatQuestion,
  parseText,
  validateQuestion,
} from "../../data/quiz/quiz-formatters.ts";
import {
  buildQuizQueryString,
  buildQuizTopicUrl,
  resolveQuizInitialState,
} from "../../data/quiz/quiz-search.ts";
import {
  AmbientAnimationSchema,
  AspectRatioSchema,
  ColorThemeSchema,
  PhaseSchema,
  QuizFormatSchema,
  QuizQuestionSchema,
  TOPIC_NAMES,
  type PhaseType,
  type QuizQuestionData,
} from "../../data/quiz/quiz-types.ts";
import { QuizSearchSchema } from "../../routes.ts";
import { DeploymentConfigurationSchema, ThemeSchema } from "../../types/index.ts";
import { CopyText } from "../../utils/clipboard.ts";
import colorValues from "../../utils/color-values.ts";
import { buildPageHead } from "../../utils/metadata.ts";
import { QuizControlsPanel } from "./QuizControlsPanel.ts";
import { QuizEditorPanel, QuizPresetsSidebar } from "./QuizEditorPanel.ts";
import { QuizViewport } from "./QuizViewport.ts";

const SyncQuizUrl = Command.make(
  "quiz/SyncQuizUrl",
  { args: { url: Schema.String } },
  ({ url }) =>
    Effect.sync(() => {
      if (
        typeof window !== "undefined" &&
        `${window.location.pathname}${window.location.search}` !== url
      ) {
        window.history.replaceState(null, "", url);
      }
      return Component.noop;
    }),
);

const CopyTopicUrl = Command.make(
  "quiz/CopyTopicUrl",
  { args: { path: Schema.String } },
  ({ path }) =>
    Effect.tryPromise({
      try: async () => {
        if (typeof window === "undefined" || !navigator.clipboard) {
          return false;
        }
        await navigator.clipboard.writeText(`${window.location.origin}${path}`);
        return true;
      },
      catch: () => false,
    }).pipe(Effect.catch(() => Effect.succeed(false))),
);

const ResetCopyBadge = Command.make(
  "quiz/ResetCopyBadge",
  { mode: "switch" },
  () => Effect.sleep("2 seconds"),
);

const ResetTopicCopyBadge = Command.make(
  "quiz/ResetTopicCopyBadge",
  { mode: "switch" },
  () => Effect.sleep("2 seconds"),
);

export const QuizPageMessage = UiSchema.TaggedEnum({
  UpdatedQuestion: { value: Schema.String },
  SelectedCorrectIndex: { index: Schema.Number },
  UpdatedAnswer: { index: Schema.Number, value: Schema.String },
  UpdatedExplanation: { value: Schema.String },
  UpdatedRawText: { value: Schema.String },
  ChangedFormat: { format: QuizFormatSchema },
  LoadedPreset: { question: QuizQuestionSchema },
  ClickedCopyRaw: {},
  CompletedCopyRaw: { ok: Schema.Boolean },
  ElapsedCopyRawReset: {},
  ClickedCopyTopic: { topicSlug: Schema.String },
  CompletedCopyTopic: { topicSlug: Schema.String, ok: Schema.Boolean },
  ElapsedCopyTopicReset: {},
  SetPhase: { phase: PhaseSchema },
  AdvancedPhase: {},
  RetreatedPhase: {},
  WentToNextQuestion: {},
  WentToPreviousQuestion: {},
  SetHidePanels: { hidePanels: Schema.Boolean },
  SetAspectRatio: { aspectRatio: AspectRatioSchema },
  SetColorTheme: { colorTheme: ColorThemeSchema },
  SetAmbientAnimation: { ambientAnimation: AmbientAnimationSchema },
  SetAnimationSpeed: { animationSpeed: Schema.Number },
  SetTransitionTime: { transitionTime: Schema.Number },
});

const QuizPageModelSchema = Schema.Struct({
  format: QuizFormatSchema,
  questionData: QuizQuestionSchema,
  rawText: Schema.String,
  errors: Schema.Array(Schema.String),
  copied: Schema.Boolean,
  copiedTopicSlug: Schema.NullOr(Schema.String),
  aspectRatio: AspectRatioSchema,
  colorTheme: ColorThemeSchema,
  ambientAnimation: AmbientAnimationSchema,
  animationSpeed: Schema.Number,
  transitionTime: Schema.Number,
  hidePanels: Schema.Boolean,
  phase: PhaseSchema,
});

type QuizPageModel = typeof QuizPageModelSchema.Type;

function computeSyncUrl(
  model: QuizPageModel,
  theme: typeof ThemeSchema.Type,
): string | null {
  const parentExam = GCP_EXAMS_PRESETS.find((exam) =>
    exam.questions.some((item) => item.question === model.questionData.question),
  );
  if (!parentExam) return null;
  const slug = getTopicSlug(parentExam.examName);
  const query = buildQuizQueryString(model);
  return buildQuizTopicUrl(slug, theme, query);
}

function nextPhase(prev: PhaseType): PhaseType {
  if (prev === "edit") return "edit";
  if (prev === 6) return 0;
  return (prev + 1) as PhaseType;
}

function prevPhase(prev: PhaseType): PhaseType {
  if (prev === "edit") return "edit";
  if (prev === 0) return 6;
  return (prev - 1) as PhaseType;
}

function stepPresetQuestion(
  current: QuizQuestionData,
  delta: 1 | -1,
): QuizQuestionData {
  const allQuestions = GCP_EXAMS_PRESETS.flatMap((exam) => exam.questions);
  let currentIndex = allQuestions.findIndex(
    (q) => q.question === current.question,
  );
  if (currentIndex === -1) currentIndex = 0;
  const targetIndex =
    (currentIndex + delta + allQuestions.length) % allQuestions.length;
  return allQuestions[targetIndex];
}

export const QuizPage = Html.component({
  name: "QuizPage",
  props: Schema.Struct({
    theme: ThemeSchema,
    deploymentConfiguration: DeploymentConfigurationSchema,
    initialTopic: Schema.NullOr(Schema.String),
    search: QuizSearchSchema,
  }),
  model: QuizPageModelSchema,
  message: QuizPageMessage,
}).make({
  init: ($) => {
    const initial = resolveQuizInitialState(
      $.props.initialTopic ?? undefined,
      $.props.search,
    );
    return {
      format: "markdown",
      questionData: initial.questionData,
      rawText: formatMarkdown(initial.questionData),
      errors: [],
      copied: false,
      copiedTopicSlug: null,
      aspectRatio: initial.aspectRatio,
      colorTheme: initial.colorTheme,
      ambientAnimation: initial.ambientAnimation,
      animationSpeed: initial.animationSpeed,
      transitionTime: initial.transitionTime,
      hidePanels: initial.hidePanels,
      phase: initial.phase,
    };
  },
  update: {
    UpdatedQuestion: ($, { value }) => {
      const updated: QuizQuestionData = {
        ...$.model.questionData,
        question: value,
      };
      return $.evolve({
        questionData: updated,
        errors: validateQuestion(updated),
        rawText: formatQuestion(updated, $.model.format),
      });
    },
    SelectedCorrectIndex: ($, { index }) => {
      const updated: QuizQuestionData = {
        ...$.model.questionData,
        correctIndex: index,
      };
      return $.evolve({
        questionData: updated,
        errors: validateQuestion(updated),
        rawText: formatQuestion(updated, $.model.format),
      });
    },
    UpdatedAnswer: ($, { index, value }) => {
      const nextAnswers = [...$.model.questionData.answers];
      nextAnswers[index] = value;
      const updated: QuizQuestionData = {
        ...$.model.questionData,
        answers: nextAnswers,
      };
      return $.evolve({
        questionData: updated,
        errors: validateQuestion(updated),
        rawText: formatQuestion(updated, $.model.format),
      });
    },
    UpdatedExplanation: ($, { value }) => {
      const updated: QuizQuestionData = {
        ...$.model.questionData,
        explanation: value,
      };
      return $.evolve({
        questionData: updated,
        errors: validateQuestion(updated),
        rawText: formatQuestion(updated, $.model.format),
      });
    },
    UpdatedRawText: ($, { value }) => {
      const result = parseText(value);
      if (result.errors.length > 0) {
        return $.evolve({ rawText: value, errors: result.errors });
      }
      return $.evolve({
        rawText: value,
        errors: [],
        questionData: result.data ?? $.model.questionData,
        format: result.format,
      });
    },
    ChangedFormat: ($, { format }) =>
      $.evolve({
        format,
        rawText: formatQuestion($.model.questionData, format),
      }),
    LoadedPreset: ($, { question }) => {
      const nextModel: QuizPageModel = {
        ...$.model,
        questionData: question,
        errors: [],
        rawText: formatQuestion(question, $.model.format),
      };
      const url = computeSyncUrl(nextModel, $.props.theme);
      return url
        ? $.set(nextModel).run(SyncQuizUrl.make({ url }))
        : $.set(nextModel);
    },
    ClickedCopyRaw: ($) =>
      $.run(
        CopyText.make({ text: $.model.rawText }).pipe(
          Command.map((ok) => QuizPageMessage.CompletedCopyRaw({ ok })),
        ),
      ),
    CompletedCopyRaw: ($, { ok }) =>
      ok
        ? $.evolve({ copied: true }).run(
            ResetCopyBadge.make().pipe(
              Command.as(QuizPageMessage.ElapsedCopyRawReset()),
            ),
          )
        : $.evolve({ copied: false }),
    ElapsedCopyRawReset: ($) => $.evolve({ copied: false }),
    ClickedCopyTopic: ($, { topicSlug }) => {
      const query = buildQuizQueryString($.model);
      const path = buildQuizTopicUrl(topicSlug, $.props.theme, query);
      return $.run(
        CopyTopicUrl.make({ path }).pipe(
          Command.map((ok) =>
            QuizPageMessage.CompletedCopyTopic({ topicSlug, ok }),
          ),
        ),
      );
    },
    CompletedCopyTopic: ($, { topicSlug, ok }) =>
      ok
        ? $.evolve({ copiedTopicSlug: topicSlug }).run(
            ResetTopicCopyBadge.make().pipe(
              Command.as(QuizPageMessage.ElapsedCopyTopicReset()),
            ),
          )
        : $.evolve({ copiedTopicSlug: null }),
    ElapsedCopyTopicReset: ($) => $.evolve({ copiedTopicSlug: null }),
    SetPhase: ($, { phase }) => {
      const nextModel: QuizPageModel = { ...$.model, phase };
      const url = computeSyncUrl(nextModel, $.props.theme);
      return url
        ? $.set(nextModel).run(SyncQuizUrl.make({ url }))
        : $.set(nextModel);
    },
    AdvancedPhase: ($) => {
      const phase = nextPhase($.model.phase);
      const nextModel: QuizPageModel = { ...$.model, phase };
      const url = computeSyncUrl(nextModel, $.props.theme);
      return url
        ? $.set(nextModel).run(SyncQuizUrl.make({ url }))
        : $.set(nextModel);
    },
    RetreatedPhase: ($) => {
      const phase = prevPhase($.model.phase);
      const nextModel: QuizPageModel = { ...$.model, phase };
      const url = computeSyncUrl(nextModel, $.props.theme);
      return url
        ? $.set(nextModel).run(SyncQuizUrl.make({ url }))
        : $.set(nextModel);
    },
    WentToNextQuestion: ($) => {
      const question = stepPresetQuestion($.model.questionData, 1);
      const nextModel: QuizPageModel = {
        ...$.model,
        questionData: question,
        errors: [],
        rawText: formatQuestion(question, $.model.format),
        phase: 0,
      };
      const url = computeSyncUrl(nextModel, $.props.theme);
      return url
        ? $.set(nextModel).run(SyncQuizUrl.make({ url }))
        : $.set(nextModel);
    },
    WentToPreviousQuestion: ($) => {
      const question = stepPresetQuestion($.model.questionData, -1);
      const nextModel: QuizPageModel = {
        ...$.model,
        questionData: question,
        errors: [],
        rawText: formatQuestion(question, $.model.format),
        phase: 0,
      };
      const url = computeSyncUrl(nextModel, $.props.theme);
      return url
        ? $.set(nextModel).run(SyncQuizUrl.make({ url }))
        : $.set(nextModel);
    },
    SetHidePanels: ($, { hidePanels }) => {
      const nextModel: QuizPageModel = { ...$.model, hidePanels };
      const url = computeSyncUrl(nextModel, $.props.theme);
      return url
        ? $.set(nextModel).run(SyncQuizUrl.make({ url }))
        : $.set(nextModel);
    },
    SetAspectRatio: ($, { aspectRatio }) => {
      const nextModel: QuizPageModel = { ...$.model, aspectRatio };
      const url = computeSyncUrl(nextModel, $.props.theme);
      return url
        ? $.set(nextModel).run(SyncQuizUrl.make({ url }))
        : $.set(nextModel);
    },
    SetColorTheme: ($, { colorTheme }) => {
      const nextModel: QuizPageModel = { ...$.model, colorTheme };
      const url = computeSyncUrl(nextModel, $.props.theme);
      return url
        ? $.set(nextModel).run(SyncQuizUrl.make({ url }))
        : $.set(nextModel);
    },
    SetAmbientAnimation: ($, { ambientAnimation }) => {
      const nextModel: QuizPageModel = { ...$.model, ambientAnimation };
      const url = computeSyncUrl(nextModel, $.props.theme);
      return url
        ? $.set(nextModel).run(SyncQuizUrl.make({ url }))
        : $.set(nextModel);
    },
    SetAnimationSpeed: ($, { animationSpeed }) => {
      const nextModel: QuizPageModel = { ...$.model, animationSpeed };
      const url = computeSyncUrl(nextModel, $.props.theme);
      return url
        ? $.set(nextModel).run(SyncQuizUrl.make({ url }))
        : $.set(nextModel);
    },
    SetTransitionTime: ($, { transitionTime }) => {
      const nextModel: QuizPageModel = { ...$.model, transitionTime };
      const url = computeSyncUrl(nextModel, $.props.theme);
      return url
        ? $.set(nextModel).run(SyncQuizUrl.make({ url }))
        : $.set(nextModel);
    },
  },
  subscriptions: ({ model }) => [
    HtmlSubscription.keySequences([
      ...(model.hidePanels
        ? [
            {
              key: "Escape",
              message: QuizPageMessage.SetHidePanels({ hidePanels: false }),
              whileTyping: true,
            },
          ]
        : []),
      ...(model.phase !== "edit"
        ? [
            { key: "ArrowDown", message: QuizPageMessage.AdvancedPhase() },
            { key: "ArrowUp", message: QuizPageMessage.RetreatedPhase() },
            {
              key: "ArrowRight",
              message: QuizPageMessage.WentToNextQuestion(),
            },
            {
              key: "ArrowLeft",
              message: QuizPageMessage.WentToPreviousQuestion(),
            },
          ]
        : []),
    ]),
  ],
  head: ({ props: { theme, initialTopic } }) => {
    const topicName = initialTopic ? TOPIC_NAMES[initialTopic] : undefined;
    const title = topicName
      ? `${topicName} Quiz | Luke Schlangen`
      : "Interactive Quiz Creator | Luke Schlangen";
    const description = topicName
      ? `Test your knowledge on ${topicName} with interactive 9:16 presentation quizzes.`
      : "Create, format, and present interactive 9:16 quizzes designed for YouTube Shorts.";
    const canonicalPath = initialTopic ? `/quiz/${initialTopic}` : "/quiz";

    return buildPageHead({ title, description, theme, canonicalPath });
  },
  view: (h, model) => {
    const { theme, deploymentConfiguration } = h.props;
    const { textColorClass, textBackgroundColorClass } = colorValues(theme);
    const { hidePanels, phase } = model;

    return h.div
      .class(
        `w-full ${
          hidePanels
            ? "flex h-screen flex-col items-center justify-center overflow-hidden"
            : "min-h-screen pb-12"
        } ${textColorClass}`,
      )
      .children(
        !hidePanels && Navbar(h, theme, deploymentConfiguration),
        hidePanels &&
          h.button
            .attrs({
              type: "button",
              title: "Press ESC or click to restore control panel layout",
            })
            .on("click", QuizPageMessage.SetHidePanels({ hidePanels: false }))
            .class(
              "fixed top-4 right-4 z-50 flex cursor-pointer items-center gap-2 border border-amber-400/20 bg-amber-500 px-4 py-2.5 text-xs font-extrabold text-white shadow-2xl transition hover:bg-amber-600",
            )
            .children(
              h.span("👁️ Show Control Panels"),
              h.span
                .class("rounded bg-black/20 px-1 py-0.5 text-[9px] opacity-60")
                .children("ESC"),
            ),
        h.div
          .class(
            hidePanels
              ? "flex h-full w-full items-center justify-center overflow-hidden"
              : "mx-auto mt-6 w-full max-w-[1700px] px-4",
          )
          .children(
            h.div
              .class(
                hidePanels
                  ? "flex h-full w-full items-center justify-center"
                  : "grid grid-cols-1 items-start gap-6 xl:grid-cols-12",
              )
              .children(
                !hidePanels &&
                  QuizPresetsSidebar(h, {
                    theme,
                    textBackgroundColorClass,
                    questionData: model.questionData,
                    copiedTopicSlug: model.copiedTopicSlug,
                    callbacks: {
                      onCopyTopicLink: (topicSlug) =>
                        QuizPageMessage.ClickedCopyTopic({ topicSlug }),
                      onLoadPreset: (question) =>
                        QuizPageMessage.LoadedPreset({ question }),
                    },
                  }),
                h.div
                  .class(
                    hidePanels
                      ? "flex h-full w-full items-center justify-center"
                      : "xl:col-span-9",
                  )
                  .children(
                    phase === "edit"
                      ? QuizEditorPanel(h, {
                          theme,
                          textBackgroundColorClass,
                          questionData: model.questionData,
                          rawText: model.rawText,
                          format: model.format,
                          errors: model.errors,
                          copied: model.copied,
                          callbacks: {
                            onChangeQuestion: (value) =>
                              QuizPageMessage.UpdatedQuestion({ value }),
                            onSelectCorrectIndex: (index) =>
                              QuizPageMessage.SelectedCorrectIndex({ index }),
                            onChangeAnswer: (index, value) =>
                              QuizPageMessage.UpdatedAnswer({ index, value }),
                            onChangeExplanation: (value) =>
                              QuizPageMessage.UpdatedExplanation({ value }),
                            onLaunchPlayer: QuizPageMessage.SetPhase({
                              phase: 0,
                            }),
                            onChangeFormat: (format) =>
                              QuizPageMessage.ChangedFormat({ format }),
                            onChangeRawText: (value) =>
                              QuizPageMessage.UpdatedRawText({ value }),
                            onCopyRawText: QuizPageMessage.ClickedCopyRaw(),
                          },
                        })
                      : h.div
                          .class(
                            hidePanels
                              ? "flex h-full w-full items-center justify-center"
                              : "flex flex-col items-stretch justify-center gap-8 lg:flex-row",
                          )
                          .children(
                            h.div
                              .class(
                                hidePanels
                                  ? "flex h-full w-full flex-row items-center justify-center gap-8"
                                  : "flex flex-1 flex-wrap items-center justify-center gap-8",
                              )
                              .children(
                                model.aspectRatio === "Both"
                                  ? [
                                      h.div
                                        .key("both-9-16")
                                        .class(
                                          hidePanels
                                            ? "flex flex-col items-center"
                                            : "flex w-full max-w-[420px] flex-col items-center",
                                        )
                                        .children(
                                          !hidePanels &&
                                            h.span
                                              .class(
                                                "mb-2 text-xs font-bold tracking-widest uppercase opacity-60",
                                              )
                                              .children("9:16 Viewport"),
                                          QuizViewport(h, {
                                            key: "vp-9-16",
                                            props: {
                                              ratio: "9:16",
                                              phase,
                                              questionData: model.questionData,
                                              colorTheme: model.colorTheme,
                                              ambientAnimation:
                                                model.ambientAnimation,
                                              animationSpeed:
                                                model.animationSpeed,
                                              transitionTime:
                                                model.transitionTime,
                                              hidePanels,
                                              isBothMode: true,
                                            },
                                            onEmit: {
                                              Advanced: () =>
                                                QuizPageMessage.AdvancedPhase(),
                                            },
                                          }),
                                        ),
                                      h.div
                                        .key("both-16-9")
                                        .class(
                                          hidePanels
                                            ? "flex flex-col items-center"
                                            : "flex w-full max-w-[850px] flex-col items-center",
                                        )
                                        .children(
                                          !hidePanels &&
                                            h.span
                                              .class(
                                                "mb-2 text-xs font-bold tracking-widest uppercase opacity-60",
                                              )
                                              .children("16:9 Viewport"),
                                          QuizViewport(h, {
                                            key: "vp-16-9",
                                            props: {
                                              ratio: "16:9",
                                              phase,
                                              questionData: model.questionData,
                                              colorTheme: model.colorTheme,
                                              ambientAnimation:
                                                model.ambientAnimation,
                                              animationSpeed:
                                                model.animationSpeed,
                                              transitionTime:
                                                model.transitionTime,
                                              hidePanels,
                                              isBothMode: true,
                                            },
                                            onEmit: {
                                              Advanced: () =>
                                                QuizPageMessage.AdvancedPhase(),
                                            },
                                          }),
                                        ),
                                    ]
                                  : QuizViewport(h, {
                                      key: `vp-${model.aspectRatio}`,
                                      props: {
                                        ratio: model.aspectRatio,
                                        phase,
                                        questionData: model.questionData,
                                        colorTheme: model.colorTheme,
                                        ambientAnimation:
                                          model.ambientAnimation,
                                        animationSpeed: model.animationSpeed,
                                        transitionTime: model.transitionTime,
                                        hidePanels,
                                        isBothMode: false,
                                      },
                                      onEmit: {
                                        Advanced: () =>
                                          QuizPageMessage.AdvancedPhase(),
                                      },
                                    }),
                              ),
                            !hidePanels &&
                              QuizControlsPanel(h, {
                                theme,
                                textBackgroundColorClass,
                                phase,
                                transitionTime: model.transitionTime,
                                ambientAnimation: model.ambientAnimation,
                                animationSpeed: model.animationSpeed,
                                aspectRatio: model.aspectRatio,
                                colorTheme: model.colorTheme,
                                callbacks: {
                                  onRetreatPhase:
                                    QuizPageMessage.RetreatedPhase(),
                                  onAdvancePhase:
                                    QuizPageMessage.AdvancedPhase(),
                                  onSetPhase: (next) =>
                                    QuizPageMessage.SetPhase({ phase: next }),
                                  onSetTransitionTime: (transitionTime) =>
                                    QuizPageMessage.SetTransitionTime({
                                      transitionTime,
                                    }),
                                  onSetAmbientAnimation: (ambientAnimation) =>
                                    QuizPageMessage.SetAmbientAnimation({
                                      ambientAnimation,
                                    }),
                                  onSetAnimationSpeed: (animationSpeed) =>
                                    QuizPageMessage.SetAnimationSpeed({
                                      animationSpeed,
                                    }),
                                  onSetAspectRatio: (aspectRatio) =>
                                    QuizPageMessage.SetAspectRatio({
                                      aspectRatio,
                                    }),
                                  onSetColorTheme: (colorTheme) =>
                                    QuizPageMessage.SetColorTheme({
                                      colorTheme,
                                    }),
                                  onHidePanels: QuizPageMessage.SetHidePanels({
                                    hidePanels: true,
                                  }),
                                },
                              }),
                          ),
                  ),
              ),
          ),
        !hidePanels && h.div.class("mt-12").children(Footer(h)),
      );
  },
});
