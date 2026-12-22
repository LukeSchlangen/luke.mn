import { Effect, Schema } from "effect";
import { Command, UiSchema } from "effect/ui";
import { Html } from "effect/ui/html";

const CopyAnchorLink = Command.make(
  "shared/CopyAnchorLink",
  { args: { id: Schema.String } },
  ({ id }) =>
    Effect.tryPromise({
      try: async () => {
        if (typeof window === "undefined" || !navigator.clipboard) {
          return false;
        }
        const origin = window.location.origin ?? "";
        const pathname = window.location.pathname ?? "";
        await navigator.clipboard.writeText(`${origin}${pathname}#${id}`);
        return true;
      },
      catch: () => false,
    }).pipe(Effect.catch(() => Effect.succeed(false))),
);

const ResetCopied = Command.make(
  "shared/ResetCopiedAnchor",
  { mode: "switch" },
  () => Effect.sleep("2 seconds"),
);

export const CopyLinkIconMessage = UiSchema.TaggedEnum({
  ClickedCopy: {},
  CompletedCopy: { ok: Schema.Boolean },
  ElapsedCopiedReset: {},
});

export const CopyLinkIcon = Html.component({
  name: "CopyLinkIcon",
  props: Schema.Struct({ id: Schema.String }),
  model: Schema.Struct({ copied: Schema.Boolean }),
  message: CopyLinkIconMessage,
}).make({
  init: () => ({ copied: false }),
  update: {
    ClickedCopy: ($) =>
      $.run(
        CopyAnchorLink.make({ id: $.props.id }).pipe(
          Command.map((ok) => CopyLinkIconMessage.CompletedCopy({ ok })),
        ),
      ),
    CompletedCopy: ($, { ok }) =>
      ok
        ? $.evolve({ copied: true }).run(
            ResetCopied.make().pipe(
              Command.as(CopyLinkIconMessage.ElapsedCopiedReset()),
            ),
          )
        : $.model,
    ElapsedCopiedReset: ($) => $.evolve({ copied: false }),
  },
  view: (h, model) =>
    h.span
      .id(h.props.id)
      .class("inline-flex items-center")
      .children(
        " ",
        h.button
          .attrs({
            type: "button",
            "aria-label": model.copied
              ? `Copied link to ${h.props.id}`
              : `Copy link to ${h.props.id}`,
          })
          .class(
            "ml-1 cursor-pointer text-xs opacity-50 hover:opacity-100 focus-visible:opacity-100",
          )
          .on("click", CopyLinkIconMessage.ClickedCopy(), {
            preventDefault: true,
          })
          .children(
            h.span
              .attr("aria-live", "polite")
              .children(model.copied ? "Copied" : "🔗"),
          ),
      ),
});
