import { describe, expect, it } from "vitest";
import {
  formatMarkdown,
  formatYaml,
  parseText,
  validateQuestion,
} from "../src/data/quiz/quiz-formatters.ts";
import {
  parseAmbientAnimation,
  parseAspectRatio,
  parseColorTheme,
  parseHidePanels,
  parsePhase,
  parseSpeed,
  parseTransition,
} from "../src/data/quiz/quiz-search.ts";

const sampleQuestion = {
  question: "What runs containers serverlessly on Google Cloud?",
  answers: ["Compute Engine", "Cloud Run", "Cloud Storage", "BigQuery"],
  correctIndex: 1,
  explanation: "Cloud Run executes stateless containers on demand.",
};

describe("quiz formatters and parsers", () => {
  it("round-trips markdown format", () => {
    const md = formatMarkdown(sampleQuestion);
    const parsed = parseText(md);
    expect(parsed.format).toBe("markdown");
    expect(parsed.errors).toEqual([]);
    expect(parsed.data).toEqual(sampleQuestion);
  });

  it("round-trips json format", () => {
    const json = JSON.stringify(sampleQuestion, null, 2);
    const parsed = parseText(json);
    expect(parsed.format).toBe("json");
    expect(parsed.errors).toEqual([]);
    expect(parsed.data).toEqual(sampleQuestion);
  });

  it("round-trips yaml format", () => {
    const yaml = formatYaml(sampleQuestion);
    const parsed = parseText(yaml);
    expect(parsed.format).toBe("yaml");
    expect(parsed.errors).toEqual([]);
    expect(parsed.data).toEqual(sampleQuestion);
  });

  it("reports validation errors for incomplete question", () => {
    const errors = validateQuestion({
      question: "",
      answers: ["Only one"],
      correctIndex: -1,
      explanation: "",
    });
    expect(errors.length).toBeGreaterThanOrEqual(4);
  });

  it("parses search param aliases and clamps numeric bounds", () => {
    expect(parseColorTheme("gcp")).toBe("Google Cloud");
    expect(parseColorTheme("firebase")).toBe("Firebase");
    expect(parseColorTheme("dart")).toBe("Flutter/Dart");
    expect(parseColorTheme("golang")).toBe("Go");
    expect(parseAspectRatio("landscape")).toBe("16:9");
    expect(parseAspectRatio("square")).toBe("1:1");
    expect(parseAspectRatio("both")).toBe("Both");
    expect(parseAmbientAnimation("trippy")).toBe("psychedelic-swirl");
    expect(parsePhase("edit")).toBe("edit");
    expect(parsePhase("6")).toBe(6);
    expect(parsePhase("99")).toBeUndefined();
    expect(parseHidePanels("true")).toBe(true);
    expect(parseHidePanels("0")).toBe(false);
    expect(parseSpeed("50")).toBe(10.0);
    expect(parseSpeed("0")).toBe(0.1);
    expect(parseTransition("10")).toBe(3.0);
  });
});
