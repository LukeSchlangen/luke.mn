import { describe, expect, it } from "vitest";
import pathBuilder from "../src/utils/path-builder.ts";
import pathParser from "../src/utils/path-parser.ts";

describe("pathParser & pathBuilder", () => {
  it("parses empty slug to default theme and deployment configuration", () => {
    const result = pathParser([]);
    expect(result.theme).toEqual({
      page: "not-found",
      vibe: "standard",
      color: "light",
      tense: "first-person",
      verbosity: "medium",
    });
    expect(result.deploymentConfiguration).toEqual({
      framework: "angular-ssr",
      target: "cloud-run",
      source: "local",
    });
    expect(result.remainingSlug).toEqual([]);
    expect(result.topic).toBeUndefined();
  });

  it("handles 'index' root slug", () => {
    const result = pathParser(["index", "fun", "dark"]);
    expect(result.theme.page).toBe("home");
    expect(result.theme.vibe).toBe("fun");
    expect(result.theme.color).toBe("dark");
    expect(result.remainingSlug).toEqual([]);
  });

  it("parses ordered theme and deployment slugs", () => {
    const result = pathParser([
      "deploy",
      "professional",
      "dark",
      "third-person",
      "long",
      "nextjs",
      "vercel",
      "github",
    ]);
    expect(result.theme).toEqual({
      page: "deploy",
      vibe: "professional",
      color: "dark",
      tense: "third-person",
      verbosity: "long",
    });
    expect(result.deploymentConfiguration).toEqual({
      framework: "nextjs",
      target: "vercel",
      source: "github",
    });
    expect(result.remainingSlug).toEqual([]);
  });

  it("extracts quiz topic slug regardless of position", () => {
    const result = pathParser(["quiz", "agentic-harness", "fun", "dark"]);
    expect(result.theme.page).toBe("quiz");
    expect(result.topic).toBe("agentic-harness");
    expect(result.theme.vibe).toBe("fun");
    expect(result.theme.color).toBe("dark");
    expect(result.remainingSlug).toEqual([]);
  });

  it("preserves unrecognized segments in remainingSlug", () => {
    const result = pathParser(["faq", "dark", "bogus", "segment"]);
    expect(result.theme.page).toBe("faq");
    expect(result.theme.color).toBe("dark");
    expect(result.remainingSlug).toEqual(["bogus", "segment"]);
  });

  it("round-trips pathBuilder output back through pathParser", () => {
    const url = pathBuilder({
      page: "deploy",
      vibe: "fun",
      color: "dark",
      tense: "third-person",
      verbosity: "short",
      framework: "sveltekit",
      target: "vercel",
      source: "local",
    });
    expect(url).toBe("/deploy/fun/dark/third-person/short/sveltekit/vercel");

    const parsed = pathParser(url.slice(1).split("/"));
    expect(parsed.remainingSlug).toEqual([]);
    expect(parsed.theme).toEqual({
      page: "deploy",
      vibe: "fun",
      color: "dark",
      tense: "third-person",
      verbosity: "short",
    });
    expect(parsed.deploymentConfiguration).toEqual({
      framework: "sveltekit",
      target: "vercel",
      source: "local",
    });
  });

  it("returns '/' when all theme and deployment options are defaults", () => {
    expect(
      pathBuilder({
        page: "home",
        vibe: "standard",
        color: "light",
        tense: "first-person",
        verbosity: "medium",
        framework: "angular-ssr",
        target: "cloud-run",
        source: "local",
      }),
    ).toBe("/");
  });
});
