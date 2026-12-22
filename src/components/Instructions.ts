import type { Html } from "effect/ui/html";
import type { Theme } from "../types/index.ts";
import { CommandList } from "./CommandList.ts";
import { CopyLinkIcon } from "./CopyLinkIcon.ts";

export function Instructions<M>(
  h: Html.H<M>,
  options: {
    readonly theme: Theme;
    readonly prerequisites: ReadonlyArray<string>;
    readonly createApplication: ReadonlyArray<string>;
    readonly runLocally: ReadonlyArray<string>;
    readonly deployApplication: ReadonlyArray<string>;
  },
) {
  const {
    theme,
    prerequisites,
    createApplication,
    runLocally,
    deployApplication,
  } = options;

  if (theme.verbosity === "short") {
    return CommandList(h, [
      ...prerequisites,
      ...createApplication,
      ...deployApplication,
    ]);
  }

  const runLocallyOpen = theme.verbosity === "long";

  return [
    h.details
      .attr("open", "")
      .class("space-y-4 border p-2 pl-4")
      .children(
        h.summary
          .class("-ml-2 text-xl")
          .children(
            "Pre-requisites",
            CopyLinkIcon(h, { key: "prerequisites", props: { id: "prerequisites" } }),
          ),
        CommandList(h, prerequisites),
      ),
    h.details
      .attr("open", "")
      .class("space-y-4 border p-2 pl-4")
      .children(
        h.summary
          .class("-ml-2 text-xl")
          .children(
            "Create application",
            CopyLinkIcon(h, {
              key: "create-application",
              props: { id: "create-application" },
            }),
          ),
        CommandList(h, createApplication),
      ),
    h.details
      .attr("open", runLocallyOpen ? "" : undefined)
      .class("space-y-4 border p-2 pl-4")
      .children(
        h.summary
          .class("-ml-2 text-xl")
          .children(
            "Run application locally",
            CopyLinkIcon(h, { key: "run-locally", props: { id: "run-locally" } }),
          ),
        CommandList(h, runLocally),
      ),
    h.details
      .attr("open", "")
      .class("space-y-4 border p-2 pl-4")
      .children(
        h.summary
          .class("-ml-2 text-xl")
          .children(
            "Deploy application",
            CopyLinkIcon(h, { key: "deploy-app", props: { id: "deploy-app" } }),
          ),
        CommandList(h, deployApplication),
      ),
  ];
}
