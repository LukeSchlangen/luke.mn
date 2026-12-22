import type { Html } from "effect/ui/html";
import type { ColorThemeType, ViewportRatioType } from "./quiz-types.ts";

export interface ThemeColorPalette {
  readonly primary: string;
  readonly secondary: string;
  readonly accent: string;
  readonly extra: string;
  readonly glow: string;
  readonly glowRgb: string;
  readonly rgbList: ReadonlyArray<string>;
  readonly gradientStops: ReadonlyArray<string>;
}

export function getAspectClasses(ratio: ViewportRatioType): string {
  switch (ratio) {
    case "16:9":
      return "aspect-[16/9] w-full max-w-[850px] h-auto";
    case "1:1":
      return "aspect-[1/1] w-full max-w-[550px] h-auto";
    case "9:16":
    default:
      return "aspect-[9/16] w-full max-w-[420px] h-auto max-h-[82vh]";
  }
}

export function getPlayerThemeClasses(colorTheme: ColorThemeType): string {
  switch (colorTheme) {
    case "Firebase":
      return "bg-gradient-to-br from-[#DD2C00] via-[#FF6D00] to-[#FFD600] text-white";
    case "Flutter/Dart":
      return "bg-gradient-to-br from-[#02569B] via-[#0175C2] to-[#13B9FD] text-white";
    case "Go":
      return "bg-gradient-to-br from-[#00ADD8] via-[#5DC9E2] to-[#0096b7] text-white";
    case "Google Cloud":
    default:
      return "bg-[linear-gradient(135deg,#4285F4_0%,#34A853_33%,#FBBC05_66%,#EA4335_100%)] text-white";
  }
}

export function getThemeColors(colorTheme: ColorThemeType): ThemeColorPalette {
  switch (colorTheme) {
    case "Firebase":
      return {
        primary: "#DD2C00",
        secondary: "#FF6D00",
        accent: "#FFD600",
        extra: "#FF3D00",
        glow: "rgba(255, 109, 0, 0.4)",
        glowRgb: "255, 109, 0",
        rgbList: ["221, 44, 0", "255, 109, 0", "255, 214, 0", "255, 61, 0"],
        gradientStops: ["#DD2C00", "#FF6D00", "#FFD600", "#FF3D00"],
      };
    case "Flutter/Dart":
      return {
        primary: "#02569B",
        secondary: "#0175C2",
        accent: "#13B9FD",
        extra: "#005C9E",
        glow: "rgba(19, 185, 253, 0.4)",
        glowRgb: "19, 185, 253",
        rgbList: ["2, 86, 155", "1, 117, 194", "19, 185, 253", "0, 92, 158"],
        gradientStops: ["#02569B", "#0175C2", "#13B9FD", "#005C9E"],
      };
    case "Go":
      return {
        primary: "#00ADD8",
        secondary: "#5DC9E2",
        accent: "#0096b7",
        extra: "#00E5FF",
        glow: "rgba(93, 201, 226, 0.4)",
        glowRgb: "93, 201, 226",
        rgbList: ["0, 173, 216", "93, 201, 226", "0, 150, 183", "0, 229, 255"],
        gradientStops: ["#00ADD8", "#5DC9E2", "#0096b7", "#00E5FF"],
      };
    case "Google Cloud":
    default:
      return {
        primary: "#4285F4",
        secondary: "#34A853",
        accent: "#FBBC05",
        extra: "#EA4335",
        glow: "rgba(66, 133, 244, 0.4)",
        glowRgb: "66, 133, 244",
        rgbList: ["66, 133, 244", "52, 168, 83", "251, 188, 5", "234, 67, 53"],
        gradientStops: ["#4285F4", "#34A853", "#FBBC05", "#EA4335"],
      };
  }
}

export function ThemeGradientDef<M>(
  h: Html.H<M>,
  colorTheme: ColorThemeType,
  gradientId: string,
) {
  const stops: ReadonlyArray<readonly [string, string]> =
    colorTheme === "Firebase"
      ? [
          ["0%", "#DD2C00"],
          ["50%", "#FF6D00"],
          ["100%", "#FFD600"],
        ]
      : colorTheme === "Flutter/Dart"
        ? [
            ["0%", "#02569B"],
            ["50%", "#0175C2"],
            ["100%", "#13B9FD"],
          ]
        : colorTheme === "Go"
          ? [
              ["0%", "#00ADD8"],
              ["50%", "#5DC9E2"],
              ["100%", "#0096b7"],
            ]
          : [
              ["0%", "#4285F4"],
              ["33%", "#34A853"],
              ["66%", "#FBBC05"],
              ["100%", "#EA4335"],
            ];

  return h.linearGradient
    .id(gradientId)
    .attrs({ x1: "0%", y1: "0%", x2: "100%", y2: "100%" })
    .children(
      stops.map(([offset, color]) =>
        h.stop.key(offset).attrs({ offset, "stop-color": color }),
      ),
    );
}
