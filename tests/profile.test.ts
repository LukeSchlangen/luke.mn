// @vitest-environment happy-dom
import { assert, it } from "@effect/vitest";
import { Effect, Layer } from "effect";
import { Router } from "effect/ui";
import { ssr } from "effect/ui/html/testing";
import { TestHost } from "effect/ui/testing";
import * as fs from "node:fs";
import * as path from "node:path";
import { describe, expect } from "vitest";
import { App } from "../src/components/App.ts";
import {
  BIO_LINKS,
  BIO_WORD_COUNTS,
  GITHUB_PROFILE_HEADER_COMMENT,
  SITE_BASE_URL,
  SOCIAL_LINKS,
  countBioWords,
  renderGithubProfileReadme,
} from "../src/data/profile.ts";
import { AppRoute } from "../src/routes.ts";

function testLayerFor(url: string) {
  return Router.memory({ routes: AppRoute, url }).pipe(
    Layer.provideMerge(TestHost.layer()),
  );
}

describe("profile data and GitHub README generator", () => {
  it("computes exact bio word counts for both tenses", () => {
    expect(BIO_WORD_COUNTS).toEqual({
      short: 24,
      medium: 94,
      long: 108,
    });
    expect(countBioWords("short", "third-person")).toBe(24);
    expect(countBioWords("medium", "third-person")).toBe(94);
    expect(countBioWords("long", "third-person")).toBe(108);
  });

  it("renders minimal GitHub profile README from first-person long bio and badges", () => {
    const readme = renderGithubProfileReadme();

    expect(readme.startsWith(`${GITHUB_PROFILE_HEADER_COMMENT}\n\n`)).toBe(true);
    expect(readme.endsWith("\n")).toBe(true);
    expect(readme.endsWith("\n\n")).toBe(false);

    for (const line of readme.split("\n")) {
      expect(line).toBe(line.trimEnd());
    }

    expect(readme).toContain("I am a [developer advocate at Google]");
    expect(readme).toContain("3<sup>rd</sup> to 9<sup>th</sup> grade students.");
    expect(readme).toContain(
      `[*${BIO_LINKS.theAgentFactory.label}*](${BIO_LINKS.theAgentFactory.href})`,
    );

    for (const bioLink of Object.values(BIO_LINKS)) {
      expect(readme).toContain(bioLink.href);
    }

    expect(readme).toContain(`<a href="${SITE_BASE_URL}/">`);
    for (const socialLink of SOCIAL_LINKS) {
      expect(readme).toContain(`<a href="${socialLink.href}">`);
    }
  });

  it("matches sibling ../LukeSchlangen/README.md when companion repo is mounted", () => {
    const companionReadme = path.resolve(
      import.meta.dirname,
      "../../LukeSchlangen/README.md",
    );
    if (!fs.existsSync(companionReadme)) {
      return;
    }

    const actual = fs.readFileSync(companionReadme, "utf8");
    const expected = renderGithubProfileReadme();
    expect(
      actual,
      '../LukeSchlangen/README.md is out of sync with src/data/profile.ts — run "pnpm profile:sync"',
    ).toBe(expected);
  });
});

it.effect("renders branded Bio links and SocialIconBar links via SSR", () =>
  Effect.gen(function* () {
    const result = yield* ssr(App, Router.props(AppRoute));

    assert.include(result.html, 'class="font-jost"');
    assert.include(result.html, 'class="font-orbitron">Code Championship</span>');
    assert.include(result.html, `<em>${BIO_LINKS.theAgentFactory.label}</em>`);
    for (const socialLink of SOCIAL_LINKS) {
      assert.include(result.html, `href="${socialLink.href}"`);
      assert.include(result.html, `aria-label="${socialLink.ariaLabel}"`);
    }
  }).pipe(Effect.provide(testLayerFor("/third-person/long"))),
);
