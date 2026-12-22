import { s, type t } from "../../../val.config";
import { iconSchema } from "../atoms/icon.val";
import { surfaceSchema } from "../base/surface.val";
import { countBetween } from "./count.val";
import { sectionHeaderFields } from "./sectionHeader.val";

/**
 * Steps: how it works, in order. The numbers come from the order, so moving a
 * step can never leave them wrong.
 */
export const stepsSection = s.object({
  type: s.literal("steps"),
  ...sectionHeaderFields,
  layout: s
    .enum("row", "list")
    .describe(
      "Row: side by side on a laptop, for two to four short steps. List: one under the other, for steps with more to say.",
    ),
  steps: s
    .array(
      s
        .object({
          title: s.string().minLength(1).maxLength(80),
          text: s.string().multiline().maxLength(300).nullable(),
          icon: iconSchema
            .nullable()
            .describe(
              "Shown in place of the step's number. Empty: the number.",
            ),
        })
        .preview(({ val }) => ({
          title: val.title,
          subtitle: val.text,
          image: val.icon,
        })),
    )
    .validate(countBetween(2, 6, "steps")),
  surface: surfaceSchema,
});

export type StepsSectionSchema = t.inferSchema<typeof stepsSection>;
