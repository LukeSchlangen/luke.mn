import { Effect, Queue, Schema, Stream } from "effect";
import { Mount, UiSchema } from "effect/ui";
import { Html } from "effect/ui/html";
import {
  getAspectClasses,
  getPlayerThemeClasses,
  ThemeGradientDef,
} from "../../data/quiz/quiz-themes.ts";
import {
  AmbientAnimationSchema,
  ColorThemeSchema,
  PhaseSchema,
  QuizQuestionSchema,
  ViewportRatioSchema,
  type QuizQuestionData,
} from "../../data/quiz/quiz-types.ts";
import { QuizAmbientBg } from "./QuizAmbientBg.ts";

const ViewportMeasurementsSchema = Schema.Struct({
  layer1FontSize: Schema.NullOr(Schema.Number),
  layer2FontSize: Schema.NullOr(Schema.Number),
  explanationFontSize: Schema.NullOr(Schema.Number),
  cardOffsets: Schema.Array(Schema.Number),
  correctCardHeight: Schema.NullOr(Schema.Number),
});

type ViewportMeasurements = typeof ViewportMeasurementsSchema.Type;

type PretextModule = {
  readonly prepare: typeof import("@chenglou/pretext").prepare;
  readonly layout: typeof import("@chenglou/pretext").layout;
};

let cachedPretext: PretextModule | null = null;

async function loadPretext(): Promise<PretextModule> {
  if (cachedPretext) return cachedPretext;
  const mod = await import("@chenglou/pretext");
  cachedPretext = { prepare: mod.prepare, layout: mod.layout };
  return cachedPretext;
}

function computePretextFontSizes(
  container: HTMLElement,
  questionData: QuizQuestionData,
  pretext: PretextModule,
): {
  readonly layer1FontSize: number | null;
  readonly layer2FontSize: number | null;
  readonly explanationFontSize: number | null;
} {
  const { prepare, layout } = pretext;
  const containerRect = container.getBoundingClientRect();
  if (containerRect.width === 0 || containerRect.height === 0) {
    return {
      layer1FontSize: null,
      layer2FontSize: null,
      explanationFontSize: null,
    };
  }

  const fontFamily =
    window.getComputedStyle(container).fontFamily || "system-ui, sans-serif";
  const canvas = document.createElement("canvas");
  const ctx = canvas.getContext("2d");

  // 1. Layer 1 (Question)
  let layer1Optimal = 4;
  {
    let low = 4;
    let high = 120;
    const normalizedQuestion = questionData.question.replace(
      /\s+\?/g,
      "\u00A0?",
    );
    const words = normalizedQuestion.split(/\s+/).filter(Boolean);

    for (let i = 0; i < 11; i++) {
      const mid = (low + high) / 2;
      const textFontSize = mid * 1.8;
      const font = `900 ${textFontSize}px ${fontFamily}`;
      const parentWidth = containerRect.width - 3 * mid;
      const cardWidth = parentWidth * 0.88;
      const questionMaxWidth = cardWidth - 4 * mid;

      if (questionMaxWidth <= 0) {
        high = mid;
        continue;
      }

      const maxCardHeight = containerRect.height * 0.75;
      try {
        const prepared = prepare(normalizedQuestion, font);
        const { height } = layout(
          prepared,
          questionMaxWidth,
          textFontSize * 1.375,
        );
        const totalHeight = height + 4 * mid;

        let wordOverflows = false;
        if (ctx) {
          ctx.font = font;
          for (const word of words) {
            if (ctx.measureText(word).width > questionMaxWidth) {
              wordOverflows = true;
              break;
            }
          }
        }

        if (
          !wordOverflows &&
          totalHeight <= maxCardHeight &&
          cardWidth <= containerRect.width
        ) {
          layer1Optimal = mid;
          low = mid;
        } else {
          high = mid;
        }
      } catch {
        high = mid;
      }
    }
  }

  // 2. Layer 2 (Answers)
  let layer2Optimal = 4;
  const maxLayer2Height = containerRect.height * 0.9;
  {
    let low = 4;
    let high = 120;
    for (let i = 0; i < 11; i++) {
      const mid = (low + high) / 2;
      const parentWidth = containerRect.width - 3 * mid;
      const layer2MaxWidth = parentWidth * 0.88;
      let wordOverflows = false;
      let answersHeight = 0;

      for (let j = 0; j < 4; j++) {
        const ans = questionData.answers[j] ?? "";
        const normalizedAns = ans.replace(/\s+\?/g, "\u00A0?");
        const badgeAndGapWidth = (2 * 0.85 + 0.8) * mid;
        const paddingWidth = 2.2 * mid;
        const answerTextMaxWidth =
          layer2MaxWidth - (badgeAndGapWidth + paddingWidth);

        if (answerTextMaxWidth <= 0) {
          wordOverflows = true;
        }

        const font = `bold ${mid}px ${fontFamily}`;
        try {
          const preparedAns = prepare(normalizedAns, font);
          const { height: ansTextHeight } = layout(
            preparedAns,
            answerTextMaxWidth,
            mid * 1.375,
          );
          const badgeHeight = 2 * 0.85 * mid;
          answersHeight +=
            Math.max(badgeHeight, ansTextHeight) + 1.6 * mid + 0.1 * mid;

          if (ctx && !wordOverflows) {
            ctx.font = font;
            const ansWords = normalizedAns.split(/\s+/).filter(Boolean);
            for (const word of ansWords) {
              if (ctx.measureText(word).width > answerTextMaxWidth) {
                wordOverflows = true;
                break;
              }
            }
          }
        } catch {
          const charWidth = mid * 0.6;
          const estimatedWidth = normalizedAns.length * charWidth;
          const lines =
            Math.ceil(estimatedWidth / Math.max(1, answerTextMaxWidth)) || 1;
          const fallbackHeight = lines * mid * 1.375;
          const badgeHeight = 2 * 0.85 * mid;
          answersHeight += Math.max(badgeHeight, fallbackHeight) + 1.7 * mid;
        }
      }

      const totalHeight = answersHeight + 5.8 * mid;
      if (!wordOverflows && totalHeight <= maxLayer2Height) {
        layer2Optimal = mid;
        low = mid;
      } else {
        high = mid;
      }
    }
  }

  // 3. Explanation font size
  let explanationOptimal = 4;
  {
    const parentWidth = containerRect.width - 3 * layer2Optimal;
    const layer2MaxWidth = parentWidth * 0.88;
    const correctAns = questionData.answers[questionData.correctIndex] ?? "";
    const normalizedAns = correctAns.replace(/\s+\?/g, "\u00A0?");
    const badgeAndGapWidth = (2 * 0.85 + 0.8) * layer2Optimal;
    const paddingWidth = 2.2 * layer2Optimal;
    const answerTextMaxWidth =
      layer2MaxWidth - (badgeAndGapWidth + paddingWidth);

    let correctAnswerCardHeight: number;
    try {
      const preparedAns = prepare(
        normalizedAns,
        `bold ${layer2Optimal}px ${fontFamily}`,
      );
      const { height: ansTextHeight } = layout(
        preparedAns,
        answerTextMaxWidth,
        layer2Optimal * 1.375,
      );
      const badgeHeight = 2 * 0.85 * layer2Optimal;
      correctAnswerCardHeight =
        Math.max(badgeHeight, ansTextHeight) +
        1.6 * layer2Optimal +
        0.1 * layer2Optimal;
    } catch {
      correctAnswerCardHeight = 50;
    }

    const remainingHeight =
      maxLayer2Height - correctAnswerCardHeight - 4.6 * layer2Optimal;
    let lowExpl = 4;
    let highExpl = layer2Optimal * 0.85;
    const normalizedExplanation = questionData.explanation.replace(
      /\s+\?/g,
      "\u00A0?",
    );
    const explanationTextMaxWidth =
      layer2MaxWidth - (1.6 * layer2Optimal + 0.1 * layer2Optimal);

    for (let k = 0; k < 11; k++) {
      const midExpl = (lowExpl + highExpl) / 2;
      const explanationHeaderFontSize = midExpl * 0.7;

      let headerHeight: number;
      try {
        const preparedHeader = prepare(
          "EXPLANATION",
          `bold ${explanationHeaderFontSize}px ${fontFamily}`,
        );
        headerHeight = layout(
          preparedHeader,
          explanationTextMaxWidth,
          explanationHeaderFontSize * 1.375,
        ).height;
      } catch {
        headerHeight = 15;
      }

      let textHeight: number;
      try {
        const preparedExpl = prepare(
          normalizedExplanation,
          `medium ${midExpl}px ${fontFamily}`,
        );
        textHeight = layout(
          preparedExpl,
          explanationTextMaxWidth,
          midExpl * 1.375,
        ).height;
      } catch {
        textHeight = 40;
      }

      const totalExplHeight =
        headerHeight +
        0.2 * layer2Optimal +
        textHeight +
        1.2 * layer2Optimal +
        0.1 * layer2Optimal +
        0.6 * layer2Optimal;

      if (
        totalExplHeight <= remainingHeight &&
        midExpl <= layer2Optimal * 0.85
      ) {
        explanationOptimal = midExpl;
        lowExpl = midExpl;
      } else {
        highExpl = midExpl;
      }
    }
  }

  return {
    layer1FontSize: layer1Optimal,
    layer2FontSize: layer2Optimal,
    explanationFontSize: explanationOptimal,
  };
}

function measureCardOffsets(
  container: HTMLElement,
  correctIndex: number,
): {
  readonly cardOffsets: ReadonlyArray<number>;
  readonly correctCardHeight: number | null;
} {
  const cards = Array.from(
    container.querySelectorAll<HTMLElement>("[data-quiz-answer-card]"),
  );
  if (cards.length === 0) {
    return { cardOffsets: [0, 0, 0, 0], correctCardHeight: null };
  }
  const baseTop = cards[0].offsetTop;
  const cardOffsets = cards.map((card) => card.offsetTop - baseTop);
  const targetCard = cards[correctIndex] ?? cards[0];
  return {
    cardOffsets,
    correctCardHeight: targetCard ? targetCard.offsetHeight : null,
  };
}

const MeasureQuizViewport = Mount.makeStream(
  "quiz/MeasureQuizViewport",
  {
    args: {
      questionData: QuizQuestionSchema,
      ratio: ViewportRatioSchema,
      phase: PhaseSchema,
      hidePanels: Schema.Boolean,
    },
  },
  (node: HTMLElement, initialArgs, changes) =>
    Stream.callback<ViewportMeasurements>(
      Effect.fnUntraced(function* (queue) {
        let currentArgs = initialArgs;
        let pretext: PretextModule | null = null;
        let pendingTimer: ReturnType<typeof setTimeout> | null = null;

        const runMeasure = () => {
          if (!pretext) return;
          const fonts = computePretextFontSizes(
            node,
            currentArgs.questionData,
            pretext,
          );
          const cards = measureCardOffsets(
            node,
            currentArgs.questionData.correctIndex,
          );
          Queue.offerUnsafe(queue, {
            ...fonts,
            ...cards,
          });
          if (pendingTimer !== null) {
            clearTimeout(pendingTimer);
          }
          pendingTimer = setTimeout(() => {
            pendingTimer = null;
            const delayedCards = measureCardOffsets(
              node,
              currentArgs.questionData.correctIndex,
            );
            Queue.offerUnsafe(queue, {
              ...fonts,
              ...delayedCards,
            });
          }, 50);
        };

        yield* Effect.acquireRelease(
          Effect.sync(() => {
            const observer =
              typeof ResizeObserver !== "undefined"
                ? new ResizeObserver(() => runMeasure())
                : null;
            observer?.observe(node);
            const onResize = () => runMeasure();
            window.addEventListener("resize", onResize);
            return { observer, onResize };
          }),
          ({ observer, onResize }) =>
            Effect.sync(() => {
              observer?.disconnect();
              window.removeEventListener("resize", onResize);
              if (pendingTimer !== null) {
                clearTimeout(pendingTimer);
                pendingTimer = null;
              }
            }),
        );

        yield* Effect.tryPromise({
          try: () => loadPretext(),
          catch: () => null,
        }).pipe(
          Effect.map((loaded) => {
            if (loaded) {
              pretext = loaded;
              runMeasure();
            }
          }),
          Effect.forkScoped,
        );

        yield* Stream.runForEach(changes, (nextArgs) =>
          Effect.sync(() => {
            currentArgs = nextArgs;
            runMeasure();
          }),
        ).pipe(Effect.forkScoped);
      }),
    ),
);

export const QuizViewportMessage = UiSchema.TaggedEnum({
  ClickedViewport: {},
  MeasuredViewport: { measurements: ViewportMeasurementsSchema },
});

export const QuizViewportEvents = UiSchema.TaggedEnum({
  Advanced: {},
});

export const QuizViewport = Html.component({
  name: "QuizViewport",
  props: Schema.Struct({
    ratio: ViewportRatioSchema,
    phase: PhaseSchema,
    questionData: QuizQuestionSchema,
    colorTheme: ColorThemeSchema,
    ambientAnimation: AmbientAnimationSchema,
    animationSpeed: Schema.Number,
    transitionTime: Schema.Number,
    hidePanels: Schema.Boolean,
    isBothMode: Schema.Boolean,
  }),
  model: ViewportMeasurementsSchema,
  message: QuizViewportMessage,
  events: QuizViewportEvents,
}).make({
  init: () => ({
    layer1FontSize: null,
    layer2FontSize: null,
    explanationFontSize: null,
    cardOffsets: [0, 0, 0, 0],
    correctCardHeight: null,
  }),
  update: {
    ClickedViewport: ($) => $.emit(QuizViewportEvents.Advanced()),
    MeasuredViewport: ($, { measurements }) => $.set(measurements),
  },
  view: (h, model) => {
    const {
      ratio,
      phase,
      questionData,
      colorTheme,
      ambientAnimation,
      animationSpeed,
      transitionTime,
      hidePanels,
      isBothMode,
    } = h.props;

    const viewportStyle: Record<string, string | undefined> = {
      transition: `all ${transitionTime}s cubic-bezier(0.4, 0, 0.2, 1)`,
      "--anim-duration": `${10 / animationSpeed}s`,
    };

    if (hidePanels) {
      viewportStyle.maxWidth = "none";
      viewportStyle.maxHeight = "none";
      if (isBothMode) {
        viewportStyle.width =
          ratio === "16:9" ? "min(60vw, 106.67vh)" : "min(33vw, 53.44vh)";
        viewportStyle.height = "auto";
      } else if (ratio === "16:9") {
        viewportStyle.width = "min(95vw, 168.89vh)";
        viewportStyle.height = "auto";
      } else if (ratio === "1:1") {
        viewportStyle.width = "min(95vw, 95vh)";
        viewportStyle.height = "auto";
      } else {
        viewportStyle.width = "min(95vw, 53.44vh)";
        viewportStyle.height = "auto";
      }
    }

    const gradId = `theme-reveal-grad-${ratio.replace(":", "-")}`;

    return h.div
      .on("click", QuizViewportMessage.ClickedViewport())
      .onMount(
        MeasureQuizViewport({
          questionData,
          ratio,
          phase,
          hidePanels,
        }).pipe(
          Mount.map((measurements) =>
            QuizViewportMessage.MeasuredViewport({ measurements }),
          ),
        ),
      )
      .class(
        `relative flex cursor-pointer flex-col justify-between overflow-hidden rounded-none border border-white/10 p-[1.5em] shadow-2xl select-none ${getPlayerThemeClasses(colorTheme)} ${getAspectClasses(ratio)}`,
      )
      .style(viewportStyle)
      .children(
        QuizAmbientBg(h, ambientAnimation, colorTheme),
        // Layer 1: Question Only (Phase 0)
        h.div
          .class("absolute inset-0 flex flex-col items-center justify-center p-[1.5em]")
          .style({
            transform: phase === 0 ? "translateY(0)" : "translateY(-150%)",
            opacity: phase === 0 ? "1" : "0",
            pointerEvents: phase === 0 ? "auto" : "none",
            transition: `all ${transitionTime}s cubic-bezier(0.4, 0, 0.2, 1)`,
            fontSize: model.layer1FontSize
              ? `${model.layer1FontSize}px`
              : undefined,
          })
          .children(
            h.div
              .class(
                "w-full max-w-[88%] rounded-3xl border-[0.1em] border-white/15 bg-black/80 p-[2em] text-center shadow-2xl backdrop-blur-xl",
              )
              .children(
                h.h2
                  .class(
                    "text-center text-[1.8em] leading-snug font-black whitespace-normal text-white drop-shadow-[0_0.1em_0.2em_rgba(0,0,0,0.85)]",
                  )
                  .children(questionData.question.replace(/\s+\?/g, "\u00A0?")),
              ),
          ),
        // Layer 2: Answers & Explanation (Phases 1 to 6)
        h.div
          .class("absolute inset-0 flex flex-col justify-center p-[1.5em]")
          .style({
            transform:
              phase !== "edit" && phase >= 1
                ? "translateY(0)"
                : "translateY(150%)",
            opacity: phase !== "edit" && phase >= 1 ? "1" : "0",
            pointerEvents: phase !== "edit" && phase >= 1 ? "auto" : "none",
            transition: `all ${transitionTime}s cubic-bezier(0.4, 0, 0.2, 1)`,
            fontSize: model.layer2FontSize
              ? `${model.layer2FontSize}px`
              : undefined,
          })
          .children(
            h.div
              .class(
                "mx-auto flex h-full w-full max-w-[88%] flex-1 flex-col justify-center overflow-visible py-[0.5em]",
              )
              .children(
                h.div
                  .class("flex flex-1 flex-col justify-center overflow-visible")
                  .children(
                    h.div
                      .class(
                        "relative -m-[0.5em] flex flex-col space-y-[0.6em] overflow-hidden p-[0.5em] transition-all",
                      )
                      .style({
                        maxHeight:
                          phase === 6
                            ? model.correctCardHeight
                              ? `${model.correctCardHeight + 1.0 * (model.layer2FontSize ?? 16)}px`
                              : "7em"
                            : "40em",
                        transition: `max-height ${transitionTime}s cubic-bezier(0.4, 0, 0.2, 1) ${phase === 6 ? `${transitionTime}s` : "0s"}`,
                      })
                      .children(
                        questionData.answers.map((ans, i) => {
                          const isHighlighted =
                            phase !== "edit" &&
                            phase >= 1 &&
                            phase <= 4 &&
                            phase - 1 === i;
                          const isCorrect = questionData.correctIndex === i;

                          let opacity = "1";
                          let pointerEvents: "auto" | "none" = "auto";
                          let transform = "translateY(0)";
                          let zIndex = "1";

                          if (phase === 6) {
                            const offsetPx = model.cardOffsets[i];
                            transform =
                              offsetPx !== undefined && offsetPx !== 0
                                ? `translateY(-${offsetPx}px)`
                                : i > 0
                                  ? `translateY(calc(-${i * 100}% - ${i * 0.6}em))`
                                  : "translateY(0)";
                            if (isCorrect) {
                              opacity = "1";
                              pointerEvents = "auto";
                              zIndex = "10";
                            } else {
                              opacity = "0";
                              pointerEvents = "none";
                              zIndex = "1";
                            }
                          }

                          const isCorrectHighlighted = phase === 6 && isCorrect;
                          const revealDelay =
                            phase === 6 ? `${transitionTime}s` : "0s";

                          return h.div
                            .key(String(i))
                            .attr("data-quiz-answer-card", String(i))
                            .style({
                              opacity,
                              maxHeight: "8em",
                              marginBottom: "0px",
                              pointerEvents,
                              transform,
                              zIndex,
                              transition: `transform ${transitionTime}s cubic-bezier(0.4, 0, 0.2, 1) ${revealDelay}, opacity ${transitionTime}s cubic-bezier(0.4, 0, 0.2, 1) ${revealDelay}`,
                            })
                            .class(
                              `relative flex h-auto w-full shrink-0 items-center gap-[0.8em] overflow-hidden rounded-[1em] border-[0.12em] py-[0.8em] pr-[1.0em] pl-[1.2em] text-left font-bold text-white ${
                                isCorrectHighlighted
                                  ? "border-transparent bg-emerald-950/95 shadow-[0_0_1.5em_rgba(16,185,129,0.25)]"
                                  : isHighlighted
                                    ? "border-white/95 bg-black/45 shadow-[0_0_1em_rgba(255,255,255,0.25)]"
                                    : phase === 5
                                      ? "border-white/25 bg-black/55"
                                      : "border-white/15 bg-black/65"
                              }`,
                            )
                            .children(
                              isCorrectHighlighted &&
                                h.svg
                                  .class(
                                    "pointer-events-none absolute inset-0 z-20 h-full w-full overflow-visible",
                                  )
                                  .children(
                                    h.defs(
                                      ThemeGradientDef(h, colorTheme, gradId),
                                    ),
                                    h.rect
                                      .attrs({
                                        x: "0.08em",
                                        y: "0.08em",
                                        width: "calc(100% - 0.16em)",
                                        height: "calc(100% - 0.16em)",
                                        fill: "none",
                                        rx: "0.92em",
                                        ry: "0.92em",
                                        stroke: `url(#${gradId})`,
                                        "stroke-linecap": "round",
                                        "stroke-linejoin": "round",
                                        pathLength: "100",
                                      })
                                      .style({
                                        strokeWidth: "0.15em",
                                        strokeDasharray: "102",
                                        strokeDashoffset: "102",
                                        animation: `draw-border ${transitionTime}s linear forwards`,
                                      }),
                                  ),
                              h.span
                                .class(
                                  `relative z-10 flex h-[2em] w-[2em] shrink-0 items-center justify-center rounded-full border text-[0.85em] font-black transition-colors duration-300 ${
                                    isCorrectHighlighted
                                      ? "scale-110 border-emerald-400 bg-emerald-500 font-black text-white"
                                      : isHighlighted
                                        ? "border-white bg-white text-black"
                                        : "border-white/20 bg-white/10 text-white"
                                  }`,
                                )
                                .children(String.fromCharCode(65 + i)),
                              h.span
                                .class(
                                  "relative z-10 text-[1em] leading-snug whitespace-normal",
                                )
                                .children(ans.replace(/\s+\?/g, "\u00A0?")),
                            );
                        }),
                      ),
                    // Explanation box
                    h.div
                      .style({
                        maxHeight: phase === 6 ? "35em" : "0px",
                        opacity: phase === 6 ? "1" : "0",
                        marginTop: phase === 6 ? "0.6em" : "0px",
                        pointerEvents: phase === 6 ? "auto" : "none",
                        transition: `max-height ${transitionTime}s cubic-bezier(0.4, 0, 0.2, 1) ${phase === 6 ? `${transitionTime}s` : "0s"}, margin-top ${transitionTime}s cubic-bezier(0.4, 0, 0.2, 1) ${phase === 6 ? `${transitionTime}s` : "0s"}, opacity ${transitionTime}s cubic-bezier(0.4, 0, 0.2, 1) ${phase === 6 ? `${transitionTime}s` : "0s"}`,
                        fontSize: model.explanationFontSize
                          ? `${model.explanationFontSize / 0.85}px`
                          : undefined,
                      })
                      .children(
                        h.div
                          .style({
                            transform:
                              phase === 6
                                ? "translateY(0)"
                                : "translateY(100vh)",
                            opacity: phase === 6 ? "1" : "0",
                            transition: `transform ${transitionTime}s cubic-bezier(0.4, 0, 0.2, 1) ${phase === 6 ? `${transitionTime}s` : "0s"}, opacity ${transitionTime}s cubic-bezier(0.4, 0, 0.2, 1) ${phase === 6 ? `${transitionTime}s` : "0s"}`,
                          })
                          .class(
                            "flex h-auto flex-col justify-center overflow-hidden rounded-[1em] border-[0.05em] border-white/10 bg-black/55 px-[0.8em] py-[0.6em] text-center text-white shadow-inner",
                          )
                          .children(
                            h.span
                              .class(
                                "mb-[0.2em] block text-[0.6em] font-bold tracking-widest text-white/40 uppercase",
                              )
                              .children("Explanation"),
                            h.p
                              .class(
                                "text-[0.85em] leading-relaxed font-medium drop-shadow-sm",
                              )
                              .children(
                                questionData.explanation.replace(
                                  /\s+\?/g,
                                  "\u00A0?",
                                ),
                              ),
                          ),
                      ),
                  ),
              ),
          ),
      );
  },
});
