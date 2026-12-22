import { s, type t } from "../../../val.config";
import { iconSchema } from "../atoms/icon.val";
import { externalHrefSchema } from "../atoms/link.val";
import { surfaceSchema } from "../base/surface.val";
import { countBetween } from "./count.val";
import { optionalTitleHeaderFields } from "./sectionHeader.val";

/**
 * Logo Strip: a row of logos, "Trusted by". From the icon library, so every
 * logo is drawn in one colour that follows the surface.
 */
export const logoStripSection = s.object({
  type: s.literal("logo-strip"),
  ...optionalTitleHeaderFields,
  logos: s
    .array(
      s
        .object({
          name: s
            .string()
            .minLength(1)
            .maxLength(60)
            .describe(
              "The company or product. Read aloud in place of the logo.",
            ),
          logo: iconSchema,
          href: externalHrefSchema
            .nullable()
            .describe("Where the logo leads. Empty: no link."),
        })
        .preview(({ val }) => ({ title: val.name, image: val.logo })),
    )
    .validate(countBetween(3, 12, "logos")),
  surface: surfaceSchema,
});

export type LogoStripSectionSchema = t.inferSchema<typeof logoStripSection>;
