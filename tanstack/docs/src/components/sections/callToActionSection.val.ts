import { s, type t } from "../../../val.config";
import { linkButtonsSchema } from "../atoms/linkButton.val";
import { surfaceSchema } from "../base/surface.val";
import { countBetween } from "./count.val";

/**
 * Call to Action: a short title, a line and one or two buttons. Smaller than
 * the hero, and an h2, so it can close a page or sit between sections.
 */
export const callToActionSection = s.object({
  type: s.literal("call-to-action"),
  title: s
    .string()
    .minLength(1)
    .maxLength(80)
    .describe("What you want people to do, in a few words."),
  text: s
    .string()
    .maxLength(200)
    .nullable()
    .describe("One line under the title. Empty: just the title and buttons."),
  buttons: linkButtonsSchema(2).validate(countBetween(1, 2, "buttons")),
  layout: s
    .enum("centered", "split")
    .describe(
      "Centered: stacked in the middle, to close a page. Split: text on the left, buttons on the right on a laptop, a slim band between sections.",
    ),
  surface: surfaceSchema,
});

export type CallToActionSectionSchema = t.inferSchema<
  typeof callToActionSection
>;
