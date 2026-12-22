import { assert, it } from "@effect/vitest";
import { Effect } from "effect";
import { Story } from "effect/ui/testing";
import {
  QrPageMessage,
  QrPageNoDeps,
  ResetQrCopied,
} from "../src/pages/QrPage.ts";
import type { DeploymentConfiguration, Theme } from "../src/types/index.ts";

const defaultTheme: Theme = {
  page: "qr",
  vibe: "standard",
  color: "light",
  tense: "first-person",
  verbosity: "medium",
};

const defaultDeploy: DeploymentConfiguration = {
  framework: "angular-ssr",
  target: "cloud-run",
  source: "local",
};

const fakeQrResult = {
  dataUrl: "data:image/png;base64,iVBORw0KGgo=",
  svgString: "<svg></svg>",
};

it.effect("updates QR text, format, colors, and resets copy state", () =>
  Effect.gen(function* () {
    const story = yield* Story.make(QrPageNoDeps, {
      theme: defaultTheme,
      deploymentConfiguration: defaultDeploy,
    });

    story
      .loaded("qr", fakeQrResult)
      .send(QrPageMessage.UpdatedText({ value: "https://www.luke.mn/qr" }))
      .loaded("qr", fakeQrResult)
      .send(QrPageMessage.SelectedFormat({ format: "svg" }))
      .loaded("qr", fakeQrResult)
      .send(QrPageMessage.UpdatedMargin({ value: "8" }))
      .loaded("qr", fakeQrResult)
      .send(QrPageMessage.UpdatedDarkColor({ value: "#123456" }))
      .loaded("qr", fakeQrResult)
      .send(QrPageMessage.UpdatedDarkOpacity({ value: "80" }))
      .loaded("qr", fakeQrResult);

    assert.strictEqual(story.model.text, "https://www.luke.mn/qr");
    assert.strictEqual(story.model.outputFormat, "svg");
    assert.strictEqual(story.model.margin, 8);
    assert.strictEqual(story.model.darkColor, "#123456");
    assert.strictEqual(story.model.darkOpacity, 80);

    story
      .send(QrPageMessage.CompletedCopy({ ok: true }))
      .expectExact(ResetQrCopied);
    assert.strictEqual(story.model.copied, true);

    story.resolve(ResetQrCopied, undefined);
    assert.strictEqual(story.model.copied, false);
  }),
);
