import type { Html } from "effect/ui/html";
import {
  ANIMATION_LABELS,
  ANIMATION_OPTIONS,
  ASPECT_RATIOS,
  COLOR_THEMES,
  type AmbientAnimationType,
  type AspectRatioType,
  type ColorThemeType,
  type PhaseType,
} from "../../data/quiz/quiz-types.ts";
import type { Theme } from "../../types/index.ts";

export interface QuizControlsCallbacks<M> {
  readonly onRetreatPhase: M;
  readonly onAdvancePhase: M;
  readonly onSetPhase: (phase: PhaseType) => M;
  readonly onSetTransitionTime: (value: number) => M;
  readonly onSetAmbientAnimation: (animation: AmbientAnimationType) => M;
  readonly onSetAnimationSpeed: (value: number) => M;
  readonly onSetAspectRatio: (ratio: AspectRatioType) => M;
  readonly onSetColorTheme: (colorTheme: ColorThemeType) => M;
  readonly onHidePanels: M;
}

export function QuizControlsPanel<M>(
  h: Html.H<M>,
  options: {
    readonly theme: Theme;
    readonly textBackgroundColorClass: string;
    readonly phase: Exclude<PhaseType, "edit">;
    readonly transitionTime: number;
    readonly ambientAnimation: AmbientAnimationType;
    readonly animationSpeed: number;
    readonly aspectRatio: AspectRatioType;
    readonly colorTheme: ColorThemeType;
    readonly callbacks: QuizControlsCallbacks<M>;
  },
) {
  const {
    theme,
    textBackgroundColorClass,
    phase,
    transitionTime,
    ambientAnimation,
    animationSpeed,
    aspectRatio,
    colorTheme,
    callbacks,
  } = options;

  const isDark = theme.color === "dark";
  const subtleBtn = isDark
    ? "bg-white/5 hover:bg-white/15 border-white/10 text-white"
    : "bg-black/5 hover:bg-black/10 border-black/10 text-gray-900";
  const inactiveChip = isDark
    ? "bg-white/5 hover:bg-white/10 border-white/10 text-gray-400 hover:text-white"
    : "bg-black/5 hover:bg-black/10 border-black/10 text-gray-600 hover:text-gray-900";

  return h.div
    .class(
      `flex w-full flex-col justify-between space-y-6 self-start rounded-2xl border border-gray-200/10 p-6 shadow-xl lg:w-[320px] ${textBackgroundColorClass}`,
    )
    .children(
      h.div.children(
        h.h3.class("mb-1 text-base font-extrabold").children("Presenter Panel"),
        h.p
          .class("text-xs text-gray-400")
          .children("Customization & control options. Out of camera frame."),
      ),
      // Step navigation
      h.div.class("space-y-2").children(
        h.label
          .class("block text-xs font-bold tracking-wider uppercase opacity-60")
          .children(`Step Navigation (${phase + 1}/7)`),
        h.div.class("grid grid-cols-2 gap-2").children(
          h.button
            .attr("type", "button")
            .on("click", callbacks.onRetreatPhase)
            .class(
              `rounded-lg border px-3 py-2 text-center text-xs font-bold transition ${subtleBtn}`,
            )
            .children("◀ Previous"),
          h.button
            .attr("type", "button")
            .on("click", callbacks.onAdvancePhase)
            .class(
              `rounded-lg border px-3 py-2 text-center text-xs font-bold transition ${subtleBtn}`,
            )
            .children("Next ▶"),
        ),
        h.div.class("mt-1 grid grid-cols-7 gap-1").children(
          ([0, 1, 2, 3, 4, 5, 6] as const).map((num) =>
            h.button
              .key(String(num))
              .attr("type", "button")
              .on("click", callbacks.onSetPhase(num))
              .class(
                `rounded py-1 text-xs font-black transition ${
                  phase === num
                    ? "bg-amber-500 text-white"
                    : `border ${inactiveChip}`
                }`,
              )
              .children(String(num + 1)),
          ),
        ),
      ),
      // Transition duration
      h.div.class("space-y-2").children(
        h.div
          .class(
            "flex items-center justify-between text-xs font-bold tracking-wider uppercase opacity-60",
          )
          .children(
            h.span("Transition Duration"),
            h.span
              .class("text-amber-500")
              .children(`${transitionTime.toFixed(1)}s`),
          ),
        h.input
          .attrs({ type: "range", min: "0.1", max: "3.0", step: "0.1" })
          .value(String(transitionTime))
          .on("input", ({ value }) =>
            callbacks.onSetTransitionTime(parseFloat(value)),
          )
          .class("w-full bg-white/10 accent-amber-500"),
      ),
      // Background animation
      h.div.class("space-y-2").children(
        h.label
          .class("block text-xs font-bold tracking-wider uppercase opacity-60")
          .children("Background Animation"),
        h.div.class("grid grid-cols-3 gap-1.5").children(
          ANIMATION_OPTIONS.map((anim) =>
            h.button
              .key(anim)
              .attr("type", "button")
              .on("click", callbacks.onSetAmbientAnimation(anim))
              .class(
                `rounded-lg border px-1 py-1 text-center text-[10px] font-bold transition ${
                  ambientAnimation === anim
                    ? "border-amber-600 bg-amber-500 text-white"
                    : inactiveChip
                }`,
              )
              .children(ANIMATION_LABELS[anim]),
          ),
        ),
      ),
      // Animation speed
      ambientAnimation !== "none" &&
        h.div.class("space-y-2 pt-1 transition-all duration-300").children(
          h.div
            .class(
              "flex items-center justify-between text-xs font-bold tracking-wider uppercase opacity-60",
            )
            .children(
              h.span("Animation Speed"),
              h.span
                .class("text-amber-500")
                .children(`${animationSpeed.toFixed(1)}x`),
            ),
          h.input
            .attrs({ type: "range", min: "0.1", max: "10.0", step: "0.1" })
            .value(String(animationSpeed))
            .on("input", ({ value }) =>
              callbacks.onSetAnimationSpeed(parseFloat(value)),
            )
            .class("w-full bg-white/10 accent-amber-500"),
        ),
      // Aspect ratio
      h.div.class("space-y-2").children(
        h.label
          .class("block text-xs font-bold tracking-wider uppercase opacity-60")
          .children("Aspect Ratio"),
        h.div.class("grid grid-cols-4 gap-1").children(
          ASPECT_RATIOS.map((ratio) =>
            h.button
              .key(ratio)
              .attr("type", "button")
              .on("click", callbacks.onSetAspectRatio(ratio))
              .class(
                `rounded-lg border px-1 py-1.5 text-center text-[10px] font-bold transition ${
                  aspectRatio === ratio
                    ? "border-amber-600 bg-amber-500 text-white"
                    : inactiveChip
                }`,
              )
              .children(ratio),
          ),
        ),
      ),
      // Color theme
      h.div.class("space-y-2").children(
        h.label
          .class("block text-xs font-bold tracking-wider uppercase opacity-60")
          .children("Color Theme"),
        h.div.class("grid grid-cols-2 gap-2").children(
          COLOR_THEMES.map((style) =>
            h.button
              .key(style)
              .attr("type", "button")
              .on("click", callbacks.onSetColorTheme(style))
              .class(
                `flex flex-col justify-between rounded-lg border px-2.5 py-2 text-left text-xs font-bold transition ${
                  colorTheme === style
                    ? "border-amber-600 bg-amber-500 text-white"
                    : inactiveChip
                }`,
              )
              .children(h.span(style)),
          ),
        ),
      ),
      // Exit controls
      h.div.class("space-y-2 border-t border-gray-200/10 pt-4").children(
        h.button
          .attr("type", "button")
          .on("click", callbacks.onHidePanels)
          .class(
            "w-full rounded-xl bg-indigo-600 px-4 py-2.5 text-center text-sm font-bold text-white shadow transition hover:bg-indigo-700",
          )
          .children("📷 Hide Panels (Recording Mode)"),
        h.button
          .attr("type", "button")
          .on("click", callbacks.onSetPhase("edit"))
          .class(
            "w-full rounded-xl bg-orange-600 px-4 py-2.5 text-center text-sm font-bold text-white shadow transition hover:bg-orange-700",
          )
          .children("✏️ Edit Question / Form"),
        h.button
          .attr("type", "button")
          .on("click", callbacks.onSetPhase(0))
          .class(
            `w-full rounded-xl border px-4 py-2 text-center text-xs font-semibold transition ${subtleBtn}`,
          )
          .children("🔄 Reset presentation"),
      ),
    );
}
