import type { Html } from "effect/ui/html";
import { GCP_EXAMS_PRESETS, getTopicSlug } from "../../data/quiz/presets.ts";
import type {
  QuizFormatType,
  QuizQuestionData,
} from "../../data/quiz/quiz-types.ts";
import type { Theme } from "../../types/index.ts";

export interface QuizPresetsCallbacks<M> {
  readonly onCopyTopicLink: (topicSlug: string) => M;
  readonly onLoadPreset: (question: QuizQuestionData) => M;
}

export function QuizPresetsSidebar<M>(
  h: Html.H<M>,
  options: {
    readonly theme: Theme;
    readonly textBackgroundColorClass: string;
    readonly questionData: QuizQuestionData;
    readonly copiedTopicSlug: string | null;
    readonly callbacks: QuizPresetsCallbacks<M>;
  },
) {
  const {
    theme,
    textBackgroundColorClass,
    questionData,
    copiedTopicSlug,
    callbacks,
  } = options;

  const totalQuestions = GCP_EXAMS_PRESETS.reduce(
    (acc, e) => acc + e.questions.length,
    0,
  );

  return h.div
    .class(
      `max-h-[85vh] overflow-y-auto rounded-2xl border border-gray-200/10 p-4 shadow-xl xl:col-span-3 ${textBackgroundColorClass}`,
    )
    .children(
      h.h2
        .class(
          "mb-4 flex items-center justify-between border-b border-gray-200/10 pb-2 text-lg font-extrabold",
        )
        .children(
          h.span("Quiz Collections"),
          h.span
            .class("text-xs font-normal opacity-60")
            .children(`${totalQuestions} Questions`),
        ),
      h.div.class("space-y-6").children(
        GCP_EXAMS_PRESETS.map((exam, examIdx) => {
          const topicSlug = getTopicSlug(exam.examName);
          const isTopicCopied = copiedTopicSlug === topicSlug;
          return h.div
            .key(String(examIdx))
            .class("space-y-2")
            .children(
              h.div.class("flex items-center justify-between gap-2").children(
                h.h3
                  .class(
                    "min-w-0 text-sm font-black tracking-wide text-amber-500 uppercase",
                  )
                  .children(exam.examName),
                h.button
                  .attrs({
                    type: "button",
                    title: `Copy direct link to ${exam.examName}`,
                  })
                  .on("click", callbacks.onCopyTopicLink(topicSlug))
                  .class(
                    "flex shrink-0 cursor-pointer items-center gap-1 rounded border border-amber-500/20 px-1.5 py-0.5 text-[10px] whitespace-nowrap text-amber-500 opacity-60 transition-all hover:border-amber-500 hover:opacity-100",
                  )
                  .children(isTopicCopied ? "✓ Copied" : "🔗 Copy Link"),
              ),
              h.ul
                .class("ml-2 space-y-1.5 border-l border-gray-200/10 pl-2")
                .children(
                  exam.questions.map((q, qIdx) => {
                    const isSelected = questionData.question === q.question;
                    return h.li.key(String(qIdx)).children(
                      h.button
                        .attr("type", "button")
                        .on("click", callbacks.onLoadPreset(q))
                        .class(
                          `w-full cursor-pointer rounded-lg px-2 py-1 text-left text-xs transition-all duration-150 ${
                            isSelected
                              ? theme.color === "dark"
                                ? "border-l-2 border-amber-500 bg-amber-500/20 pl-1.5 font-bold text-amber-400"
                                : "border-l-2 border-amber-500 bg-amber-500/15 pl-1.5 font-bold text-amber-700"
                              : theme.color === "dark"
                                ? "text-gray-400 hover:bg-white/5 hover:text-white"
                                : "text-gray-600 hover:bg-black/5 hover:text-gray-900"
                          }`,
                        )
                        .children(
                          h.span
                            .class("mr-1 opacity-50")
                            .children(`Q${qIdx + 1}:`),
                          h.span
                            .class("line-clamp-2 inline align-middle")
                            .children(q.question),
                        ),
                    );
                  }),
                ),
            );
        }),
      ),
    );
}

export interface QuizEditorCallbacks<M> {
  readonly onChangeQuestion: (value: string) => M;
  readonly onSelectCorrectIndex: (index: number) => M;
  readonly onChangeAnswer: (index: number, value: string) => M;
  readonly onChangeExplanation: (value: string) => M;
  readonly onLaunchPlayer: M;
  readonly onChangeFormat: (format: QuizFormatType) => M;
  readonly onChangeRawText: (value: string) => M;
  readonly onCopyRawText: M;
}

export function QuizEditorPanel<M>(
  h: Html.H<M>,
  options: {
    readonly theme: Theme;
    readonly textBackgroundColorClass: string;
    readonly questionData: QuizQuestionData;
    readonly rawText: string;
    readonly format: QuizFormatType;
    readonly errors: ReadonlyArray<string>;
    readonly copied: boolean;
    readonly callbacks: QuizEditorCallbacks<M>;
  },
) {
  const {
    theme,
    textBackgroundColorClass,
    questionData,
    rawText,
    format,
    errors,
    copied,
    callbacks,
  } = options;

  const inputThemeClass =
    theme.color === "dark"
      ? "bg-gray-950 text-white border-gray-800 focus:ring-amber-500 placeholder-gray-500"
      : "bg-white text-black border-gray-200 focus:ring-orange-500 placeholder-gray-400";

  return h.div.class("grid grid-cols-1 gap-6 lg:grid-cols-12").children(
    // Form Editor
    h.div
      .class(
        `space-y-6 rounded-2xl border border-gray-200/10 p-6 shadow-xl lg:col-span-7 ${textBackgroundColorClass}`,
      )
      .children(
        h.div
          .class("flex items-center justify-between border-b border-gray-200/10 pb-3")
          .children(h.h2.class("text-xl font-bold").children("Interactive Form")),
        h.div.class("space-y-4").children(
          h.div.children(
            h.label
              .attr("for", "quiz-question")
              .class("mb-1 block text-sm font-semibold")
              .children("Question Text"),
            h.textarea
              .id("quiz-question")
              .attrs({
                rows: "3",
                placeholder: "Enter the question text...",
              })
              .value(questionData.question)
              .on("input", ({ value }) => callbacks.onChangeQuestion(value))
              .class(
                `w-full resize-none rounded-lg border px-4 py-2 focus:ring-2 focus:outline-none ${inputThemeClass}`,
              ),
          ),
          h.div.class("space-y-2").children(
            h.label
              .class("block text-sm font-semibold")
              .children("Answers (Check the correct one)"),
            ...questionData.answers.map((ans, i) =>
              h.div.key(String(i)).class("flex items-center gap-3").children(
                h.input
                  .id(`correct-ans-${i}`)
                  .attrs({
                    type: "radio",
                    name: "correctAnswerSelection",
                  })
                  .checked(questionData.correctIndex === i)
                  .on("change", callbacks.onSelectCorrectIndex(i))
                  .class("h-5 w-5 cursor-pointer accent-orange-500"),
                h.input
                  .attrs({
                    type: "text",
                    placeholder: `Option ${String.fromCharCode(65 + i)}`,
                  })
                  .value(ans)
                  .on("input", ({ value }) => callbacks.onChangeAnswer(i, value))
                  .class(
                    `flex-1 rounded-lg border px-4 py-2 focus:ring-2 focus:outline-none ${inputThemeClass}`,
                  ),
              ),
            ),
          ),
          h.div.children(
            h.label
              .attr("for", "quiz-explanation")
              .class("mb-1 block text-sm font-semibold")
              .children("Explanation"),
            h.textarea
              .id("quiz-explanation")
              .attrs({
                rows: "3",
                placeholder: "Explain why the answer is correct...",
              })
              .value(questionData.explanation)
              .on("input", ({ value }) => callbacks.onChangeExplanation(value))
              .class(
                `w-full resize-none rounded-lg border px-4 py-2 focus:ring-2 focus:outline-none ${inputThemeClass}`,
              ),
          ),
        ),
        errors.length > 0 &&
          h.div
            .class(
              "space-y-1 rounded-xl border border-red-500/20 bg-red-500/10 p-4 text-sm font-medium text-red-500",
            )
            .children(
              h.p.class("font-bold").children("⚠️ Correct the following issues:"),
              h.ul
                .class("list-inside list-disc space-y-0.5 pl-1 opacity-90")
                .children(
                  errors.map((err, i) => h.li.key(String(i)).children(err)),
                ),
            ),
        h.button
          .attr("type", "button")
          .disabled(errors.length > 0)
          .on("click", callbacks.onLaunchPlayer)
          .class(
            `flex w-full items-center justify-center gap-2 rounded-xl px-6 py-3.5 text-base font-extrabold text-white shadow-lg transition ${
              errors.length > 0
                ? "cursor-not-allowed bg-gray-400 text-gray-500 opacity-50 dark:bg-gray-800 dark:text-gray-400"
                : "cursor-pointer bg-gradient-to-r from-orange-500 to-amber-600 hover:scale-[1.01] hover:from-orange-600 hover:to-amber-700 active:scale-[0.99]"
            }`,
          )
          .children("🎬 Launch Quiz Player Screen"),
      ),
    // Raw Copy/Paste Box
    h.div
      .class(
        `space-y-4 rounded-2xl border border-gray-200/10 p-6 shadow-xl lg:col-span-5 ${textBackgroundColorClass}`,
      )
      .children(
        h.div.class("flex items-center justify-between").children(
          h.h2.class("text-xl font-bold").children("Raw Copy / Paste"),
          h.select
            .value(format)
            .on("change", ({ value }) =>
              callbacks.onChangeFormat(value as QuizFormatType),
            )
            .class(
              `rounded-lg border px-3 py-1 text-xs font-bold focus:outline-none ${inputThemeClass}`,
            )
            .children(
              h.option.attr("value", "markdown").children("Markdown"),
              h.option.attr("value", "json").children("JSON"),
              h.option.attr("value", "yaml").children("YAML"),
            ),
        ),
        h.div.class("relative").children(
          h.textarea
            .id("quiz-raw-text")
            .attrs({
              rows: "14",
              placeholder:
                "Paste or type formatted Markdown, JSON, or YAML here to parse directly...",
            })
            .value(rawText)
            .on("input", ({ value }) => callbacks.onChangeRawText(value))
            .class(
              `w-full resize-y rounded-xl border p-4 font-mono text-xs leading-relaxed focus:ring-2 focus:outline-none ${inputThemeClass}`,
            ),
          h.button
            .attrs({ type: "button", title: "Copy to Clipboard" })
            .on("click", callbacks.onCopyRawText)
            .class(
              `absolute top-3 right-3 flex cursor-pointer items-center gap-1 rounded-lg p-1.5 text-xs font-bold shadow transition ${
                theme.color === "dark"
                  ? "border border-white/20 bg-white/10 text-white hover:bg-white/20"
                  : "border border-black/20 bg-black/10 text-gray-800 hover:bg-black/20"
              }`,
            )
            .children(copied ? "✅ Copied!" : "📋 Copy"),
        ),
        h.div.class("space-y-1 text-xs opacity-60").children(
          h.p.children(
            "💡 ",
            h.b("Quick Tip:"),
            " You can paste raw questions in JSON, YAML, or Markdown. The site detects the format, parses the content, and updates the form in real-time!",
          ),
        ),
      ),
  );
}
