import { Schema } from "effect";

export const ANIMATION_OPTIONS = [
  "none",
  "shimmer",
  "aurora",
  "mesh-liquid",
  "radial-flow",
  "cosmic-glow",
  "fireflies",
  "warp-speed",
  "laser-beams",
  "color-vortex",
  "matrix-rain",
  "spinning-logos",
  "lava-lamp",
  "random-shapes",
  "psychedelic-swirl",
] as const;

export const AmbientAnimationSchema = Schema.Literals(ANIMATION_OPTIONS);
export type AmbientAnimationType = typeof AmbientAnimationSchema.Type;

export const ANIMATION_LABELS: Record<AmbientAnimationType, string> = {
  none: "None",
  shimmer: "Shimmer",
  aurora: "Aurora",
  "mesh-liquid": "Liquid",
  "radial-flow": "Radial",
  "cosmic-glow": "Cosmic",
  fireflies: "Fireflies",
  "warp-speed": "Warp",
  "laser-beams": "Laser",
  "color-vortex": "Vortex",
  "matrix-rain": "Matrix",
  "spinning-logos": "Logos 🌀",
  "lava-lamp": "Lava 🔮",
  "random-shapes": "Shapes 🔺",
  "psychedelic-swirl": "Trippy 💫",
};

export const COLOR_THEMES = [
  "Google Cloud",
  "Firebase",
  "Flutter/Dart",
  "Go",
] as const;

export const ColorThemeSchema = Schema.Literals(COLOR_THEMES);
export type ColorThemeType = typeof ColorThemeSchema.Type;

export const VIEWPORT_RATIOS = ["9:16", "16:9", "1:1"] as const;
export const ViewportRatioSchema = Schema.Literals(VIEWPORT_RATIOS);
export type ViewportRatioType = typeof ViewportRatioSchema.Type;

export const ASPECT_RATIOS = ["9:16", "16:9", "1:1", "Both"] as const;
export const AspectRatioSchema = Schema.Literals(ASPECT_RATIOS);
export type AspectRatioType = typeof AspectRatioSchema.Type;

export const PhaseSchema = Schema.Union([
  Schema.Literal("edit"),
  Schema.Literal(0),
  Schema.Literal(1),
  Schema.Literal(2),
  Schema.Literal(3),
  Schema.Literal(4),
  Schema.Literal(5),
  Schema.Literal(6),
]);
export type PhaseType = typeof PhaseSchema.Type;

export const QuizFormatSchema = Schema.Literals(["markdown", "json", "yaml"]);
export type QuizFormatType = typeof QuizFormatSchema.Type;

export const QuizQuestionSchema = Schema.Struct({
  question: Schema.String,
  answers: Schema.Array(Schema.String),
  correctIndex: Schema.Number,
  explanation: Schema.String,
});
export type QuizQuestionData = typeof QuizQuestionSchema.Type;

export const TOPIC_NAMES: Record<string, string> = {
  "agentic-harness": "Agentic Harness",
  "cloud-digital-leader": "Cloud Digital Leader",
  "associate-cloud-engineer": "Associate Cloud Engineer",
  "professional-cloud-architect": "Professional Cloud Architect",
  "professional-data-engineer": "Professional Data Engineer",
  "professional-cloud-security-engineer":
    "Professional Cloud Security Engineer",
  "ai-token-economics": "AI Token Economics (FinOps)",
  "ai-token-economics-finops": "AI Token Economics (FinOps)",
};
