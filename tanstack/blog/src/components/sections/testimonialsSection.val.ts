import { s, type t } from "../../../val.config";
import { surfaceSchema } from "../base/surface.val";
import { countBetween } from "./count.val";
import { personFields } from "./person.val";
import { sectionHeaderFields } from "./sectionHeader.val";

export const testimonialSchema = s.object({
  quote: s
    .string()
    .multiline()
    .minLength(1)
    .maxLength(400)
    .describe(
      "Their words, without quotation marks. Two or three sentences reads best.",
    ),
  ...personFields,
  company: s.string().maxLength(60).nullable(),
});

/**
 * Testimonials: what people say, with who said it. One is shown large;
 * several in a grid or a carousel.
 */
export const testimonialsSection = s.object({
  type: s.literal("testimonials"),
  ...sectionHeaderFields,
  layout: s
    .enum("grid", "carousel")
    .describe(
      "With one quote both show it large. Grid: all at once, for up to six. Carousel: a row that scrolls sideways, for more or for long quotes.",
    ),
  testimonials: s
    .array(
      testimonialSchema.preview(({ val }) => ({
        title: val.name,
        subtitle: val.quote,
        image: val.photo,
      })),
    )
    .validate(countBetween(1, 12, "testimonials")),
  surface: surfaceSchema,
});

export type TestimonialsSectionSchema = t.inferSchema<
  typeof testimonialsSection
>;
