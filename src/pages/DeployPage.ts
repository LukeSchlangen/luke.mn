import { Schema } from "effect";
import { UiSchema } from "effect/ui";
import { Html } from "effect/ui/html";
import { CopyLinkIcon } from "../components/CopyLinkIcon.ts";
import { Footer } from "../components/Footer.ts";
import { Instructions } from "../components/Instructions.ts";
import { Navbar, VerbosityToggle } from "../components/Navbar.ts";
import { ProseContainer } from "../components/ProseContainer.ts";
import {
  DeploymentConfigurationSchema,
  FRAMEWORK_DETAILS,
  FRAMEWORK_OPTIONS,
  TARGET_DETAILS,
  TARGET_OPTIONS,
  ThemeSchema,
} from "../types/index.ts";
import colorValues from "../utils/color-values.ts";
import { buildPageHead } from "../utils/metadata.ts";
import pathBuilder from "../utils/path-builder.ts";

export const DeployPageMessage = UiSchema.TaggedEnum({
  UpdatedAppName: { value: Schema.String },
});

export const DeployPage = Html.component({
  name: "DeployPage",
  props: Schema.Struct({
    theme: ThemeSchema,
    deploymentConfiguration: DeploymentConfigurationSchema,
  }),
  model: Schema.Struct({
    customAppName: Schema.NullOr(Schema.String),
  }),
  message: DeployPageMessage,
}).make({
  init: () => ({ customAppName: null }),
  update: {
    UpdatedAppName: ($, { value }) => $.evolve({ customAppName: value }),
  },
  head: ({ props: { theme } }) =>
    buildPageHead({
      title: "Deploy | Luke Schlangen",
      description: "Deployment steps for various frameworks and targets.",
      theme,
      canonicalPath: "/deploy",
    }),
  view: (h, model) => {
    const { theme, deploymentConfiguration } = h.props;
    const { textColorClass, textBackgroundColorClass } = colorValues(theme);
    const allSteps = FRAMEWORK_DETAILS[deploymentConfiguration.framework];
    const appName = model.customAppName ?? allSteps.defaultApplicationName;

    const sourceSteps =
      allSteps.targets[deploymentConfiguration.target].sources[
        deploymentConfiguration.source
      ];

    const errorMessage = sourceSteps.errorMessage({
      framework: deploymentConfiguration.framework,
    });

    const prerequisites = [
      ...allSteps.prerequisites({ appName }),
      ...sourceSteps.prerequisites({ appName }),
    ];
    const createApplication = [
      ...allSteps.createApplication({ appName }),
      ...sourceSteps.createApplication({ appName }),
    ];
    const runLocally = [
      ...allSteps.runLocally({ appName }),
      ...sourceSteps.runLocally({ appName }),
    ];
    const deployApplication = [
      ...allSteps.deployApplication({ appName }),
      ...sourceSteps.deployApplication({ appName }),
    ];

    return h.div.class(`min-h-screen w-full ${textColorClass}`).children(
      Navbar(h, theme, deploymentConfiguration),
      h.div.class("m-auto max-w-prose").children(
        h.header.class("my-16").children(
          ProseContainer(h, {
            theme,
            children: [
              h.h1.class("m-2 text-4xl").children("Deploy"),
              h.h2
                .class("m-2")
                .children("Let's share your application with the world."),
            ],
          }),
        ),
        h.main.class("space-y-8").children(
          ProseContainer(h, {
            theme,
            children: [
              h.section.class("space-y-4").children(
                h.h3.class("text-3xl").children("What are you trying to deploy?"),
                h.div.children(
                  h.p.class("mt-4").children("Framework"),
                  h.details.class("space-y-4 border p-2 pl-4").children(
                    h.summary
                      .class("-ml-2 text-xl")
                      .children(allSteps.name),
                    h.ul.children(
                      FRAMEWORK_OPTIONS.map((framework) => {
                        const { name } = FRAMEWORK_DETAILS[framework];
                        const isCurrent =
                          deploymentConfiguration.framework === framework;
                        return h.li.key(framework).children(
                          h.a
                            .attrs({
                              href: pathBuilder({
                                ...theme,
                                ...deploymentConfiguration,
                                framework,
                              }),
                              "aria-current": isCurrent ? "page" : undefined,
                            })
                            .class(isCurrent ? "underline" : "")
                            .children(name),
                        );
                      }),
                    ),
                  ),
                ),
                h.div.children(
                  h.p.class("mt-4").children("Deployment Target"),
                  h.details.class("space-y-4 border p-2 pl-4").children(
                    h.summary
                      .class("-ml-2 text-xl")
                      .children(TARGET_DETAILS[deploymentConfiguration.target].name),
                    h.ul.children(
                      TARGET_OPTIONS.map((target) => {
                        const { name } = TARGET_DETAILS[target];
                        const isCurrent =
                          deploymentConfiguration.target === target;
                        return h.li.key(target).children(
                          h.a
                            .attrs({
                              href: pathBuilder({
                                ...theme,
                                ...deploymentConfiguration,
                                target,
                              }),
                              "aria-current": isCurrent ? "page" : undefined,
                            })
                            .class(isCurrent ? "underline" : "")
                            .children(name),
                        );
                      }),
                    ),
                  ),
                ),
                h.div.children(
                  h.label
                    .attr("for", "deploy-app-name")
                    .class("mt-4 block")
                    .children("Application Name"),
                  h.input
                    .id("deploy-app-name")
                    .attr("type", "text")
                    .value(appName)
                    .on("input", ({ value }) =>
                      DeployPageMessage.UpdatedAppName({ value }),
                    )
                    .class(
                      `w-full border px-3 py-2 text-xl ${textBackgroundColorClass}`,
                    ),
                ),
              ),
            ],
          }),
          errorMessage
            ? ProseContainer(h, {
                theme,
                children: [
                  h.p.class("text-5xl text-red-500").children(errorMessage),
                ],
              })
            : ProseContainer(h, {
                theme,
                children: [
                  h.section.class("space-y-4").children(
                    h.div
                      .class("mb-4 flex justify-between text-sm font-light")
                      .children(
                        h.h3.class("text-3xl").children(
                          "Deployment Steps",
                          CopyLinkIcon(h, {
                            key: "deployment-steps",
                            props: { id: "deployment-steps" },
                          }),
                        ),
                        VerbosityToggle(h, theme, deploymentConfiguration),
                      ),
                    Instructions(h, {
                      theme,
                      prerequisites,
                      createApplication,
                      runLocally,
                      deployApplication,
                    }),
                  ),
                ],
              }),
        ),
      ),
      Footer(h),
    );
  },
});
