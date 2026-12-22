import { Effect, Schema } from "effect";
import { AsyncResult } from "effect/reactivity";
import { Command, Component, Query, UiSchema } from "effect/ui";
import { Html, HtmlFiles } from "effect/ui/html";
import QRCode from "qrcode";
import { Footer } from "../components/Footer.ts";
import { Navbar } from "../components/Navbar.ts";
import { DeploymentConfigurationSchema, ThemeSchema } from "../types/index.ts";
import { CopyText } from "../utils/clipboard.ts";
import colorValues from "../utils/color-values.ts";
import { buildPageHead } from "../utils/metadata.ts";

const ErrorCorrectionSchema = Schema.Literals(["L", "M", "Q", "H"]);
const OutputFormatSchema = Schema.Literals(["png", "jpeg", "webp", "svg"]);

const QrOutputSchema = Schema.Struct({
  dataUrl: Schema.String,
  svgString: Schema.String,
});

function toRgbaHex(hex: string, opacityPercent: number): string {
  const alpha = Math.round((opacityPercent / 100) * 255)
    .toString(16)
    .padStart(2, "0");
  return `${hex}${alpha}`;
}

export class GenerateQr extends Query.Service<GenerateQr>()("qr/GenerateQr", {
  args: {
    text: Schema.String,
    version: Schema.Union([Schema.Literal("auto"), Schema.Number]),
    errorCorrectionLevel: ErrorCorrectionSchema,
    maskPattern: Schema.Union([Schema.Literal("auto"), Schema.Number]),
    margin: Schema.Number,
    scale: Schema.Number,
    width: Schema.Union([Schema.Literal(""), Schema.Number]),
    darkColor: Schema.String,
    darkOpacity: Schema.Number,
    lightColor: Schema.String,
    lightOpacity: Schema.Number,
    outputFormat: OutputFormatSchema,
  },
  success: QrOutputSchema,
  error: Schema.String,
  staleTime: "Infinity",
}) {
  static readonly layer = this.toLayer(
    Effect.succeed((args) =>
      Effect.tryPromise({
        try: async () => {
          const darkRgba = toRgbaHex(args.darkColor, args.darkOpacity);
          const lightRgba = toRgbaHex(args.lightColor, args.lightOpacity);

          const options: QRCode.QRCodeRenderersOptions = {
            errorCorrectionLevel: args.errorCorrectionLevel,
            margin: Number(args.margin),
            scale: Number(args.scale),
            color: {
              dark: darkRgba,
              light: lightRgba,
            },
          };

          if (args.version !== "auto") {
            options.version = Number(args.version);
          }
          if (args.maskPattern !== "auto") {
            options.maskPattern = Number(
              args.maskPattern,
            ) as QRCode.QRCodeMaskPattern;
          }
          if (args.width !== "") {
            options.width = Number(args.width);
          }

          let type: "image/png" | "image/jpeg" | "image/webp" = "image/png";
          if (args.outputFormat === "jpeg") type = "image/jpeg";
          if (args.outputFormat === "webp") type = "image/webp";

          const dataUrlOpts: QRCode.QRCodeToDataURLOptions = {
            ...options,
            type,
            rendererOpts: {
              quality: 0.92,
            },
          };

          const [dataUrl, svgString] = await Promise.all([
            QRCode.toDataURL(args.text, dataUrlOpts),
            QRCode.toString(args.text, { ...options, type: "svg" }),
          ]);

          return { dataUrl, svgString };
        },
        catch: (err) =>
          err instanceof Error
            ? err.message
            : "Failed to generate QR Code. Please check your options.",
      }),
    ),
  );
}

const DownloadQr = Command.make(
  "qr/DownloadQr",
  {
    args: {
      outputFormat: OutputFormatSchema,
      dataUrl: Schema.String,
      svgString: Schema.String,
    },
  },
  ({ outputFormat, dataUrl, svgString }) =>
    Effect.gen(function* () {
      if (outputFormat === "svg") {
        const file = new File([svgString], "qrcode.svg", {
          type: "image/svg+xml",
        });
        yield* HtmlFiles.download(file);
        return Component.noop;
      }

      const bytes = yield* Effect.tryPromise({
        try: async () => {
          const response = await fetch(dataUrl);
          return await response.arrayBuffer();
        },
        catch: () => new ArrayBuffer(0),
      }).pipe(Effect.catch(() => Effect.succeed(new ArrayBuffer(0))));

      const mime =
        outputFormat === "jpeg"
          ? "image/jpeg"
          : outputFormat === "webp"
            ? "image/webp"
            : "image/png";
      const file = new File([bytes], `qrcode.${outputFormat}`, { type: mime });
      yield* HtmlFiles.download(file);
      return Component.noop;
    }),
);

export const ResetQrCopied = Command.make(
  "qr/ResetCopied",
  { mode: "switch" },
  () => Effect.sleep("2 seconds"),
);

export const QrPageMessage = UiSchema.TaggedEnum({
  UpdatedText: { value: Schema.String },
  UpdatedVersion: { value: Schema.String },
  UpdatedErrorCorrection: { value: ErrorCorrectionSchema },
  UpdatedMaskPattern: { value: Schema.String },
  UpdatedMargin: { value: Schema.String },
  UpdatedScale: { value: Schema.String },
  UpdatedWidth: { value: Schema.String },
  UpdatedDarkColor: { value: Schema.String },
  UpdatedDarkOpacity: { value: Schema.String },
  UpdatedLightColor: { value: Schema.String },
  UpdatedLightOpacity: { value: Schema.String },
  SelectedFormat: { format: OutputFormatSchema },
  ClickedDownload: {},
  ClickedCopy: {},
  CompletedCopy: { ok: Schema.Boolean },
  ElapsedCopiedReset: {},
});

const QrPageModelSchema = Schema.Struct({
  text: Schema.String,
  version: Schema.Union([Schema.Literal("auto"), Schema.Number]),
  errorCorrectionLevel: ErrorCorrectionSchema,
  maskPattern: Schema.Union([Schema.Literal("auto"), Schema.Number]),
  margin: Schema.Number,
  scale: Schema.Number,
  width: Schema.Union([Schema.Literal(""), Schema.Number]),
  darkColor: Schema.String,
  darkOpacity: Schema.Number,
  lightColor: Schema.String,
  lightOpacity: Schema.Number,
  outputFormat: OutputFormatSchema,
  copied: Schema.Boolean,
  copyError: Schema.NullOr(Schema.String),
});

export const QrPageNoDeps = Html.component({
  name: "QrPage",
  props: Schema.Struct({
    theme: ThemeSchema,
    deploymentConfiguration: DeploymentConfigurationSchema,
  }),
  model: QrPageModelSchema,
  message: QrPageMessage,
  queries: {
    qr: {
      query: GenerateQr,
      args: ({ model }) => ({
        text: model.text,
        version: model.version,
        errorCorrectionLevel: model.errorCorrectionLevel,
        maskPattern: model.maskPattern,
        margin: model.margin,
        scale: model.scale,
        width: model.width,
        darkColor: model.darkColor,
        darkOpacity: model.darkOpacity,
        lightColor: model.lightColor,
        lightOpacity: model.lightOpacity,
        outputFormat: model.outputFormat,
      }),
    },
  },
}).make({
  init: () => ({
    text: "https://lukeschlangen.com",
    version: "auto",
    errorCorrectionLevel: "M",
    maskPattern: "auto",
    margin: 4,
    scale: 4,
    width: "",
    darkColor: "#000000",
    darkOpacity: 100,
    lightColor: "#ffffff",
    lightOpacity: 100,
    outputFormat: "png",
    copied: false,
    copyError: null,
  }),
  update: {
    UpdatedText: ($, { value }) => $.evolve({ text: value, copyError: null }),
    UpdatedVersion: ($, { value }) =>
      $.evolve({
        version: value === "auto" ? "auto" : Number(value),
        copyError: null,
      }),
    UpdatedErrorCorrection: ($, { value }) =>
      $.evolve({ errorCorrectionLevel: value, copyError: null }),
    UpdatedMaskPattern: ($, { value }) =>
      $.evolve({
        maskPattern: value === "auto" ? "auto" : Number(value),
        copyError: null,
      }),
    UpdatedMargin: ($, { value }) =>
      $.evolve({ margin: Math.max(0, Number(value) || 0), copyError: null }),
    UpdatedScale: ($, { value }) =>
      $.evolve({ scale: Math.max(1, Number(value) || 1), copyError: null }),
    UpdatedWidth: ($, { value }) =>
      $.evolve({
        width: value === "" ? "" : Math.max(1, Number(value) || 1),
        copyError: null,
      }),
    UpdatedDarkColor: ($, { value }) =>
      $.evolve({ darkColor: value, copyError: null }),
    UpdatedDarkOpacity: ($, { value }) =>
      $.evolve({ darkOpacity: Number(value), copyError: null }),
    UpdatedLightColor: ($, { value }) =>
      $.evolve({ lightColor: value, copyError: null }),
    UpdatedLightOpacity: ($, { value }) =>
      $.evolve({ lightOpacity: Number(value), copyError: null }),
    SelectedFormat: ($, { format }) =>
      $.evolve({ outputFormat: format, copyError: null }),
    ClickedDownload: ($) => {
      if (!AsyncResult.isSuccess($.queries.qr)) return $.model;
      const { dataUrl, svgString } = $.queries.qr.value;
      return $.run(
        DownloadQr.make({
          outputFormat: $.model.outputFormat,
          dataUrl,
          svgString,
        }),
      );
    },
    ClickedCopy: ($) => {
      if (!AsyncResult.isSuccess($.queries.qr)) return $.model;
      const content =
        $.model.outputFormat === "svg"
          ? $.queries.qr.value.svgString
          : $.queries.qr.value.dataUrl;
      return $.run(
        CopyText.make({ text: content }).pipe(
          Command.map((ok) => QrPageMessage.CompletedCopy({ ok })),
        ),
      );
    },
    CompletedCopy: ($, { ok }) =>
      ok
        ? $.evolve({ copied: true, copyError: null }).run(
            ResetQrCopied.make().pipe(
              Command.as(QrPageMessage.ElapsedCopiedReset()),
            ),
          )
        : $.evolve({ copyError: "Failed to copy to clipboard." }),
    ElapsedCopiedReset: ($) => $.evolve({ copied: false }),
  },
  head: ({ props: { theme } }) =>
    buildPageHead({
      title: "QR Code Generator | Luke Schlangen",
      description: "A fully customizable, client-side QR Code generator.",
      theme,
      canonicalPath: "/qr",
    }),
  view: (h, model) => {
    const { theme, deploymentConfiguration } = h.props;
    const { textColorClass, textBackgroundColorClass } = colorValues(theme);
    const inputThemeClass =
      theme.color === "dark"
        ? "bg-gray-900 text-white border-gray-700 focus:ring-blue-400 placeholder-gray-500"
        : "bg-white text-black border-gray-300 focus:ring-blue-500 placeholder-gray-400";

    const qrResult = h.queries.qr;
    const qrError = AsyncResult.isFailure(qrResult)
      ? String(qrResult.cause)
      : model.copyError;

    const previewContent = AsyncResult.match(qrResult, {
      onInitial: () =>
        h.div
          .class("my-auto text-sm opacity-60")
          .children("Generating QR preview..."),
      onFailure: ({ cause }) =>
        h.div
          .class(
            "my-auto max-w-xs rounded-xl border border-red-500/20 bg-red-500/10 p-4 text-sm font-medium text-red-500",
          )
          .children(`⚠️ ${String(cause)}`),
      onSuccess: ({ value: { dataUrl, svgString } }) => {
        const previewSrc =
          model.outputFormat === "svg"
            ? `data:image/svg+xml;utf8,${encodeURIComponent(svgString)}`
            : dataUrl;

        return h.div.class("my-auto flex flex-col items-center gap-4").children(
          (model.outputFormat === "svg" ? svgString : dataUrl) !== "" &&
            h.div
              .class(
                "flex items-center justify-center rounded-lg bg-white p-2 shadow-inner",
              )
              .children(
                h.img
                  .attrs({ src: previewSrc, alt: "Generated QR Code" })
                  .class(
                    model.outputFormat === "svg"
                      ? "h-auto w-[240px] max-w-full object-contain"
                      : "h-auto max-w-[280px] object-contain",
                  ),
              ),
          h.span
            .class("text-xs opacity-60")
            .children(
              `Format: ${model.outputFormat.toUpperCase()} (${
                model.version === "auto" ? "Auto" : `Version ${model.version}`
              })`,
            ),
        );
      },
    });

    return h.div
      .class(
        `min-h-screen w-full ${textColorClass} pb-12 transition-colors duration-300`,
      )
      .children(
        Navbar(h, theme, deploymentConfiguration),
        h.div.class("m-auto mt-8 max-w-5xl px-4").children(
          h.header.class("mb-8 text-center").children(
            h.h1
              .class("mb-2 text-4xl font-extrabold md:text-5xl")
              .children("QR Code Generator"),
            h.p
              .class("text-lg opacity-75")
              .children(
                "Generate a highly customizable QR Code entirely client-side.",
              ),
          ),
          h.div.class("grid grid-cols-1 items-start gap-8 lg:grid-cols-12").children(
            // Left: Options Panel
            h.div
              .class(
                `space-y-6 rounded-2xl border border-gray-200/10 p-6 drop-shadow-xl lg:col-span-7 ${textBackgroundColorClass}`,
              )
              .children(
                h.div.children(
                  h.label
                    .attr("for", "qr-text")
                    .class("mb-2 block text-sm font-semibold")
                    .children("Content / URL"),
                  h.textarea
                    .id("qr-text")
                    .attrs({
                      rows: "3",
                      placeholder:
                        "Enter text, URL, contact details or any other content to encode...",
                    })
                    .value(model.text)
                    .on("input", ({ value }) =>
                      QrPageMessage.UpdatedText({ value }),
                    )
                    .class(
                      `w-full resize-y rounded-lg border px-4 py-2 focus:ring-2 focus:outline-none ${inputThemeClass}`,
                    ),
                ),
                h.div.class("grid grid-cols-1 gap-4 sm:grid-cols-2").children(
                  // Version
                  h.div.children(
                    h.label
                      .attr("for", "qr-version")
                      .class("mb-1 block text-sm font-semibold")
                      .children("Version (Size)"),
                    h.select
                      .id("qr-version")
                      .value(String(model.version))
                      .on("change", ({ value }) =>
                        QrPageMessage.UpdatedVersion({ value }),
                      )
                      .class(
                        `w-full rounded-lg border px-3 py-2 text-sm focus:ring-2 focus:outline-none ${inputThemeClass}`,
                      )
                      .children(
                        h.option
                          .attr("value", "auto")
                          .children("Auto (Calculated)"),
                        ...Array.from({ length: 40 }, (_, i) => i + 1).map(
                          (v) =>
                            h.option
                              .key(String(v))
                              .attr("value", String(v))
                              .children(
                                `Version ${v} (${v * 4 + 17}x${v * 4 + 17} modules)`,
                              ),
                        ),
                      ),
                  ),
                  // Error Correction Level
                  h.div.children(
                    h.label
                      .attr("for", "qr-ecl")
                      .class("mb-1 block text-sm font-semibold")
                      .children("Error Correction Level"),
                    h.select
                      .id("qr-ecl")
                      .value(model.errorCorrectionLevel)
                      .on("change", ({ value }) =>
                        QrPageMessage.UpdatedErrorCorrection({
                          value: value as "L" | "M" | "Q" | "H",
                        }),
                      )
                      .class(
                        `w-full rounded-lg border px-3 py-2 text-sm focus:ring-2 focus:outline-none ${inputThemeClass}`,
                      )
                      .children(
                        h.option
                          .attr("value", "L")
                          .children("L (Low ~7% recovery)"),
                        h.option
                          .attr("value", "M")
                          .children("M (Medium ~15% recovery)"),
                        h.option
                          .attr("value", "Q")
                          .children("Q (Quartile ~25% recovery)"),
                        h.option
                          .attr("value", "H")
                          .children("H (High ~30% recovery)"),
                      ),
                  ),
                  // Mask Pattern
                  h.div.children(
                    h.label
                      .attr("for", "qr-mask")
                      .class("mb-1 block text-sm font-semibold")
                      .children("Mask Pattern"),
                    h.select
                      .id("qr-mask")
                      .value(String(model.maskPattern))
                      .on("change", ({ value }) =>
                        QrPageMessage.UpdatedMaskPattern({ value }),
                      )
                      .class(
                        `w-full rounded-lg border px-3 py-2 text-sm focus:ring-2 focus:outline-none ${inputThemeClass}`,
                      )
                      .children(
                        h.option
                          .attr("value", "auto")
                          .children("Auto (Calculated)"),
                        ...[0, 1, 2, 3, 4, 5, 6, 7].map((p) =>
                          h.option
                            .key(String(p))
                            .attr("value", String(p))
                            .children(`Pattern ${p}`),
                        ),
                      ),
                  ),
                  // Margin
                  h.div.children(
                    h.label
                      .attr("for", "qr-margin")
                      .class("mb-1 block text-sm font-semibold")
                      .children("Margin (Quiet Zone)"),
                    h.input
                      .id("qr-margin")
                      .attrs({ type: "number", min: "0" })
                      .value(String(model.margin))
                      .on("input", ({ value }) =>
                        QrPageMessage.UpdatedMargin({ value }),
                      )
                      .class(
                        `w-full rounded-lg border px-3 py-2 text-sm focus:ring-2 focus:outline-none ${inputThemeClass}`,
                      ),
                  ),
                  // Scale Factor
                  h.div.children(
                    h.label
                      .attr("for", "qr-scale")
                      .class("mb-1 block text-sm font-semibold")
                      .children("Scale Factor"),
                    h.input
                      .id("qr-scale")
                      .attrs({ type: "number", min: "1" })
                      .value(String(model.scale))
                      .on("input", ({ value }) =>
                        QrPageMessage.UpdatedScale({ value }),
                      )
                      .class(
                        `w-full rounded-lg border px-3 py-2 text-sm focus:ring-2 focus:outline-none ${inputThemeClass}`,
                      ),
                  ),
                  // Width
                  h.div.children(
                    h.label
                      .attr("for", "qr-width")
                      .class("mb-1 block text-sm font-semibold")
                      .children("Width (Forced, px)"),
                    h.input
                      .id("qr-width")
                      .attrs({
                        type: "number",
                        min: "1",
                        placeholder: "Auto (Scale based)",
                      })
                      .value(String(model.width))
                      .on("input", ({ value }) =>
                        QrPageMessage.UpdatedWidth({ value }),
                      )
                      .class(
                        `w-full rounded-lg border px-3 py-2 text-sm focus:ring-2 focus:outline-none ${inputThemeClass}`,
                      ),
                  ),
                ),
                // Design Colors
                h.div.class("border-t border-gray-200/10 pt-4").children(
                  h.h3.class("mb-4 text-sm font-bold").children("Design Colors"),
                  h.div.class("grid grid-cols-1 gap-6 sm:grid-cols-2").children(
                    // Dark modules
                    h.div.class("space-y-3").children(
                      h.div.class("flex items-center justify-between").children(
                        h.label
                          .attr("for", "qr-dark-color")
                          .class("text-xs font-semibold")
                          .children("Dark Modules (Foreground)"),
                        h.span
                          .class("font-mono text-xs opacity-60")
                          .children(`${model.darkColor} (${model.darkOpacity}%)`),
                      ),
                      h.div.class("flex items-center gap-3").children(
                        h.input
                          .id("qr-dark-color")
                          .attr("type", "color")
                          .value(model.darkColor)
                          .on("input", ({ value }) =>
                            QrPageMessage.UpdatedDarkColor({ value }),
                          )
                          .class("h-10 w-12 cursor-pointer rounded border-0 p-0"),
                        h.div.class("flex-1").children(
                          h.label
                            .attr("for", "qr-dark-opacity")
                            .class(
                              "mb-1 block text-[10px] tracking-wider uppercase opacity-60",
                            )
                            .children("Opacity"),
                          h.input
                            .id("qr-dark-opacity")
                            .attrs({ type: "range", min: "0", max: "100" })
                            .value(String(model.darkOpacity))
                            .on("input", ({ value }) =>
                              QrPageMessage.UpdatedDarkOpacity({ value }),
                            )
                            .class(
                              "h-1.5 w-full cursor-pointer appearance-none rounded-lg bg-gray-200 dark:bg-gray-800",
                            ),
                        ),
                      ),
                    ),
                    // Light modules
                    h.div.class("space-y-3").children(
                      h.div.class("flex items-center justify-between").children(
                        h.label
                          .attr("for", "qr-light-color")
                          .class("text-xs font-semibold")
                          .children("Light Modules (Background)"),
                        h.span
                          .class("font-mono text-xs opacity-60")
                          .children(
                            `${model.lightColor} (${model.lightOpacity}%)`,
                          ),
                      ),
                      h.div.class("flex items-center gap-3").children(
                        h.input
                          .id("qr-light-color")
                          .attr("type", "color")
                          .value(model.lightColor)
                          .on("input", ({ value }) =>
                            QrPageMessage.UpdatedLightColor({ value }),
                          )
                          .class("h-10 w-12 cursor-pointer rounded border-0 p-0"),
                        h.div.class("flex-1").children(
                          h.label
                            .attr("for", "qr-light-opacity")
                            .class(
                              "mb-1 block text-[10px] tracking-wider uppercase opacity-60",
                            )
                            .children("Opacity"),
                          h.input
                            .id("qr-light-opacity")
                            .attrs({ type: "range", min: "0", max: "100" })
                            .value(String(model.lightOpacity))
                            .on("input", ({ value }) =>
                              QrPageMessage.UpdatedLightOpacity({ value }),
                            )
                            .class(
                              "h-1.5 w-full cursor-pointer appearance-none rounded-lg bg-gray-200 dark:bg-gray-800",
                            ),
                        ),
                      ),
                    ),
                  ),
                ),
              ),
            // Right: Preview & Actions
            h.div.class("flex flex-col gap-6 lg:col-span-5").children(
              h.div
                .class(
                  `relative flex min-h-[350px] flex-col items-center justify-center rounded-2xl border border-gray-200/10 p-6 text-center drop-shadow-xl ${textBackgroundColorClass}`,
                )
                .children(
                  h.h2
                    .class("mb-4 self-start text-lg font-bold")
                    .children("Interactive Preview"),
                  model.copyError !== null
                    ? h.div
                        .class(
                          "my-auto max-w-xs rounded-xl border border-red-500/20 bg-red-500/10 p-4 text-sm font-medium text-red-500",
                        )
                        .children(`⚠️ ${model.copyError}`)
                    : previewContent,
                ),
              qrError === null &&
                h.div
                  .class(
                    `space-y-4 rounded-2xl border border-gray-200/10 p-6 drop-shadow-xl ${textBackgroundColorClass}`,
                  )
                  .children(
                    h.h2.class("text-lg font-bold").children("Actions & Output"),
                    h.div.children(
                      h.label
                        .class("mb-2 block text-xs font-semibold opacity-75")
                        .children("Export Format"),
                      h.div.class("grid grid-cols-4 gap-2").children(
                        (["png", "jpeg", "webp", "svg"] as const).map((fmt) => {
                          const isSelected = model.outputFormat === fmt;
                          const activeClass = "bg-blue-600 text-white";
                          const inactiveClass =
                            theme.color === "dark"
                              ? "bg-gray-800 text-gray-300 hover:bg-gray-700"
                              : "bg-gray-100 text-gray-700 hover:bg-gray-200";
                          return h.button
                            .key(fmt)
                            .attrs({
                              type: "button",
                              "aria-pressed": isSelected ? "true" : "false",
                            })
                            .on("click", QrPageMessage.SelectedFormat({ format: fmt }))
                            .class(
                              `rounded-lg px-3 py-1.5 text-xs font-bold transition ${
                                isSelected ? activeClass : inactiveClass
                              }`,
                            )
                            .children(fmt.toUpperCase());
                        }),
                      ),
                    ),
                    h.div.class("grid grid-cols-1 gap-2 pt-2 sm:grid-cols-2").children(
                      h.button
                        .attr("type", "button")
                        .on("click", QrPageMessage.ClickedDownload())
                        .class(
                          "flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-bold text-white shadow-lg transition hover:bg-blue-700",
                        )
                        .children("📥 Download QR"),
                      h.button
                        .attr("type", "button")
                        .on("click", QrPageMessage.ClickedCopy())
                        .class(
                          `flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-sm font-bold transition ${
                            theme.color === "dark"
                              ? "bg-gray-800 text-white hover:bg-gray-700"
                              : "bg-gray-200 text-black hover:bg-gray-300"
                          }`,
                        )
                        .children(
                          h.span
                            .attr("aria-live", "polite")
                            .children(
                              model.copied
                                ? "✅ Copied!"
                                : `📋 Copy ${model.outputFormat === "svg" ? "SVG" : "Data URL"}`,
                            ),
                        ),
                    ),
                  ),
            ),
          ),
        ),
        h.div.class("mt-12").children(Footer(h)),
      );
  },
});

export const QrPage = QrPageNoDeps.pipe(Component.provide(GenerateQr.layer));
