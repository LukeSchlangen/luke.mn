import type { Html } from "effect/ui/html";
import type {
  DeploymentConfiguration,
  Theme,
  VerbosityOption,
} from "../types/index.ts";
import colorValues from "../utils/color-values.ts";
import pathBuilder from "../utils/path-builder.ts";

export function VibeToggle<M>(
  h: Html.H<M>,
  theme: Theme,
  deploymentConfiguration: DeploymentConfiguration,
) {
  const { textBackgroundColorClass } = colorValues(theme);
  const { vibe } = theme;

  const items: ReadonlyArray<{
    readonly value: Theme["vibe"];
    readonly label: string;
    readonly emoji: string;
  }> = [
    { value: "professional", label: "Professional vibe", emoji: "💼" },
    { value: "standard", label: "Standard vibe", emoji: "😃" },
    { value: "fun", label: "Fun vibe", emoji: "🎉" },
  ];

  return h.div
    .class(
      `space-x-2 rounded-br-lg p-1 drop-shadow-xl md:rounded-b-lg ${textBackgroundColorClass}`,
    )
    .children(
      items.map((item) =>
        h.a
          .key(item.value)
          .attrs({
            href: pathBuilder({
              ...theme,
              vibe: item.value,
              ...deploymentConfiguration,
            }),
            "aria-label": item.label,
            "aria-current": vibe === item.value ? "true" : undefined,
          })
          .class(
            `transition-opacity duration-150 ${
              vibe === item.value ? "" : "opacity-50 hover:opacity-100"
            }`,
          )
          .children(h.span.attr("aria-hidden", "true").children(item.emoji)),
      ),
    );
}

export function PageToggle<M>(
  h: Html.H<M>,
  theme: Theme,
  deploymentConfiguration: DeploymentConfiguration,
) {
  const { textBackgroundColorClass } = colorValues(theme);
  const { page } = theme;

  const items: ReadonlyArray<{
    readonly value: Theme["page"];
    readonly label: string;
    readonly emoji: string;
  }> = [
    { value: "home", label: "Home", emoji: "🏠" },
    { value: "faq", label: "Frequently Asked Questions", emoji: "❓" },
    { value: "deploy", label: "Deploy", emoji: "🚀" },
  ];

  return h.div
    .class(`space-x-2 rounded-b-lg p-1 drop-shadow-xl ${textBackgroundColorClass}`)
    .children(
      items.map((item) =>
        h.a
          .key(item.value)
          .attrs({
            href: pathBuilder({
              ...theme,
              page: item.value,
              ...deploymentConfiguration,
            }),
            "aria-label": item.label,
            "aria-current": page === item.value ? "page" : undefined,
          })
          .class(page === item.value ? "" : "opacity-50 hover:opacity-100")
          .children(h.span.attr("aria-hidden", "true").children(item.emoji)),
      ),
    );
}

export function ColorToggle<M>(
  h: Html.H<M>,
  theme: Theme,
  deploymentConfiguration: DeploymentConfiguration,
) {
  const { textBackgroundColorClass } = colorValues(theme);
  const { color } = theme;

  const items: ReadonlyArray<{
    readonly value: Theme["color"];
    readonly label: string;
    readonly emoji: string;
  }> = [
    { value: "light", label: "Light mode", emoji: "☀️" },
    { value: "dark", label: "Dark mode", emoji: "🌙" },
  ];

  return h.div
    .class(
      `space-x-2 rounded-bl-lg p-1 drop-shadow-xl md:rounded-b-lg ${textBackgroundColorClass}`,
    )
    .children(
      items.map((item) =>
        h.a
          .key(item.value)
          .attrs({
            href: pathBuilder({
              ...theme,
              color: item.value,
              ...deploymentConfiguration,
            }),
            "aria-label": item.label,
            "aria-current": color === item.value ? "true" : undefined,
          })
          .class(color === item.value ? "" : "opacity-50 hover:opacity-100")
          .children(h.span.attr("aria-hidden", "true").children(item.emoji)),
      ),
    );
}

export function TenseToggle<M>(
  h: Html.H<M>,
  theme: Theme,
  deploymentConfiguration: DeploymentConfiguration,
) {
  const { tense } = theme;

  return h.div.children(
    h.a
      .attrs({
        href: pathBuilder({
          ...theme,
          tense: "first-person",
          ...deploymentConfiguration,
        }),
        "aria-current": tense === "first-person" ? "true" : undefined,
      })
      .class(tense === "first-person" ? "underline" : "")
      .children("1st Person"),
    " | ",
    h.a
      .attrs({
        href: pathBuilder({
          ...theme,
          tense: "third-person",
          ...deploymentConfiguration,
        }),
        "aria-current": tense === "third-person" ? "true" : undefined,
      })
      .class(tense === "third-person" ? "underline" : "")
      .children("3rd Person"),
  );
}

export function VerbosityToggle<M>(
  h: Html.H<M>,
  theme: Theme,
  deploymentConfiguration: DeploymentConfiguration,
  wordCounts?: Record<VerbosityOption, number>,
) {
  const { verbosity, color } = theme;
  const isLight = color === "light";

  const options: ReadonlyArray<{
    readonly label: string;
    readonly value: VerbosityOption;
  }> = [
    { label: "Short", value: "short" },
    { label: "Medium", value: "medium" },
    { label: "Long", value: "long" },
  ];

  return h.div.class("flex items-center space-x-1").children(
    options.map((opt, idx) =>
      h.span
        .key(opt.value)
        .class("inline-flex items-center")
        .children(
          idx > 0 && h.span.class("mx-1 opacity-60").children("|"),
          h.span
            .class("group relative inline-flex items-center")
            .children(
              h.a
                .attrs({
                  href: pathBuilder({
                    ...theme,
                    ...deploymentConfiguration,
                    verbosity: opt.value,
                  }),
                  "aria-current": verbosity === opt.value ? "true" : undefined,
                  "aria-describedby": wordCounts
                    ? `verbosity-tooltip-${opt.value}`
                    : undefined,
                })
                .class(verbosity === opt.value ? "underline" : "")
                .children(opt.label),
              wordCounts !== undefined &&
                h.span
                  .id(`verbosity-tooltip-${opt.value}`)
                  .attr("role", "tooltip")
                  .class(
                    `pointer-events-none absolute -top-8 left-1/2 z-30 -translate-x-1/2 -translate-y-1 rounded px-2 py-0.5 font-sans text-xs font-normal whitespace-nowrap opacity-0 shadow-lg transition-all duration-150 group-focus-within:translate-y-0 group-focus-within:opacity-100 group-hover:translate-y-0 group-hover:opacity-100 ${
                      isLight
                        ? "bg-neutral-900 text-white"
                        : "bg-neutral-100 text-neutral-900"
                    }`,
                  )
                  .children(`${wordCounts[opt.value]} words`),
            ),
        ),
    ),
  );
}

export function Navbar<M>(
  h: Html.H<M>,
  theme: Theme,
  deploymentConfiguration: DeploymentConfiguration,
) {
  return h.nav
    .attr("aria-label", "Primary")
    .class("navbar m-auto max-w-3xl min-w-fit text-3xl md:text-4xl")
    .children(
      h.div
        .class("flex justify-between")
        .children(
          VibeToggle(h, theme, deploymentConfiguration),
          PageToggle(h, theme, deploymentConfiguration),
          ColorToggle(h, theme, deploymentConfiguration),
        ),
    );
}
