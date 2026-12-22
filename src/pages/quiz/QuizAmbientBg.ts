import type { Html } from "effect/ui/html";
import { getThemeColors } from "../../data/quiz/quiz-themes.ts";
import type {
  AmbientAnimationType,
  ColorThemeType,
} from "../../data/quiz/quiz-types.ts";

function ThemeLogoSvg<M>(
  h: Html.H<M>,
  colorTheme: ColorThemeType,
  color: string,
) {
  if (colorTheme === "Firebase") {
    return h.svg
      .class("h-full w-full")
      .attrs({ viewBox: "0 0 32 32", fill: "none" })
      .children(
        h.path.attrs({
          d: "M5.6 23.4l8.3-15.3c.4-.7 1.4-.7 1.8 0l2.3 4.3 2.1-4c.4-.7 1.4-.7 1.8 0l5.5 15c.4.9-.3 1.9-1.2 1.8l-15.2-1.2-4.5-1c-.8-.1-1.3-.8-.9-1.6z",
          fill: color,
        }),
        h.path.attrs({
          d: "M14.6 3.7c-.4-.7-1.4-.7-1.8 0L3.3 21.2c-.4.8.1 1.7.9 1.6l10.4-1c.4 0 .7-.3.7-.7V3.7z",
          fill: "#FFF",
          opacity: "0.15",
        }),
      );
  }
  if (colorTheme === "Flutter/Dart") {
    return h.svg
      .class("h-full w-full")
      .attrs({ viewBox: "0 0 32 32", fill: "none" })
      .children(
        h.path.attrs({
          d: "M16 2l-14 14 6 6 20-20H16z",
          fill: color,
        }),
        h.path.attrs({
          d: "M16 30L32 14h-8L8 30h8z",
          fill: color,
          opacity: "0.8",
        }),
      );
  }
  if (colorTheme === "Go") {
    return h.svg
      .class("h-full w-full")
      .attrs({ viewBox: "0 0 32 32", fill: "none" })
      .children(
        h.ellipse.attrs({ cx: "16", cy: "16", rx: "12", ry: "7", fill: color }),
        h.circle.attrs({ cx: "12", cy: "14", r: "2.5", fill: "#FFF" }),
        h.circle.attrs({ cx: "12", cy: "14", r: "1", fill: "#000" }),
        h.circle.attrs({ cx: "20", cy: "14", r: "2.5", fill: "#FFF" }),
        h.circle.attrs({ cx: "20", cy: "14", r: "1", fill: "#000" }),
      );
  }
  return h.svg
    .class("h-full w-full")
    .attrs({ viewBox: "0 0 32 32", fill: "none" })
    .children(
      h.path.attrs({
        d: "M16 4C9.37 4 4 9.37 4 16s5.37 12 12 12c5.96 0 10.44-4.22 11.66-9.6H16v-4.8h16.4C32.6 14.3 32.8 15.1 32.8 16c0 9.28-6.32 16-16.8 16C7.08 32 0 24.92 0 16S7.08 0 16 0c4.88 0 8.96 1.8 12.08 4.72L24.64 8.16C22.44 6.08 19.56 4.8 16 4z",
        fill: color,
      }),
    );
}

function RandomShapeSvg<M>(h: Html.H<M>, shapeIdx: number, color: string) {
  const attrs = {
    viewBox: "0 0 100 100",
    fill: "none",
    stroke: color,
    "stroke-width": "6",
  };
  switch (shapeIdx % 6) {
    case 0:
      return h.svg
        .class("h-full w-full")
        .attrs(attrs)
        .children(h.polygon.attr("points", "50,15 90,85 10,85"));
    case 1:
      return h.svg
        .class("h-full w-full")
        .attrs(attrs)
        .children(h.circle.attrs({ cx: "50", cy: "50", r: "38" }));
    case 2:
      return h.svg
        .class("h-full w-full")
        .attrs(attrs)
        .children(
          h.rect.attrs({ x: "15", y: "15", width: "70", height: "70" }),
        );
    case 3:
      return h.svg
        .class("h-full w-full")
        .attrs(attrs)
        .children(
          h.polygon.attr("points", "50,10 90,30 90,70 50,90 10,70 10,30"),
        );
    case 4:
      return h.svg
        .class("h-full w-full")
        .attrs(attrs)
        .children(
          h.polygon.attr(
            "points",
            "50,10 63,38 93,38 70,57 78,87 50,70 22,87 30,57 7,38 37,38",
          ),
        );
    default:
      return h.svg
        .class("h-full w-full")
        .attrs(attrs)
        .children(h.path.attr("d", "M50,10 L50,90 M10,50 L90,50"));
  }
}

export function QuizAmbientBg<M>(
  h: Html.H<M>,
  ambientAnimation: AmbientAnimationType,
  colorTheme: ColorThemeType,
) {
  if (ambientAnimation === "none") return false;
  const themeColors = getThemeColors(colorTheme);

  switch (ambientAnimation) {
    case "shimmer":
      return h.div
        .class("pointer-events-none absolute inset-0 z-0 overflow-hidden")
        .style({
          background: `linear-gradient(-45deg, ${themeColors.primary}, ${themeColors.secondary}, ${themeColors.accent}, ${themeColors.extra})`,
          backgroundSize: "400% 400%",
          animation:
            "shimmer-move calc(var(--anim-duration) * 1.5) ease-in-out infinite",
        });

    case "aurora":
      return h.div
        .class(
          "pointer-events-none absolute inset-0 z-0 overflow-hidden bg-transparent",
        )
        .children(
          h.div
            .class(
              "absolute inset-[-20%] opacity-80 mix-blend-screen blur-[50px] filter",
            )
            .children(
              h.div
                .class("absolute top-[10%] left-[-20%] h-[80%] w-[140%] rounded-[100%]")
                .style({
                  background: `radial-gradient(ellipse at center, rgba(${themeColors.rgbList[0]}, 0.8) 0%, transparent 70%)`,
                  animation:
                    "aurora-wave-1 calc(var(--anim-duration) * 1.6) ease-in-out infinite",
                }),
              h.div
                .class(
                  "absolute top-[25%] left-[50%] ml-[-65%] h-[75%] w-[130%] rounded-[100%]",
                )
                .style({
                  background: `radial-gradient(ellipse at center, rgba(${themeColors.rgbList[1]}, 0.75) 0%, transparent 70%)`,
                  animation:
                    "aurora-wave-2 calc(var(--anim-duration) * 2.0) ease-in-out infinite",
                }),
              h.div
                .class(
                  "absolute right-[-25%] bottom-[10%] h-[80%] w-[150%] rounded-[100%]",
                )
                .style({
                  background: `radial-gradient(ellipse at center, rgba(${themeColors.rgbList[2] ?? themeColors.rgbList[0]}, 0.7) 0%, transparent 65%)`,
                  animation:
                    "aurora-wave-3 calc(var(--anim-duration) * 1.8) ease-in-out infinite",
                }),
            ),
        );

    case "mesh-liquid":
      return h.div
        .class(
          "pointer-events-none absolute inset-0 z-0 overflow-hidden bg-transparent",
        )
        .children(
          h.div.class("absolute inset-[-30%] opacity-85 blur-[65px] filter").children(
            h.div.class("absolute rounded-full").style({
              width: "60%",
              height: "50%",
              top: "15%",
              left: "10%",
              background: `radial-gradient(circle, rgba(${themeColors.rgbList[0]}, 0.85) 0%, transparent 75%)`,
              animation:
                "blob-bounce-1 calc(var(--anim-duration) * 1.4) ease-in-out infinite",
            }),
            h.div.class("absolute rounded-full").style({
              width: "55%",
              height: "55%",
              bottom: "15%",
              right: "10%",
              background: `radial-gradient(circle, rgba(${themeColors.rgbList[1]}, 0.8) 0%, transparent 75%)`,
              animation:
                "blob-bounce-2 calc(var(--anim-duration) * 1.8) ease-in-out infinite",
            }),
            h.div.class("absolute rounded-full").style({
              width: "50%",
              height: "45%",
              top: "40%",
              left: "35%",
              background: `radial-gradient(circle, rgba(${themeColors.rgbList[2] ?? themeColors.rgbList[0]}, 0.75) 0%, transparent 70%)`,
              animation:
                "blob-bounce-3 calc(var(--anim-duration) * 2.2) ease-in-out infinite",
            }),
          ),
        );

    case "radial-flow":
      return h.div
        .class(
          "pointer-events-none absolute inset-0 z-0 overflow-hidden bg-transparent",
        )
        .children(
          h.div.class("absolute inset-[-10%] opacity-85 blur-[45px] filter").children(
            h.div
              .class("absolute top-[-10%] left-[-10%] h-full w-full rounded-full")
              .style({
                background: `radial-gradient(circle, rgba(${themeColors.rgbList[0]}, 0.75) 0%, rgba(${themeColors.rgbList[1]}, 0.3) 50%, transparent 75%)`,
                animation:
                  "radial-pulse-1 calc(var(--anim-duration) * 1.5) ease-in-out infinite",
              }),
            h.div
              .class(
                "absolute right-[-15%] bottom-[-15%] h-full w-full rounded-full",
              )
              .style({
                background: `radial-gradient(circle, rgba(${themeColors.rgbList[2] ?? themeColors.rgbList[0]}, 0.7) 0%, rgba(${themeColors.rgbList[3] ?? themeColors.rgbList[1]}, 0.25) 50%, transparent 75%)`,
                animation:
                  "radial-pulse-2 calc(var(--anim-duration) * 2.0) ease-in-out infinite",
              }),
          ),
        );

    case "cosmic-glow":
      return h.div
        .class(
          "pointer-events-none absolute inset-0 z-0 overflow-hidden bg-transparent",
        )
        .children(
          h.div
            .class(
              "absolute top-[-40%] left-[-40%] h-[180%] w-[180%] opacity-65 blur-[70px] filter",
            )
            .style({
              background: `radial-gradient(circle at center, rgba(${themeColors.rgbList[0]}, 0.7) 0%, rgba(${themeColors.rgbList[1]}, 0.4) 35%, rgba(${themeColors.rgbList[2] ?? themeColors.rgbList[0]}, 0.2) 65%, transparent 80%)`,
              animation:
                "cosmic-spin calc(var(--anim-duration) * 3.0) linear infinite",
            }),
          ...Array.from({ length: 8 }).map((_, i) => {
            const size = 1.5 + (i % 3) * 0.75;
            const delay = i * 0.45;
            const top = (15 + i * 11) % 90;
            const left = (10 + i * 17) % 90;
            const starColor =
              themeColors.gradientStops[i % themeColors.gradientStops.length];
            return h.div
              .key(String(i))
              .class("absolute rounded-full")
              .style({
                top: `${top}%`,
                left: `${left}%`,
                width: `${size}px`,
                height: `${size}px`,
                background: "#ffffff",
                boxShadow: `0 0 ${size * 3}px ${starColor}, 0 0 ${size * 6}px ${starColor}`,
                animation:
                  "star-twinkle calc(var(--anim-duration) * 0.35) ease-in-out infinite",
                animationDelay: `${delay}s`,
              });
          }),
        );

    case "fireflies":
      return h.div
        .class(
          "pointer-events-none absolute inset-0 z-0 overflow-hidden bg-transparent",
        )
        .children(
          Array.from({ length: 18 }).map((_, i) => {
            const size = 3 + (i % 4) * 2;
            const startX = (i * 7) % 95;
            const driftX = -60 + ((i * 19) % 120);
            const delay = (i * 0.43) % 4;
            const duration = 2.5 + (i % 3) * 1.2;
            const color =
              themeColors.gradientStops[i % themeColors.gradientStops.length];
            return h.div
              .key(String(i))
              .class("absolute rounded-full")
              .style({
                left: `${startX}%`,
                width: `${size}px`,
                height: `${size}px`,
                background: color,
                boxShadow: `0 0 ${size * 2}px ${color}, 0 0 ${size * 4}px ${color}`,
                "--start-x": `${startX}px`,
                "--drift-x": `${driftX}px`,
                animation: `firefly-drift calc(var(--anim-duration) * ${duration / 3}) ease-in-out infinite`,
                animationDelay: `${delay}s`,
              });
          }),
        );

    case "warp-speed":
      return h.div
        .class(
          "pointer-events-none absolute inset-0 z-0 overflow-hidden bg-transparent",
        )
        .children(
          Array.from({ length: 24 }).map((_, i) => {
            const angle = (i * 15) % 360;
            const width = 1.5 + (i % 3) * 0.8;
            const height = 40 + (i % 4) * 25;
            const delay = (i * 0.23) % 2.5;
            const duration = 1.2 + (i % 3) * 0.6;
            const color =
              themeColors.gradientStops[i % themeColors.gradientStops.length];
            return h.div
              .key(String(i))
              .class("absolute top-1/2 left-1/2 origin-[0%_0%]")
              .style({
                width: `${width}px`,
                height: `${height}px`,
                background: `linear-gradient(to top, ${color}, transparent)`,
                boxShadow: `0 0 ${width * 3}px ${color}`,
                "--angle": `${angle}deg`,
                animation: `warp-travel calc(var(--anim-duration) * ${duration / 3}) cubic-bezier(0.1, 0.8, 0.1, 1) infinite`,
                animationDelay: `${delay}s`,
              });
          }),
        );

    case "laser-beams":
      return h.div
        .class(
          "pointer-events-none absolute inset-0 z-0 overflow-hidden bg-transparent",
        )
        .children(
          Array.from({ length: 6 }).map((_, i) => {
            const isType1 = i % 2 === 0;
            const delay = i * 1.1;
            const duration = 2.8 + (i % 3) * 0.9;
            const color =
              themeColors.gradientStops[i % themeColors.gradientStops.length];
            return h.div
              .key(String(i))
              .class("absolute h-[4px] w-[200%]")
              .style({
                background: `linear-gradient(90deg, transparent, ${color}, ${color}, transparent)`,
                boxShadow: `0 0 15px ${color}, 0 0 30px ${color}`,
                top: isType1 ? "0%" : "50%",
                left: isType1 ? "0%" : "-50%",
                animation: `${isType1 ? "laser-sweep-1" : "laser-sweep-2"} calc(var(--anim-duration) * ${duration / 3}) linear infinite`,
                animationDelay: `${delay}s`,
              });
          }),
        );

    case "color-vortex":
      return h.div
        .class(
          "pointer-events-none absolute inset-0 z-0 overflow-hidden bg-transparent",
        )
        .children(
          h.div
            .class(
              "absolute inset-[-40%] flex items-center justify-center opacity-80 mix-blend-screen blur-[35px] filter",
            )
            .children(
              h.div
                .class("absolute h-[120%] w-[120%] rounded-full opacity-90")
                .style({
                  background: `conic-gradient(from 0deg, ${themeColors.primary}, ${themeColors.secondary}, ${themeColors.accent}, ${themeColors.extra}, ${themeColors.primary})`,
                  animation:
                    "vortex-spin-primary calc(var(--anim-duration) * 2.5) linear infinite",
                }),
              h.div
                .class("absolute h-[100%] w-[100%] rounded-full opacity-80")
                .style({
                  background: `conic-gradient(from 180deg, ${themeColors.extra}, ${themeColors.accent}, ${themeColors.secondary}, ${themeColors.primary}, ${themeColors.extra})`,
                  animation:
                    "vortex-spin-secondary calc(var(--anim-duration) * 1.8) linear infinite",
                }),
              h.div
                .class("absolute h-[50%] w-[50%] rounded-full blur-[20px] filter")
                .style({
                  background: `radial-gradient(circle, #ffffff 0%, rgba(${themeColors.glowRgb}, 0.8) 50%, transparent 100%)`,
                }),
            ),
        );

    case "matrix-rain": {
      const characters = [
        "0",
        "1",
        "X",
        "Y",
        "A",
        "B",
        "C",
        "D",
        "G",
        "C",
        "P",
        "<",
        ">",
        "/",
        "+",
        "=",
      ];
      return h.div
        .class(
          "pointer-events-none absolute inset-0 z-0 flex justify-between overflow-hidden bg-transparent px-2",
        )
        .children(
          Array.from({ length: 14 }).map((_, i) => {
            const delay = (i * 0.35) % 3.0;
            const duration = 1.8 + (i % 4) * 0.7;
            const color =
              themeColors.gradientStops[i % themeColors.gradientStops.length];
            const size = 9 + (i % 3) * 3;
            const textStream = Array.from({ length: 15 })
              .map(
                (_, rowIdx) =>
                  characters[(i * 7 + rowIdx * 13) % characters.length],
              )
              .join("\n");
            return h.div
              .key(String(i))
              .class(
                "text-center font-mono leading-none font-black whitespace-pre opacity-0 select-none",
              )
              .style({
                fontSize: `${size}px`,
                color,
                textShadow: `0 0 4px ${color}, 0 0 10px ${color}`,
                animation: `matrix-fall calc(var(--anim-duration) * ${duration / 3}) linear infinite`,
                animationDelay: `${delay}s`,
              })
              .children(textStream);
          }),
        );
    }

    case "spinning-logos": {
      const positions = [
        { top: "15%", left: "15%" },
        { top: "25%", right: "15%" },
        { bottom: "20%", left: "20%" },
        { bottom: "30%", right: "20%" },
      ];
      return h.div
        .class(
          "pointer-events-none absolute inset-0 z-0 overflow-hidden bg-transparent",
        )
        .children(
          Array.from({ length: 4 }).map((_, i) => {
            const delay = i * 0.95;
            const size = 50 + (i % 3) * 20;
            const floatAnim = `logo-float-${i + 1}`;
            const color =
              themeColors.gradientStops[i % themeColors.gradientStops.length];
            return h.div
              .key(String(i))
              .class("absolute opacity-40 transition duration-300 hover:opacity-80")
              .style({
                ...positions[i],
                width: `${size}px`,
                height: `${size}px`,
                filter: `drop-shadow(0 0 12px ${color})`,
                animation: `${floatAnim} calc(var(--anim-duration) * 1.8) ease-in-out infinite`,
                animationDelay: `${delay}s`,
              })
              .children(ThemeLogoSvg(h, colorTheme, color));
          }),
        );
    }

    case "lava-lamp":
      return h.div
        .class(
          "pointer-events-none absolute inset-0 z-0 overflow-hidden bg-transparent",
        )
        .style({ filter: "blur(20px) contrast(20)" })
        .children(
          h.div.class("absolute inset-0 bg-black/35"),
          h.div.class("absolute right-0 bottom-0 left-0 h-[80px]").style({
            background: `linear-gradient(to top, ${themeColors.primary}, ${themeColors.secondary})`,
          }),
          ...Array.from({ length: 5 }).map((_, i) => {
            const delay = i * 1.5;
            const size = 60 + (i % 3) * 35;
            const duration = 7 + (i % 3) * 3;
            const left = 10 + i * 18;
            const color =
              themeColors.gradientStops[i % themeColors.gradientStops.length];
            const gooAnim = `lava-goo-${i + 1}`;
            return h.div
              .key(String(i))
              .class("absolute bottom-[-50px] rounded-full")
              .style({
                left: `${left}%`,
                width: `${size}px`,
                height: `${size}px`,
                background: `radial-gradient(circle, ${color} 0%, ${themeColors.secondary} 70%, transparent 100%)`,
                animation: `${gooAnim} calc(var(--anim-duration) * ${duration / 4}) ease-in-out infinite`,
                animationDelay: `${delay}s`,
              });
          }),
        );

    case "random-shapes": {
      const positions = [
        { top: "10%", left: "20%" },
        { top: "30%", right: "15%" },
        { top: "50%", left: "10%" },
        { bottom: "25%", right: "25%" },
        { bottom: "15%", left: "30%" },
        { top: "70%", left: "75%" },
        { top: "20%", right: "45%" },
        { bottom: "45%", left: "40%" },
      ];
      return h.div
        .class(
          "pointer-events-none absolute inset-0 z-0 overflow-hidden bg-transparent opacity-30",
        )
        .children(
          Array.from({ length: 8 }).map((_, i) => {
            const delay = i * 0.65;
            const size = 30 + (i % 4) * 20;
            const driftAnim = `shape-drift-${(i % 4) + 1}`;
            const color =
              themeColors.gradientStops[i % themeColors.gradientStops.length];
            return h.div
              .key(String(i))
              .class("absolute")
              .style({
                ...positions[i],
                width: `${size}px`,
                height: `${size}px`,
                filter: `drop-shadow(0 0 8px ${color})`,
                animation: `${driftAnim} calc(var(--anim-duration) * 2.2) ease-in-out infinite`,
                animationDelay: `${delay}s`,
              })
              .children(RandomShapeSvg(h, i, color));
          }),
        );
    }

    case "psychedelic-swirl":
      return h.div
        .class(
          "pointer-events-none absolute inset-0 z-0 flex items-center justify-center overflow-hidden bg-transparent",
        )
        .children(
          ...Array.from({ length: 4 }).map((_, i) => {
            const delay = i * 0.85;
            const sizePercent = 160 - i * 35;
            const speedMultiplier = 1.0 + i * 0.4;
            const color =
              themeColors.gradientStops[i % themeColors.gradientStops.length];
            const extraColor =
              themeColors.gradientStops[
                (i + 1) % themeColors.gradientStops.length
              ];
            return h.div
              .key(String(i))
              .class("absolute opacity-60 mix-blend-screen blur-[20px] filter")
              .style({
                width: `${sizePercent}%`,
                height: `${sizePercent}%`,
                background: `conic-gradient(from 0deg, ${color}, ${extraColor}, transparent, ${color})`,
                animation: `psych-spin calc(var(--anim-duration) * ${2.8 / speedMultiplier}) linear infinite, psych-pulse calc(var(--anim-duration) * 1.5) ease-in-out infinite alternate, psych-warp calc(var(--anim-duration) * 2.2) ease-in-out infinite alternate`,
                animationDelay: `${delay}s`,
              });
          }),
          h.div
            .class(
              "absolute h-[35%] w-[35%] rounded-full opacity-80 mix-blend-overlay blur-[25px] filter",
            )
            .style({
              background: `radial-gradient(circle, #ffffff 0%, ${themeColors.primary} 40%, transparent 100%)`,
              animation:
                "psych-pulse calc(var(--anim-duration) * 0.8) ease-in-out infinite alternate",
            }),
        );
  }
}
