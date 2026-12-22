import type { QuizSearchParams } from "../../routes.ts";
import type { Theme } from "../../types/index.ts";
import {
  findExamPresetBySlug,
  GCP_EXAMS_PRESETS,
  type ExamPreset,
  type QuizQuestion,
} from "./presets.ts";
import {
  ANIMATION_OPTIONS,
  type AmbientAnimationType,
  type AspectRatioType,
  type ColorThemeType,
  type PhaseType,
  type QuizQuestionData,
} from "./quiz-types.ts";

export function getSearchParam(
  searchParams: QuizSearchParams | undefined,
  key: keyof QuizSearchParams,
  aliasKeys: ReadonlyArray<keyof QuizSearchParams> = [],
): string | undefined {
  if (!searchParams) return undefined;
  for (const k of [key, ...aliasKeys]) {
    const val = searchParams[k];
    if (typeof val === "string") return val;
  }
  return undefined;
}

export function parseColorTheme(val?: string): ColorThemeType {
  if (!val) return "Google Cloud";
  const normalized = val.toLowerCase().trim();
  if (normalized === "firebase") return "Firebase";
  if (
    normalized === "flutter" ||
    normalized === "dart" ||
    normalized === "flutter/dart"
  )
    return "Flutter/Dart";
  if (normalized === "go" || normalized === "golang") return "Go";
  return "Google Cloud";
}

export function parseAspectRatio(val?: string): AspectRatioType {
  if (!val) return "9:16";
  const normalized = val.toLowerCase().trim();
  if (
    normalized === "16:9" ||
    normalized === "16/9" ||
    normalized === "landscape"
  )
    return "16:9";
  if (normalized === "1:1" || normalized === "1/1" || normalized === "square")
    return "1:1";
  if (normalized === "both") return "Both";
  return "9:16";
}

export function parseAmbientAnimation(val?: string): AmbientAnimationType {
  if (!val) return "none";
  const normalized = val.toLowerCase().trim();
  const matchedOption = ANIMATION_OPTIONS.find((opt) => opt === normalized);
  if (matchedOption) return matchedOption;
  if (normalized === "liquid") return "mesh-liquid";
  if (normalized === "radial") return "radial-flow";
  if (normalized === "cosmic") return "cosmic-glow";
  if (normalized === "warp") return "warp-speed";
  if (normalized === "laser") return "laser-beams";
  if (normalized === "vortex") return "color-vortex";
  if (normalized === "matrix") return "matrix-rain";
  if (normalized === "logos") return "spinning-logos";
  if (normalized === "lava") return "lava-lamp";
  if (normalized === "shapes") return "random-shapes";
  if (
    normalized === "trippy" ||
    normalized === "psych" ||
    normalized === "swirl"
  )
    return "psychedelic-swirl";
  return "none";
}

export function parsePhase(val?: string): PhaseType | undefined {
  if (!val) return undefined;
  const normalized = val.toLowerCase().trim();
  if (normalized === "edit") return "edit";
  const parsedNum = parseInt(normalized, 10);
  if (!isNaN(parsedNum) && parsedNum >= 0 && parsedNum <= 6) {
    return parsedNum as PhaseType;
  }
  return undefined;
}

export function parseHidePanels(val?: string): boolean {
  if (!val) return false;
  const normalized = val.toLowerCase().trim();
  return (
    normalized === "true" ||
    normalized === "1" ||
    normalized === "yes" ||
    normalized === "on"
  );
}

export function parseSpeed(val?: string): number {
  if (!val) return 1.0;
  const num = parseFloat(val);
  if (isNaN(num)) return 1.0;
  return Math.min(Math.max(num, 0.1), 10.0);
}

export function parseTransition(val?: string): number {
  if (!val) return 1.0;
  const num = parseFloat(val);
  if (isNaN(num)) return 1.0;
  return Math.min(Math.max(num, 0.1), 3.0);
}

export function getInitialQuestion(
  preset: ExamPreset,
  val?: string,
): QuizQuestion {
  if (val) {
    const qNum = parseInt(val.trim(), 10);
    if (!isNaN(qNum) && qNum >= 1 && qNum <= preset.questions.length) {
      return preset.questions[qNum - 1];
    }
  }
  return preset.questions[0];
}

export function resolveQuizInitialState(
  initialTopic: string | undefined,
  searchParams: QuizSearchParams | undefined,
) {
  const initialPreset =
    findExamPresetBySlug(initialTopic) ?? GCP_EXAMS_PRESETS[0];

  const qParam = getSearchParam(searchParams, "q", ["question"]);
  const questionData = getInitialQuestion(initialPreset, qParam);

  const phaseParam = getSearchParam(searchParams, "phase", ["step"]);
  const parsedPhase = parsePhase(phaseParam);
  const phase: PhaseType =
    parsedPhase !== undefined ? parsedPhase : qParam !== undefined ? 0 : "edit";

  const hidePanels = parseHidePanels(
    getSearchParam(searchParams, "fullscreen", ["hidePanels", "recording"]),
  );

  const colorTheme = parseColorTheme(
    getSearchParam(searchParams, "colorTheme", [
      "color_theme",
      "theme",
      "color",
    ]),
  );

  const aspectRatio = parseAspectRatio(
    getSearchParam(searchParams, "aspectRatio", ["aspect_ratio", "aspect"]),
  );

  const ambientAnimation = parseAmbientAnimation(
    getSearchParam(searchParams, "ambientAnimation", [
      "ambient_animation",
      "anim",
      "animation",
    ]),
  );

  const animationSpeed = parseSpeed(
    getSearchParam(searchParams, "animationSpeed", [
      "animation_speed",
      "speed",
    ]),
  );

  const transitionTime = parseTransition(
    getSearchParam(searchParams, "transitionTime", [
      "transition_time",
      "transition",
    ]),
  );

  return {
    questionData,
    phase,
    hidePanels,
    colorTheme,
    aspectRatio,
    ambientAnimation,
    animationSpeed,
    transitionTime,
  };
}

export function buildQuizQueryString(state: {
  readonly questionData: QuizQuestionData;
  readonly phase: PhaseType;
  readonly hidePanels: boolean;
  readonly colorTheme: ColorThemeType;
  readonly aspectRatio: AspectRatioType;
  readonly ambientAnimation: AmbientAnimationType;
  readonly animationSpeed: number;
  readonly transitionTime: number;
}): string {
  const params = new URLSearchParams();

  const parentExam = GCP_EXAMS_PRESETS.find((exam) =>
    exam.questions.some((item) => item.question === state.questionData.question),
  );
  if (parentExam) {
    const qIndex = parentExam.questions.findIndex(
      (q) => q.question === state.questionData.question,
    );
    if (qIndex >= 0) {
      params.set("q", String(qIndex + 1));
    }
  }

  if (state.phase !== "edit") {
    params.set("phase", String(state.phase));
  }
  if (state.hidePanels) {
    params.set("fullscreen", "true");
  }
  if (state.colorTheme !== "Google Cloud") {
    params.set("theme", state.colorTheme);
  }
  if (state.aspectRatio !== "9:16") {
    params.set("aspect", state.aspectRatio);
  }
  if (state.ambientAnimation !== "none") {
    params.set("anim", state.ambientAnimation);
  }
  if (state.animationSpeed !== 1.0) {
    params.set("speed", String(state.animationSpeed));
  }
  if (state.transitionTime !== 1.0) {
    params.set("transition", String(state.transitionTime));
  }

  const str = params.toString();
  return str ? `?${str}` : "";
}

export function buildQuizTopicUrl(
  topicSlug: string,
  theme: Theme,
  queryString: string,
): string {
  let path = `/quiz/${topicSlug}`;
  const themeParts: Array<string> = [];
  if (theme.vibe !== "standard") themeParts.push(theme.vibe);
  if (theme.color !== "light") themeParts.push(theme.color);
  if (theme.tense !== "first-person") themeParts.push(theme.tense);
  if (theme.verbosity !== "medium") themeParts.push(theme.verbosity);
  if (themeParts.length > 0) {
    path += `/${themeParts.join("/")}`;
  }
  return `${path}${queryString}`;
}
