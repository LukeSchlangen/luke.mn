import { Schema } from "effect";
import { Html } from "effect/ui/html";
import { CopyLinkIcon } from "../components/CopyLinkIcon.ts";
import { Footer } from "../components/Footer.ts";
import { Navbar } from "../components/Navbar.ts";
import { ProseContainer } from "../components/ProseContainer.ts";
import { DeploymentConfigurationSchema, ThemeSchema } from "../types/index.ts";
import colorValues from "../utils/color-values.ts";
import { buildPageHead } from "../utils/metadata.ts";

export const FaqPage = Html.component({
  name: "FaqPage",
  props: Schema.Struct({
    theme: ThemeSchema,
    deploymentConfiguration: DeploymentConfigurationSchema,
  }),
  model: Schema.Null,
  message: Schema.Never,
}).make({
  init: () => null,
  update: ($) => $.model,
  head: ({ props: { theme } }) =>
    buildPageHead({
      title: "FAQ | Luke Schlangen",
      description: "Frequently asked questions about Luke Schlangen.",
      theme,
      canonicalPath: "/faq",
    }),
  view: (h) => {
    const { theme, deploymentConfiguration } = h.props;
    const { textColorClass } = colorValues(theme);

    return h.div.class(`min-h-screen w-full ${textColorClass}`).children(
      Navbar(h, theme, deploymentConfiguration),
      h.div.class("m-auto max-w-prose").children(
        h.header.class("my-16").children(
          ProseContainer(h, {
            theme,
            children: [
              h.h1.class("m-2 text-4xl").children("Frequently Asked Questions"),
              h.h2.class("m-2").children("Questions I have been asked more than once."),
              h.h3
                .class("m-2 my-4 border-8 p-2 text-2xl font-bold")
                .children("The content and opinions on this website are my own."),
            ],
          }),
        ),
        h.main.class("space-y-8").children(
          ProseContainer(h, {
            theme,
            children: [
              h.section.class("space-y-4").children(
                h.h3
                  .class("text-3xl")
                  .children(
                    "Learning to Code",
                    CopyLinkIcon(h, {
                      key: "learning-to-code",
                      props: { id: "learning-to-code" },
                    }),
                  ),
                h.details
                  .attr("open", "")
                  .class("space-y-4 border p-2 pl-4")
                  .children(
                    h.summary
                      .class("-ml-2 text-xl")
                      .children(
                        "Where should I start?",
                        CopyLinkIcon(h, {
                          key: "get-started",
                          props: { id: "get-started" },
                        }),
                      ),
                    h.p(
                      "It depends on what you want to do. If you are serious about learning to code for a career change, there are some great schools out there.",
                    ),
                    h.p.children(
                      "If you are looking for a free guided course, I think Harvard's\u00A0",
                      h.a
                        .attr(
                          "href",
                          "https://pll.harvard.edu/course/cs50-introduction-computer-science?delta=0",
                        )
                        .class("underline")
                        .children("CS50"),
                      "\u00A0is hard to beat. If you are looking for something less structured, start with a project! Tools like ",
                      h.a
                        .attr("href", "https://aistudio.google.com/")
                        .class("underline")
                        .children("Google AI Studio"),
                      " make it easier than ever to turn ideas into working applications.",
                    ),
                  ),
                h.details
                  .attr("open", "")
                  .class("space-y-4 border p-2 pl-4")
                  .children(
                    h.summary
                      .class("-ml-2 text-xl")
                      .children(
                        "What is a good project?",
                        CopyLinkIcon(h, {
                          key: "first-project",
                          props: { id: "first-project" },
                        }),
                      ),
                    h.p(
                      "As long as you are passionate about it, I think it can make for a good project. Most of what I learned was through automating spreadsheets at work because I was passionate about making parts of my job less redundant.",
                    ),
                    h.p.children(
                      "If that is a video game, I think\u00A0",
                      h.a
                        .attr("href", "https://scratch.mit.edu/")
                        .class("underline")
                        .children("Scratch"),
                      "\u00A0is phenomenal for getting started with logic and fundamentals. If that is a website, start with learning HTML (there are a million great options).",
                    ),
                    h.p(
                      "Find a project that excites you and pursue that. Starting with an idea you are passionate about makes it more likely that you will push through when it gets challenging.",
                    ),
                  ),
              ),
            ],
          }),
          ProseContainer(h, {
            theme,
            children: [
              h.section.class("space-y-4").children(
                h.h3
                  .class("text-3xl")
                  .children(
                    "Software Career",
                    CopyLinkIcon(h, {
                      key: "software-career",
                      props: { id: "software-career" },
                    }),
                  ),
                h.details
                  .attr("open", "")
                  .class("space-y-4 border p-2 pl-4")
                  .children(
                    h.summary
                      .class("-ml-2 text-xl")
                      .children(
                        "What do you work on at Google?",
                        CopyLinkIcon(h, {
                          key: "google-focus",
                          props: { id: "google-focus" },
                        }),
                      ),
                    h.p.children(
                      "My focus is on ",
                      h.a
                        .attr("href", "https://goo.gle/builders")
                        .class("underline")
                        .children("builders"),
                      ". I help people turn ideas into real, helpful tools.",
                    ),
                    h.p.children(
                      "Right now, that's a lot of guides, videos, and tutorials around ",
                      h.a
                        .attr("href", "https://aistudio.google.com/")
                        .class("underline")
                        .children("Google AI Studio"),
                      ", ",
                      h.a
                        .attr("href", "https://firebase.google.com/")
                        .class("underline")
                        .children("Firebase"),
                      ", and ",
                      h.a
                        .attr("href", "https://cloud.google.com/run")
                        .class("underline")
                        .children("Cloud Run"),
                      ".",
                    ),
                  ),
                h.details
                  .attr("open", "")
                  .class("space-y-4 border p-2 pl-4")
                  .children(
                    h.summary
                      .class("-ml-2 text-xl")
                      .children(
                        "How did you get your first job in tech?",
                        CopyLinkIcon(h, {
                          key: "first-job",
                          props: { id: "first-job" },
                        }),
                      ),
                    h.p(
                      "I used my connections, I took a pay cut, and I got lucky. I still struggle with sharing this story because it forces me to acknowledge the privilege I had and how much luck played a role. If you want to get a job in software, you might have to do those things to land your first role, but this is not advice.",
                    ),
                    h.p(
                      "The situation today is different. I joined the industry at a time when bootcamps were not as prevalent. I think I was a worse candidate than the typical bootcamp grad is today.",
                    ),
                  ),
                h.details
                  .attr("open", "")
                  .class("space-y-4 border p-2 pl-4")
                  .children(
                    h.summary
                      .class("-ml-2 text-xl")
                      .children(
                        "How did you get a job at Google?",
                        CopyLinkIcon(h, {
                          key: "google-job",
                          props: { id: "google-job" },
                        }),
                      ),
                    h.p(
                      "I applied four times over ten years. The fourth time I applied, when I was successful, I had been teaching software engineers for five years. Depending on your approach to developer relations, the developer advocate role and teaching software can have a lot in common. Like with getting that first job in tech, I think luck plays a role.",
                    ),
                    h.p(
                      "I do not have any secrets for this one. I signed up for a job alert and applied to what I felt I was most qualified for. I was also rejected from similar jobs at similar companies in the process.",
                    ),
                  ),
                h.details
                  .attr("open", "")
                  .class("space-y-4 border p-2 pl-4")
                  .children(
                    h.summary
                      .class("-ml-2 text-xl")
                      .children(
                        "Will you refer me for a role at Google?",
                        CopyLinkIcon(h, {
                          key: "google-referral",
                          props: { id: "google-referral" },
                        }),
                      ),
                    h.p(
                      "If we worked together previously and I can confidently recommend you based on that experience, I would be happy to refer you. If we've never worked together, I am not comfortable doing that.",
                    ),
                  ),
              ),
            ],
          }),
          ProseContainer(h, {
            theme,
            children: [
              h.section.class("space-y-4").children(
                h.h3
                  .class("text-3xl")
                  .children(
                    "Communication Preferences",
                    CopyLinkIcon(h, {
                      key: "communication-preferences",
                      props: { id: "communication-preferences" },
                    }),
                  ),
                h.details
                  .attr("open", "")
                  .class("space-y-4 border p-2 pl-4")
                  .children(
                    h.summary
                      .class("-ml-2 text-xl")
                      .children(
                        "Can I reach out to you cold?",
                        CopyLinkIcon(h, {
                          key: "cold-outreach",
                          props: { id: "cold-outreach" },
                        }),
                      ),
                    h.p.children(
                      "Sure! But please have something to say (",
                      h.a
                        .attr("href", "https://nohello.net")
                        .class(
                          "underline decoration-blue-400 hover:decoration-blue-600",
                        )
                        .children("nohello.net"),
                      "). I've had people reach out to correct bugs in my labs, ask for career advice (some I ended up putting on this website), or to tell me they thought a joke in a talk was funny. I love that. If you reach out with something specific and personal, I almost always respond.",
                    ),
                  ),
                h.details
                  .attr("open", "")
                  .class("space-y-4 border p-2 pl-4")
                  .children(
                    h.summary
                      .class("-ml-2 text-xl")
                      .children(
                        "Can we schedule a quick chat?",
                        CopyLinkIcon(h, {
                          key: "quick-chat",
                          props: { id: "quick-chat" },
                        }),
                      ),
                    h.p(
                      'Probably not. I have two young kids and a job I really enjoy. My capacity for "just checking in" chats is basically zero.',
                    ),
                    h.p(
                      "If you see me at a conference or other event, I'm happy to chat! I love meeting new people, I'm just protective of my time.",
                    ),
                  ),
              ),
            ],
          }),
        ),
      ),
      Footer(h),
    );
  },
});
