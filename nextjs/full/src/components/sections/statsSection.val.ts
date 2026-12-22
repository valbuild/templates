import { s, type t } from "../../../val.config";
import { surfaceSchema } from "../base/surface.val";
import { countBetween } from "./count.val";
import { optionalTitleHeaderFields } from "./sectionHeader.val";

/** Stats: two to four big numbers, each with what it counts. */
export const statsSection = s.object({
  type: s.literal("stats"),
  ...optionalTitleHeaderFields,
  stats: s
    .array(
      s
        .object({
          value: s
            .string()
            .minLength(1)
            .maxLength(12)
            .describe(
              "The number as it should read, with its unit: “98%”, “2.4M”, “24/7”, “< 1 s”.",
            ),
          label: s
            .string()
            .minLength(1)
            .maxLength(60)
            .describe("What the number counts."),
          detail: s
            .string()
            .maxLength(120)
            .nullable()
            .describe("A source or a footnote, in small type."),
        })
        .preview(({ val }) => ({ title: val.value, subtitle: val.label })),
    )
    .validate(countBetween(2, 4, "numbers")),
  surface: surfaceSchema,
});

export type StatsSectionSchema = t.inferSchema<typeof statsSection>;
